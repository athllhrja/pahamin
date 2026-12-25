import type { StateStorage } from "zustand/middleware";

export const safeLocalStorage: StateStorage = {
  getItem: (name) =>
    typeof globalThis.localStorage === "undefined"
      ? null
      : globalThis.localStorage.getItem(name),
  setItem: (name, value) => {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.setItem(name, value);
    }
  },
  removeItem: (name) => {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.removeItem(name);
    }
  },
};
