import { App, Modal, Setting } from "obsidian";
import {
  ChangelogEntry,
  resolveLocalizedList,
  resolveLocalizedString,
} from "./changelog";
import { locale, t } from "./i18n";

/**
 * Displays curated release notes. Calling onDoNotShowAgain persists lastSeenVersion;
 * closing via X does not.
 */
export class WhatsNewModal extends Modal {
  private pluginName: string;
  private entries: ChangelogEntry[];
  private onDoNotShowAgain: () => void | Promise<void>;

  constructor(
    app: App,
    pluginName: string,
    entries: ChangelogEntry[],
    onDoNotShowAgain: () => void | Promise<void>
  ) {
    super(app);
    this.pluginName = pluginName;
    this.entries = entries;
    this.onDoNotShowAgain = onDoNotShowAgain;
  }

  onOpen() {
    const { contentEl, modalEl } = this;
    contentEl.empty();
    contentEl.addClass("ical-whats-new");
    modalEl.addClass("ical-whats-new-modal");

    this.titleEl.setText(t("whats_new.title", { name: this.pluginName }));

    const body = contentEl.createDiv({ cls: "ical-whats-new__body" });
    const loc = locale();

    for (const entry of this.entries) {
      const block = body.createDiv({ cls: "ical-whats-new__version" });
      block.createEl("h2", { text: entry.version, cls: "ical-whats-new__version-title" });

      block.createEl("p", {
        text: resolveLocalizedString(entry.description, loc),
        cls: "ical-whats-new__description",
      });

      const newItems = resolveLocalizedList(entry.new, loc);
      if (newItems.length > 0) {
        block.createEl("h3", {
          text: t("whats_new.section_new"),
          cls: "ical-whats-new__section-heading",
        });
        this.renderList(block, newItems);
      }

      const updatedItems = resolveLocalizedList(entry.updated, loc);
      if (updatedItems.length > 0) {
        block.createEl("h3", {
          text: t("whats_new.section_updated"),
          cls: "ical-whats-new__section-heading",
        });
        this.renderList(block, updatedItems);
      }
    }

    const footer = contentEl.createDiv({ cls: "ical-whats-new__footer" });
    new Setting(footer).addButton((btn) =>
      btn
        .setButtonText(t("whats_new.do_not_show_again"))
        .setCta()
        .onClick(() => {
          void Promise.resolve(this.onDoNotShowAgain()).then(() => this.close());
        })
    );
  }

  onClose() {
    this.modalEl.removeClass("ical-whats-new-modal");
    this.contentEl.empty();
  }

  private renderList(parent: HTMLElement, items: string[]) {
    const ul = parent.createEl("ul", { cls: "ical-whats-new__list" });
    for (const item of items) {
      ul.createEl("li", { text: item });
    }
  }
}
