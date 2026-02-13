import type { Storage } from "redux-persist";

/**
 * localStorage-backed storage for redux-persist.
 * No-ops on server (Next.js SSR) where window is undefined.
 */
function createNoopStorage(): Storage {
  return {
    getItem() {
      return Promise.resolve(null);
    },
    setItem(_key: string, value: string) {
      return Promise.resolve();
    },
    removeItem() {
      return Promise.resolve();
    },
  };
}

const noop = createNoopStorage();

export const persistStorage: Storage =
  typeof window === "undefined"
    ? noop
    : {
        getItem: (key: string) => Promise.resolve(localStorage.getItem(key)),
        setItem: (key: string, value: string) => {
          localStorage.setItem(key, value);
          return Promise.resolve();
        },
        removeItem: (key: string) => {
          localStorage.removeItem(key);
          return Promise.resolve();
        },
      };
