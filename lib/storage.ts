import { createJSONStorage } from "zustand/middleware";

export type StorageAdapter = {
  getItem: (name: string) => string | null;
  setItem: (name: string, value: string) => void;
  removeItem: (name: string) => void;
};

const memoryStorage = new Map<string, string>();

const fallbackAdapter: StorageAdapter = {
  getItem: (name) => memoryStorage.get(name) ?? null,
  setItem: (name, value) => {
    memoryStorage.set(name, value);
  },
  removeItem: (name) => memoryStorage.delete(name)
};

const localStorageAdapter: StorageAdapter = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(name);
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(name, value);
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(name);
  }
};

const resolveAdapter = () =>
  typeof window === "undefined" ? fallbackAdapter : localStorageAdapter;

export const createPersistStorage = <T>() =>
  createJSONStorage<T>(() => resolveAdapter());
