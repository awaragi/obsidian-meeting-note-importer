/**
 * Soft integration with Notebook Navigator's public Menus API.
 * No runtime import of Obsidian or Notebook Navigator — callers pass plain shapes.
 */

export interface NotebookNavigatorMenuItem {
  setTitle(title: string): NotebookNavigatorMenuItem;
  setIcon(icon: string): NotebookNavigatorMenuItem;
  onClick(callback: () => void): NotebookNavigatorMenuItem;
}

export interface NotebookNavigatorFolderMenuContext {
  addItem(cb: (item: NotebookNavigatorMenuItem) => void): void;
  folder: { path: string };
}

export interface NotebookNavigatorMenusApi {
  registerFolderMenu(
    callback: (context: NotebookNavigatorFolderMenuContext) => void
  ): () => void;
}

export interface RegisterNotebookNavigatorFolderMenuOptions {
  isEnabled: () => boolean;
  title: string;
  icon: string;
  onOpen: (folderPath: string) => void;
}

/** Read the menus API from a plugin host shaped like Obsidian's `app`. */
export function getNotebookNavigatorMenus(app: unknown): NotebookNavigatorMenusApi | undefined {
  const host = app as {
    plugins?: {
      plugins?: Record<string, { api?: { menus?: NotebookNavigatorMenusApi } } | undefined>;
    };
  };
  return host.plugins?.plugins?.["notebook-navigator"]?.api?.menus;
}

/**
 * Register the folder menu item when the API exists.
 * Returns a dispose function, or `undefined` when Notebook Navigator is unavailable.
 */
export function registerNotebookNavigatorFolderMenu(
  menus: NotebookNavigatorMenusApi | undefined,
  options: RegisterNotebookNavigatorFolderMenuOptions
): (() => void) | undefined {
  if (!menus || typeof menus.registerFolderMenu !== "function") return undefined;

  return menus.registerFolderMenu(({ addItem, folder }) => {
    if (!options.isEnabled()) return;
    addItem((item) => {
      item
        .setTitle(options.title)
        .setIcon(options.icon)
        .onClick(() => options.onOpen(folder.path));
    });
  });
}
