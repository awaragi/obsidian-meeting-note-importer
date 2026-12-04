import { App, Modal, Notice, Plugin, Setting, TFile, TFolder } from "obsidian";
import { CHANGELOG, ChangelogEntry, entriesSince } from "./changelog";
import { gatherContextFacts, type WorkspaceSeam } from "./contextFacts";
import { MeetingEvent } from "./icalParser";
import { ingestDataTransfer, ingestFile, type DropPayload } from "./dropIngest";
import {
  applySeriesInstance,
  pickerInstanceSlice,
  resolveIcsImport,
  type IcsImportResolution,
  type SeriesInstance,
} from "./icsSeries";
import {
  createMeetingNote,
  overrideMeetingNote,
  resolveTargetFolder,
} from "./noteCreator";
import {
  resolveModalContext,
  type EntryPoint,
  type ModalContext,
} from "./modalContext";
import {
  getNotebookNavigatorMenus,
  registerNotebookNavigatorFolderMenu,
} from "./notebookNavigatorMenus";
import {
  DEFAULT_SETTINGS,
  IcalMeetingNotesSettings,
  IcalMeetingNotesSettingTab,
} from "./settingsTab";
import { t, locale } from "./i18n";
import { WhatsNewModal } from "./whatsNewModal";

// ── Types ──────────────────────────────────────────────────────────────────

export type NoteAction =
  | { mode: "create"; folder: string }
  | { mode: "override"; file: TFile; rename: boolean };

