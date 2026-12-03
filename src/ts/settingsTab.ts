import {
  AbstractInputSuggest,
  App,
  PluginSettingTab,
  Setting,
  TAbstractFile,
  TFile,
  TFolder,
} from "obsidian";
import type IcalMeetingNotesPlugin from "./main";
import { t } from "./i18n";

export type EmptyNoteOverrideBehavior = "none" | "override" | "override-and-rename";

export interface IcalMeetingNotesSettings {
  /** Vault folder path where created notes are saved. Empty = vault root. */
  notesFolder: string;
  /** When true, save in the folder of the currently open file instead of notesFolder. */
  useActiveFolder: boolean;
  /** Vault path to an Obsidian template file. Empty = use built-in template. */
  templateFile: string;
  /** Template for the note filename using {{placeholder}} syntax. Empty = use default. */
  noteNameTemplate: string;
  /** The exact heading line under which attendees are injected. */
  attendeesHeading: string;
  /** The exact heading line under which the meeting URL + description are injected. */
  notesHeading: string;
  /** Open the created note immediately after creation. */
  openAfterCreate: boolean;
  /** When true, the rename toggle in the override modal initialises to ON by default. */
  overrideRenameDefault: boolean;
  /**
   * How the import modal seeds override/rename when the active note body is empty.
   * `none` = no seeding; `override` = override ON (rename from overrideRenameDefault);
   * `override-and-rename` = both ON.
   */
  emptyNoteOverrideBehavior: EmptyNoteOverrideBehavior;
  /** Default meeting duration in minutes for manual entry and start-time rounding. */
  timeIncrement: 15 | 30 | 60;
  /** When false, the ribbon icon is not registered on plugin load. */
  showRibbonIcon: boolean;
  /** When false, the folder context-menu item is not added. Takes effect on the next right-click. */
  showFolderMenu: boolean;
  /**
   * Last plugin version for which the user dismissed What's New via
   * "Do not show again". Omitted on first install; not shown in the settings UI.
   */
  lastSeenVersion?: string;
}

export const DEFAULT_SETTINGS: IcalMeetingNotesSettings = {
  notesFolder: "",
  useActiveFolder: true,
  templateFile: "",
  noteNameTemplate: "",
  attendeesHeading: "## Attendees",
  notesHeading: "## Invite Notes",
  openAfterCreate: true,
  overrideRenameDefault: false,
  emptyNoteOverrideBehavior: "none",
  timeIncrement: 30,
  showRibbonIcon: true,
  showFolderMenu: true,
};

// ── Folder suggest ─────────────────────────────────────────────────────────

class FolderSuggest extends AbstractInputSuggest<TFolder> {
  private selectCallback: (value: string) => void | Promise<void>;

  constructor(app: App, inputEl: HTMLInputElement, onSelect: (value: string) => void | Promise<void>) {
    super(app, inputEl);
    this.selectCallback = onSelect;
  }

  getSuggestions(query: string): TFolder[] {
    const lower = query.toLowerCase();
    const folders: TFolder[] = [];
    this.app.vault.getAllLoadedFiles().forEach((f: TAbstractFile) => {
      if (f instanceof TFolder && f.path.toLowerCase().contains(lower)) {
        folders.push(f);
      }
    });
    return folders.slice(0, 20);
  }

  renderSuggestion(folder: TFolder, el: HTMLElement) {
    el.setText(folder.isRoot() ? "/" : folder.path);
  }

  selectSuggestion(folder: TFolder) {
    const value = folder.isRoot() ? "" : folder.path;
    this.setValue(value);
    void this.selectCallback(value);
    this.close();
  }
}

// ── Markdown file suggest ──────────────────────────────────────────────────

class FileSuggest extends AbstractInputSuggest<TFile> {
  private selectCallback: (value: string) => void | Promise<void>;

  constructor(app: App, inputEl: HTMLInputElement, onSelect: (value: string) => void | Promise<void>) {
    super(app, inputEl);
    this.selectCallback = onSelect;
  }

  getSuggestions(query: string): TFile[] {
    const lower = query.toLowerCase();
    return this.app.vault
      .getMarkdownFiles()
      .filter((f) => f.path.toLowerCase().contains(lower))
      .slice(0, 20);
  }

  renderSuggestion(file: TFile, el: HTMLElement) {
    el.setText(file.path);
  }

  selectSuggestion(file: TFile) {
    this.setValue(file.path);
    void this.selectCallback(file.path);
    this.close();
  }
}

// ── Settings tab ───────────────────────────────────────────────────────────

export class IcalMeetingNotesSettingTab extends PluginSettingTab {
  plugin: IcalMeetingNotesPlugin;

