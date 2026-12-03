import { App, Modal, Setting } from "obsidian";
import { t } from "./i18n";
import type { SeriesInstance } from "./icsSeries";

/**
 * Ask the user which occurrence of a recurring ICS series to import.
 * Resolves to the chosen instance, or null if cancelled / closed.
 */
export function chooseSeriesInstance(
  app: App,
  meetingTitle: string,
  instances: SeriesInstance[],
  suggestedIndex: number
): Promise<SeriesInstance | null> {
  return new Promise((resolve) => {
    const modal = new InstanceSelectModal(app, meetingTitle, instances, suggestedIndex, resolve);
    modal.open();
  });
}

class InstanceSelectModal extends Modal {
  private meetingTitle: string;
  private instances: SeriesInstance[];
  private selectedIndex: number;
  private settle: (value: SeriesInstance | null) => void;
  private settled = false;

  constructor(
    app: App,
    meetingTitle: string,
    instances: SeriesInstance[],
    suggestedIndex: number,
    settle: (value: SeriesInstance | null) => void
  ) {
    super(app);
    this.meetingTitle = meetingTitle;
    this.instances = instances;
    this.selectedIndex = Math.min(
      Math.max(suggestedIndex, 0),
      Math.max(instances.length - 1, 0)
    );
    this.settle = settle;
  }

  onOpen() {
    const { contentEl, modalEl } = this;
    contentEl.empty();
    contentEl.addClass("ical-instance-select");
    modalEl.addClass("ical-instance-select-modal");

    this.titleEl.setText(t("modal.instance_select.title"));

    contentEl.createEl("p", {
      text: t("modal.instance_select.hint", { title: this.meetingTitle }),
      cls: "ical-instance-select__hint",
    });

    const list = contentEl.createDiv({ cls: "ical-instance-select__list" });
    const name = "ical-instance-choice";
    let selectedRow: HTMLElement | null = null;

    this.instances.forEach((instance, index) => {
      const row = list.createEl("label", { cls: "ical-instance-select__row" });
      const radio = row.createEl("input", { type: "radio", attr: { name } });
      radio.checked = index === this.selectedIndex;
      if (radio.checked) {
        row.addClass("ical-instance-select__row--selected");
        selectedRow = row;
      }
      radio.addEventListener("change", () => {
        if (radio.checked) this.selectedIndex = index;
      });
      row.createSpan({ text: instance.label, cls: "ical-instance-select__label" });
    });

    // Keep the default selection in view — lists can be long for daily series.
    if (selectedRow) {
      requestAnimationFrame(() => {
        selectedRow?.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    }

    new Setting(contentEl)
      .addButton((btn) =>
        btn.setButtonText(t("modal.instance_select.cancel")).onClick(() => {
          this.finish(null);
        })
      )
      .addButton((btn) =>
        btn
          .setButtonText(t("modal.instance_select.confirm"))
          .setCta()
          .onClick(() => {
            this.finish(this.instances[this.selectedIndex] ?? null);
          })
      );
  }

  onClose() {
    this.finish(null, false);
  }

  private finish(value: SeriesInstance | null, closeModal = true) {
    if (this.settled) return;
    this.settled = true;
    this.settle(value);
    if (closeModal) this.close();
  }
}