// ── Helpers ────────────────────────────────────────────────────────────────

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function roundToNearestIncrement(date: Date, incrementMinutes: number): string {
  const total = date.getHours() * 60 + date.getMinutes();
  const rounded = Math.round(total / incrementMinutes) * incrementMinutes;
  const clamped = rounded % (24 * 60);
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

function addMinutesToTime(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  const total = ((h * 60 + m + minutes) % (24 * 60) + 24 * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function basenameFromPath(path: string): string {
  const leaf = path.split("/").pop() ?? path;
  return leaf.replace(/\.md$/i, "");
}

function saveToLabelKey(
  source: ModalContext["folderSource"]
): "modal.save_to_active" | "modal.save_to" | "modal.save_to_selected" {
  if (source === "active") return "modal.save_to_active";
  if (source === "explicit") return "modal.save_to_selected";
  return "modal.save_to";
}

// ── Drop Modal ─────────────────────────────────────────────────────────────

class IcsDropModal extends Modal {
  private onProcessEvent: (event: MeetingEvent, action: NoteAction) => void | Promise<void>;
  private settings: IcalMeetingNotesSettings;
  private ctx: ModalContext;

  private overrideNote = false;
  private renameNote = false;

  private filePanelHost!: HTMLElement;
  private fileInput!: HTMLInputElement;
  private selectedInstanceIndex = 0;
  private pendingSeries: Extract<IcsImportResolution, { kind: "series" }> | null = null;
  private ingesting = false;

  constructor(
    app: App,
    settings: IcalMeetingNotesSettings,
    ctx: ModalContext,
    onProcessEvent: (event: MeetingEvent, action: NoteAction) => void | Promise<void>
  ) {
    super(app);
    this.settings = settings;
    this.ctx = ctx;
    this.onProcessEvent = onProcessEvent;
    this.overrideNote = ctx.seed.override;
    this.renameNote = ctx.seed.rename;
  }

  onOpen() {
    const { contentEl } = this;
    const seed = this.ctx.seed;
    contentEl.empty();
    contentEl.addClass("ical-modal");

    contentEl.createEl("h2", { text: t("modal.title") });

    // ── Tab bar ──────────────────────────────────────────────────────────
    const tabBar = contentEl.createDiv({ cls: "ical-tabs" });
    const tabFile = tabBar.createDiv({ cls: "ical-tab ical-tab--active", text: t("modal.tab_from_file") });
    const tabManual = tabBar.createDiv({ cls: "ical-tab", text: t("modal.tab_manual") });

    // ── Tab panels (stacked so both contribute to height; avoids modal jump) ─
    const panels = contentEl.createDiv({ cls: "ical-tab-panels" });
    const panelFile = panels.createDiv({ cls: "ical-tab-panel" });
    const panelManual = panels.createDiv({ cls: "ical-tab-panel ical-tab-panel--hidden" });

    this.buildFilePanel(panelFile);
    const manualTitleInput = this.buildManualPanel(panelManual);

    // ── Tab switching ────────────────────────────────────────────────────
    tabFile.addEventListener("click", () => {
      tabFile.addClass("ical-tab--active");
      tabManual.removeClass("ical-tab--active");
      panelFile.removeClass("ical-tab-panel--hidden");
      panelManual.addClass("ical-tab-panel--hidden");
    });

    tabManual.addEventListener("click", () => {
      tabManual.addClass("ical-tab--active");
      tabFile.removeClass("ical-tab--active");
      panelManual.removeClass("ical-tab-panel--hidden");
      panelFile.addClass("ical-tab-panel--hidden");
      manualTitleInput.focus();
    });

    // Activate the initial tab if requested
    if (this.ctx.initialTab === "manual") {
      tabManual.addClass("ical-tab--active");
      tabFile.removeClass("ical-tab--active");
      panelManual.removeClass("ical-tab-panel--hidden");
      panelFile.addClass("ical-tab-panel--hidden");
      window.setTimeout(() => manualTitleInput.focus(), 0);
    }

    // ── Shared section ───────────────────────────────────────────────────
    let saveToEl!: HTMLParagraphElement;
    let overrideLabelEl!: HTMLParagraphElement;
    let overrideLabelText!: HTMLSpanElement;

    if (this.ctx.overrideCandidatePath) {
      let renameRowContainer!: HTMLDivElement;
      let renameToggle!: { setValue: (v: boolean) => unknown };

      new Setting(contentEl)
        .setName(t("modal.override_toggle"))
        .addToggle((toggle) => {
          toggle.setValue(seed.override).onChange((val) => {
            // Manual flip: rename always re-seeds from overrideRenameDefault (not empty-note force).
            this.overrideNote = val;
            saveToEl.toggleClass("ical-hidden", val);
            overrideLabelEl.toggleClass("ical-hidden", !val);
            renameRowContainer.toggleClass("ical-hidden", !val);
            const seedRename = val ? this.settings.overrideRenameDefault : false;
            this.renameNote = seedRename;
            renameToggle.setValue(seedRename);
            overrideLabelText.setText(
              seedRename ? t("modal.override_rename_label") : t("modal.override_content_label")
            );
          });
        });

      renameRowContainer = contentEl.createDiv();
      if (!seed.override) renameRowContainer.addClass("ical-hidden");
      new Setting(renameRowContainer)
        .setName(t("modal.rename_toggle"))
        .addToggle((toggle) => {
          renameToggle = toggle;
          toggle.setValue(seed.rename).onChange((val) => {
            this.renameNote = val;
            overrideLabelText.setText(val ? t("modal.override_rename_label") : t("modal.override_content_label"));
          });
        });
    }

    // Target note info below the toggles
    const saveToKey = saveToLabelKey(this.ctx.folderSource);

    saveToEl = contentEl.createEl("p", { cls: "ical-save-location" });
    saveToEl.createEl("span", { cls: "ical-save-location__label", text: t(saveToKey) });
    saveToEl.createEl("span", {
      cls: "ical-save-location__value",
      text: this.ctx.targetFolder || t("modal.vault_root"),
    });
    if (seed.override) saveToEl.addClass("ical-hidden");

    overrideLabelEl = contentEl.createEl("p", { cls: "ical-save-location" });
    if (!seed.override) overrideLabelEl.addClass("ical-hidden");
    overrideLabelText = overrideLabelEl.createEl("span", { cls: "ical-save-location__label" });
    overrideLabelText.setText(
      seed.rename ? t("modal.override_rename_label") : t("modal.override_content_label")
    );
    overrideLabelEl.createEl("span", {
      cls: "ical-save-location__value",
      text: this.ctx.overrideCandidatePath
        ? `${basenameFromPath(this.ctx.overrideCandidatePath)}.md`
        : "",
    });
  }

  private buildFilePanel(container: HTMLElement): void {
    this.filePanelHost = container.createDiv({ cls: "ical-file-panel-host" });

    this.fileInput = container.createEl("input", {
      type: "file",
      attr: { accept: ".ics,.ical,text/calendar", style: "display:none" },
    });
    this.fileInput.addEventListener("change", () => {
      const file = this.fileInput.files?.[0];
      this.fileInput.value = "";
      if (file) void this.acceptPayloadFromFile(file);
    });

    this.showDropZone();
  }

  private wireZoneDropTarget(zone: HTMLElement, opts: { browseOnClick: boolean }): void {
    if (opts.browseOnClick) {
      zone.addEventListener("click", () => this.fileInput.click());
    }

    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.stopPropagation();
      zone.addClass("ical-drop-zone--over");
    });

    zone.addEventListener("dragleave", () => {
      zone.removeClass("ical-drop-zone--over");
    });

    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      zone.removeClass("ical-drop-zone--over");
      void this.acceptPayloadFromDrag(e);
    });
  }

  private showDropZone(): void {
    this.pendingSeries = null;
    this.filePanelHost.empty();

    const zone = this.filePanelHost.createDiv({ cls: "ical-drop-zone" });

    const iconWrap = zone.createDiv({ cls: "ical-cal-icon" });
    const rings = iconWrap.createDiv({ cls: "ical-cal-rings" });
    rings.createDiv({ cls: "ical-cal-ring" });
    rings.createDiv({ cls: "ical-cal-ring" });
    const card = iconWrap.createDiv({ cls: "ical-cal-card" });
    const now = new Date();
    card.createDiv({
      cls: "ical-cal-header",
      text: now.toLocaleString(locale(), { month: "short" }).toUpperCase(),
    });
    card.createDiv({ cls: "ical-cal-day", text: String(now.getDate()) });

    zone.createEl("p", { cls: "ical-drop-label", text: t("modal.drop_label") });
    zone.createEl("p", { cls: "ical-drop-hint", text: t("modal.drop_hint") });

    this.wireZoneDropTarget(zone, { browseOnClick: true });
  }

  private showInstancePicker(series: Extract<IcsImportResolution, { kind: "series" }>): void {
    // Picker lists a few occurrences around the suggestion — not the whole expansion.
    const slice = pickerInstanceSlice(series.instances, series.suggestedIndex);
    this.pendingSeries = { ...series, instances: slice.instances, suggestedIndex: slice.selectedIndex };
    this.selectedInstanceIndex = slice.selectedIndex;
    this.filePanelHost.empty();

    const zone = this.filePanelHost.createDiv({
      cls: "ical-drop-zone ical-drop-zone--picker",
    });

    zone.createEl("p", {
      cls: "ical-instance-select__hint",
      text: t("modal.instance_select.hint", { title: series.base.title }),
    });

    const list = zone.createDiv({ cls: "ical-instance-select__list" });
    const name = "ical-instance-choice";
    let selectedRow: HTMLElement | null = null;

    slice.instances.forEach((instance, index) => {
      const row = list.createEl("label", { cls: "ical-instance-select__row" });
      const radio = row.createEl("input", { type: "radio", attr: { name } });
      radio.checked = index === this.selectedInstanceIndex;
      if (radio.checked) {
        row.addClass("ical-instance-select__row--selected");
        selectedRow = row;
      }
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        this.selectedInstanceIndex = index;
        list
          .querySelectorAll(".ical-instance-select__row--selected")
          .forEach((el) => el.removeClass("ical-instance-select__row--selected"));
        row.addClass("ical-instance-select__row--selected");
      });
      row.addEventListener("click", (e) => e.stopPropagation());
      row.createSpan({ text: instance.label, cls: "ical-instance-select__label" });
    });

    if (selectedRow) {
      requestAnimationFrame(() => {
        selectedRow?.scrollIntoView({ block: "center", inline: "nearest" });
      });
    }

    const actions = zone.createDiv({ cls: "ical-modal-actions" });
    const startOverBtn = actions.createEl("button", {
      text: t("modal.instance_select.start_over"),
    });
    startOverBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.showDropZone();
    });
    const importBtn = actions.createEl("button", {
      cls: "mod-cta",
      text: t("modal.instance_select.confirm"),
    });
    importBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.confirmSelectedInstance();
    });

    // Still accept another ICS / Outlook drop to restart ingest.
    this.wireZoneDropTarget(zone, { browseOnClick: false });
  }

  private confirmSelectedInstance(): void {
    if (!this.pendingSeries) return;
    const instance: SeriesInstance | undefined =
      this.pendingSeries.instances[this.selectedInstanceIndex];
    if (!instance) return;
    const event = applySeriesInstance(this.pendingSeries.base, instance);
    const action = this.buildAction();
    this.close();
    void this.onProcessEvent(event, action);
  }

  private async acceptPayloadFromDrag(e: DragEvent): Promise<void> {
    const dt = e.dataTransfer;
    if (!dt) {
      new Notice(t("notice.no_data"));
      return;
    }
    const payload = await ingestDataTransfer(dt);
    if (!payload) {
      new Notice(t("notice.no_calendar"));
      return;
    }
    await this.acceptPayload(payload);
  }

  private async acceptPayloadFromFile(file: File): Promise<void> {
    try {
      await this.acceptPayload(await ingestFile(file));
    } catch (err) {
      new Notice(t("notice.read_failed"));
      console.error("iCal Meeting Notes read error:", err);
    }
  }

  private async acceptPayload(payload: DropPayload): Promise<void> {
    if (this.ingesting) return;
    this.ingesting = true;
    try {
      if (payload.kind === "outlook") {
        const action = this.buildAction();
        this.close();
        await this.onProcessEvent(payload.event, action);
        return;
      }

      let resolution: IcsImportResolution;
      try {
        resolution = resolveIcsImport(payload.raw);
      } catch (err) {
        new Notice(t("notice.parse_failed", { name: payload.sourceName, err: String(err) }));
        console.error("iCal Meeting Notes parse error:", err);
        return;
      }

      if (resolution.kind === "event") {
        const action = this.buildAction();
        this.close();
        await this.onProcessEvent(resolution.event, action);
        return;
      }

      this.showInstancePicker(resolution);
    } finally {
      this.ingesting = false;
    }
  }

  private buildManualPanel(container: HTMLElement): HTMLInputElement {
    const form = container.createDiv({ cls: "ical-manual-form" });

    // Title
    const titleRow = form.createDiv({ cls: "ical-manual-row" });
    titleRow.createEl("label", { cls: "ical-manual-label", text: t("modal.manual_title_label") });
    const titleInput = titleRow.createEl("input", {
      type: "text",
      attr: { placeholder: t("modal.manual_title_placeholder") },
    });

    // Date
    const dateRow = form.createDiv({ cls: "ical-manual-row" });
    dateRow.createEl("label", { cls: "ical-manual-label", text: t("modal.manual_date_label") });
    const dateInput = dateRow.createEl("input", {
      type: "date",
      attr: { value: todayISO() },
    });

    // Start time
    const startRow = form.createDiv({ cls: "ical-manual-row" });
    startRow.createEl("label", { cls: "ical-manual-label", text: t("modal.manual_start_label") });
    const startDefault = roundToNearestIncrement(new Date(), this.settings.timeIncrement);
    const stepSeconds = String(this.settings.timeIncrement * 60);
    const startInput = startRow.createEl("input", {
      type: "time",
      attr: { value: startDefault, step: stepSeconds },
    });

    // End time
    const endRow = form.createDiv({ cls: "ical-manual-row" });
    endRow.createEl("label", { cls: "ical-manual-label", text: t("modal.manual_end_label") });
    const endDefault = addMinutesToTime(startDefault, this.settings.timeIncrement);
    const endInput = endRow.createEl("input", {
      type: "time",
      attr: { value: endDefault, step: stepSeconds },
    });

    // Create — same action-row style as Import / Start over on the file tab
    const actions = form.createDiv({ cls: "ical-modal-actions" });
    const btn = actions.createEl("button", {
      cls: "mod-cta",
      text: t("modal.manual_create_button"),
    });
    titleInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") btn.click();
    });

    btn.addEventListener("click", () => {
      const title = titleInput.value.trim() || t("modal.manual_title_placeholder");
      const event: MeetingEvent = {
        title,
        date: dateInput.value || todayISO(),
        startTime: startInput.value,
        endTime: endInput.value,
        organizer: "",
        attendees: [],
        description: "",
        location: "",
        meetingUrl: "",
      };
      const action = this.buildAction();
      this.close();
      void this.onProcessEvent(event, action);
    });

    return titleInput;
  }

  private buildAction(): NoteAction {
    if (this.overrideNote && this.ctx.overrideCandidatePath) {
      const file = this.app.vault.getAbstractFileByPath(this.ctx.overrideCandidatePath);
      if (file instanceof TFile) {
        return { mode: "override", file, rename: this.renameNote };
      }
    }
    return { mode: "create", folder: this.ctx.targetFolder };
  }

  onClose() {
    this.contentEl.empty();
  }
}

