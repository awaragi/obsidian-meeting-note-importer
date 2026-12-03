import { describe, expect, it, vi } from "vitest";
import {
  getNotebookNavigatorMenus,
  registerNotebookNavigatorFolderMenu,
  type NotebookNavigatorMenusApi,
  type NotebookNavigatorMenuItem,
} from "./notebookNavigatorMenus";

function fakeItem(): NotebookNavigatorMenuItem & {
  title?: string;
  icon?: string;
  click?: () => void;
} {
  const item: NotebookNavigatorMenuItem & {
    title?: string;
    icon?: string;
    click?: () => void;
  } = {
    setTitle(title) {
      item.title = title;
      return item;
    },
    setIcon(icon) {
      item.icon = icon;
      return item;
    },
    onClick(cb) {
      item.click = cb;
      return item;
    },
  };
  return item;
}

describe("getNotebookNavigatorMenus", () => {
  it("returns undefined when the plugin is missing", () => {
    expect(getNotebookNavigatorMenus({})).toBeUndefined();
    expect(getNotebookNavigatorMenus({ plugins: { plugins: {} } })).toBeUndefined();
  });

  it("returns the menus API when present", () => {
    const menus = { registerFolderMenu: () => () => undefined };
    const app = {
      plugins: { plugins: { "notebook-navigator": { api: { menus } } } },
    };
    expect(getNotebookNavigatorMenus(app)).toBe(menus);
  });
});

describe("registerNotebookNavigatorFolderMenu", () => {
  it("is a no-op when the API is missing", () => {
    expect(
      registerNotebookNavigatorFolderMenu(undefined, {
        isEnabled: () => true,
        title: "New/Import meeting note",
        icon: "calendar-plus",
        onOpen: () => undefined,
      })
    ).toBeUndefined();
  });

  it("registers a callback that adds the item when enabled", () => {
    let registered:
      | ((ctx: {
          addItem: (cb: (item: NotebookNavigatorMenuItem) => void) => void;
          folder: { path: string };
        }) => void)
      | undefined;

    const menus: NotebookNavigatorMenusApi = {
      registerFolderMenu(cb) {
        registered = cb;
        return () => undefined;
      },
    };

    const onOpen = vi.fn();
    const dispose = registerNotebookNavigatorFolderMenu(menus, {
      isEnabled: () => true,
      title: "New/Import meeting note",
      icon: "calendar-plus",
      onOpen,
    });
    expect(typeof dispose).toBe("function");
    expect(registered).toBeTypeOf("function");

    const item = fakeItem();
    registered!({
      folder: { path: "Projects/Acme" },
      addItem: (cb) => cb(item),
    });

    expect(item.title).toBe("New/Import meeting note");
    expect(item.icon).toBe("calendar-plus");
    item.click!();
    expect(onOpen).toHaveBeenCalledWith("Projects/Acme");
  });

  it("skips adding the item when the setting is off", () => {
    let registered:
      | ((ctx: {
          addItem: (cb: (item: NotebookNavigatorMenuItem) => void) => void;
          folder: { path: string };
        }) => void)
      | undefined;

    const menus: NotebookNavigatorMenusApi = {
      registerFolderMenu(cb) {
        registered = cb;
        return () => undefined;
      },
    };

    registerNotebookNavigatorFolderMenu(menus, {
      isEnabled: () => false,
      title: "New/Import meeting note",
      icon: "calendar-plus",
      onOpen: () => undefined,
    });

    let addItemCalled = false;
    registered!({
      folder: { path: "Projects/Acme" },
      addItem: () => {
        addItemCalled = true;
      },
    });
    expect(addItemCalled).toBe(false);
  });
});