  constructor(app: App, plugin: IcalMeetingNotesPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    new Setting(containerEl).setName(t("settings.heading")).setHeading();

    new Setting(containerEl)
      .setName(t("settings.whats_new.name"))
      .setDesc(t("settings.whats_new.desc"))
      .addButton((btn) =>
        btn.setButtonText(t("settings.whats_new.button")).onClick(() => {
          this.plugin.openWhatsNewFromSettings();
        })
      );

    new Setting(containerEl)
      .setName(t("settings.show_ribbon.name"))
      .setDesc(t("settings.show_ribbon.desc"))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showRibbonIcon).onChange(async (value) => {
          this.plugin.settings.showRibbonIcon = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t("settings.show_folder_menu.name"))
      .setDesc(t("settings.show_folder_menu.desc"))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showFolderMenu).onChange(async (value) => {
          this.plugin.settings.showFolderMenu = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t("settings.active_folder.name"))
      .setDesc(t("settings.active_folder.desc"))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.useActiveFolder).onChange(async (value) => {
          this.plugin.settings.useActiveFolder = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t("settings.folder.name"))
      .setDesc(t("settings.folder.desc"))
      .addText((text) => {
        new FolderSuggest(this.app, text.inputEl, async (value) => {
          this.plugin.settings.notesFolder = value;
          await this.plugin.saveSettings();
        });
        text
          .setPlaceholder(t("settings.folder.placeholder"))
          .setValue(this.plugin.settings.notesFolder)
          .onChange(async (value) => {
            this.plugin.settings.notesFolder = value.trim();
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(t("settings.template.name"))
      .setDesc(t("settings.template.desc"))
      .addText((text) => {
        new FileSuggest(this.app, text.inputEl, async (value) => {
          this.plugin.settings.templateFile = value;
          await this.plugin.saveSettings();
        });
        text
          .setPlaceholder(t("settings.template.placeholder"))
          .setValue(this.plugin.settings.templateFile)
          .onChange(async (value) => {
            this.plugin.settings.templateFile = value.trim();
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(t("settings.note_name_template.name"))
      .setDesc(t("settings.note_name_template.desc"))
      .addText((text) =>
        text
          .setPlaceholder(t("settings.note_name_template.placeholder"))
          .setValue(this.plugin.settings.noteNameTemplate)
          .onChange(async (value) => {
            this.plugin.settings.noteNameTemplate = value.trim();
            await this.plugin.saveSettings();
          })
      );

    const varRef = containerEl.createDiv({ cls: "ical-var-ref" });
    varRef.createSpan({ text: t("settings.note_name_template.variables"), cls: "ical-var-ref__label" });
    const varList = varRef.createEl("ul", { cls: "ical-var-ref__list" });
    for (const [token, desc] of [
      ["{{date}}", "event date"],
      ["{{title}}", "meeting title"],
      ["{{startTime}}", "start time"],
      ["{{endTime}}", "end time"],
      ["{{organizer}}", "organizer name or email (empty if not present)"],
    ] as const) {
      const li = varList.createEl("li");
      li.createEl("code", { text: token });
      li.createSpan({ text: ` — ${desc}` });
    }

    new Setting(containerEl)
      .setName(t("settings.attendees_heading.name"))
      .setDesc(t("settings.attendees_heading.desc"))
      .addText((text) =>
        text
          .setPlaceholder("## Attendees")
          .setValue(this.plugin.settings.attendeesHeading)
          .onChange(async (value) => {
            this.plugin.settings.attendeesHeading = value.trim();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.notes_heading.name"))
      .setDesc(t("settings.notes_heading.desc"))
      .addText((text) =>
        text
          .setPlaceholder("## Invite Notes")
          .setValue(this.plugin.settings.notesHeading)
          .onChange(async (value) => {
            this.plugin.settings.notesHeading = value.trim();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.open_after.name"))
      .setDesc(t("settings.open_after.desc"))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.openAfterCreate).onChange(async (value) => {
          this.plugin.settings.openAfterCreate = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t("settings.override_rename_default.name"))
      .setDesc(t("settings.override_rename_default.desc"))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.overrideRenameDefault).onChange(async (value) => {
          this.plugin.settings.overrideRenameDefault = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t("settings.empty_note_override.name"))
      .setDesc(t("settings.empty_note_override.desc"))
      .addDropdown((drop) => {
        drop
          .addOption("none", t("settings.empty_note_override.option_none"))
          .addOption("override", t("settings.empty_note_override.option_override"))
          .addOption("override-and-rename", t("settings.empty_note_override.option_override_and_rename"))
          .setValue(this.plugin.settings.emptyNoteOverrideBehavior)
          .onChange(async (value) => {
            this.plugin.settings.emptyNoteOverrideBehavior = value as EmptyNoteOverrideBehavior;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(t("settings.time_increment.name"))
      .setDesc(t("settings.time_increment.desc"))
      .addDropdown((drop) => {
        drop
          .addOption("15", "15 min")
          .addOption("30", "30 min")
          .addOption("60", "60 min")
          .setValue(String(this.plugin.settings.timeIncrement))
          .onChange(async (value) => {
            this.plugin.settings.timeIncrement = Number(value) as 15 | 30 | 60;
            await this.plugin.saveSettings();
          });
      });
  }
}