// ── Plugin ─────────────────────────────────────────────────────────────────

export default class IcalMeetingNotesPlugin extends Plugin {
  settings!: IcalMeetingNotesSettings;
  private opening = false;
  private notebookNavigatorMenuRegistered = false;

  async onload() {
    await this.loadSettings();
    this.addSettingTab(new IcalMeetingNotesSettingTab(this.app, this));

    if (this.settings.showRibbonIcon) {
      this.addRibbonIcon("calendar-plus", t("ribbon.tooltip"), () => {
        void this.openDropModal({ kind: "default", tab: "file" });
      });
    }

    this.addCommand({
      id: "import-ics-meeting-note",
      name: t("command.name"),
      callback: () => void this.openDropModal({ kind: "default", tab: "file" }),
    });

    this.addCommand({
      id: "new-quick-meeting-note",
      name: t("command.quick_name"),
      callback: () => void this.openDropModal({ kind: "default", tab: "manual" }),
    });

    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!this.settings.showFolderMenu) return;
        if (!(file instanceof TFolder)) return;
        menu.addItem((item) => {
          item
            .setTitle(t("menu.folder_import"))
            .setIcon("calendar-plus")
            .onClick(() => {
              void this.openDropModal({
                kind: "folder",
                tab: "file",
                folderPath: file.path,
              });
            });
        });
      })
    );

    this.tryRegisterNotebookNavigatorFolderMenu();
    this.app.workspace.onLayoutReady(() => this.tryRegisterNotebookNavigatorFolderMenu());
    // Cover Notebook Navigator loading after us during vault startup.
    for (const delayMs of [250, 750, 1500]) {
      const id = window.setTimeout(() => this.tryRegisterNotebookNavigatorFolderMenu(), delayMs);
      this.register(() => window.clearTimeout(id));
    }

    this.maybeShowWhatsNew();
  }

  private tryRegisterNotebookNavigatorFolderMenu() {
    if (this.notebookNavigatorMenuRegistered) return;
    const dispose = registerNotebookNavigatorFolderMenu(getNotebookNavigatorMenus(this.app), {
      isEnabled: () => this.settings.showFolderMenu,
      title: t("menu.folder_import"),
      icon: "calendar-plus",
      onOpen: (folderPath) => {
        void this.openDropModal({ kind: "folder", tab: "file", folderPath });
      },
    });
    if (!dispose) return;
    this.notebookNavigatorMenuRegistered = true;
    this.register(dispose);
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<IcalMeetingNotesSettings>);
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  /** Open What's New with the full bundled history (settings button). */
  openWhatsNewFromSettings() {
    this.openWhatsNewModal(entriesSince(undefined, CHANGELOG));
  }

  private maybeShowWhatsNew() {
    const entries = entriesSince(this.settings.lastSeenVersion, CHANGELOG, this.manifest.version);
    if (entries.length === 0) return;
    this.openWhatsNewModal(entries);
  }

  private openWhatsNewModal(entries: ChangelogEntry[]) {
    new WhatsNewModal(this.app, this.manifest.name, entries, async () => {
      this.settings.lastSeenVersion = this.manifest.version;
      await this.saveSettings();
    }).open();
  }

  private buildWorkspaceSeam(): WorkspaceSeam {
    return {
      getActiveFile: () => {
        const f = this.app.workspace.getActiveFile();
        if (!f) return null;
        const parent = f.parent?.path;
        return { path: f.path, parentPath: parent && parent !== "/" ? parent : "" };
      },
      readFile: async (path) => {
        const f = this.app.vault.getAbstractFileByPath(path);
        if (!(f instanceof TFile)) throw new Error(`Not a file: ${path}`);
        return this.app.vault.cachedRead(f);
      },
    };
  }

  private async openDropModal(entry: EntryPoint = { kind: "default", tab: "file" }) {
    if (this.opening) return;
    this.opening = true;
    try {
      const facts = await gatherContextFacts(entry, this.buildWorkspaceSeam(), this.settings);
      const ctx = resolveModalContext(entry, facts, this.settings);
      new IcsDropModal(this.app, this.settings, ctx, (event, action) =>
        void this.processEvent(event, action)
      ).open();
    } finally {
      this.opening = false;
    }
  }

  async processEvent(event: MeetingEvent, action?: NoteAction) {
    const resolved: NoteAction =
      action ?? { mode: "create", folder: resolveTargetFolder(this.app, this.settings) };

    let note;
    try {
      if (resolved.mode === "override") {
        note = await overrideMeetingNote(
          this.app,
          event,
          this.settings,
          resolved.file,
          resolved.rename
        );
      } else {
        note = await createMeetingNote(this.app, event, this.settings, resolved.folder);
      }
    } catch (err) {
      new Notice(t("notice.create_failed", { err: String(err) }));
      console.error("iCal Meeting Notes create error:", err);
      return;
    }

    const noticeKey =
      resolved.mode === "override"
        ? resolved.rename
          ? "notice.note_overridden_renamed"
          : "notice.note_overridden"
        : "notice.note_created";
    new Notice(t(noticeKey, { name: note.basename }));
    if (this.settings.openAfterCreate) {
      const leaf = this.app.workspace.getLeaf(false);
      await leaf.openFile(note);
    }
  }
}
