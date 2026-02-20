import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import appReducer from "./appSlice";
import authReducer from "./slices/authSlice";
import booksReducer from "./slices/booksSlice";
import inventoryReducer from "./slices/inventorySlice";
import { persistStorage } from "./storage";

const KNOWN_REDUCER_KEYS = ["app", "auth", "books", "inventory"] as const;

const rootReducer = combineReducers({
  app: appReducer,
  auth: authReducer,
  books: booksReducer,
  inventory: inventoryReducer,
});

const persistConfig = {
  key: "aspire-root",
  storage: persistStorage,
  whitelist: ["auth"],
  // Strip unknown keys (e.g. from extensions using same localStorage) so the reducer never sees them
  migrate: (state: Record<string, unknown> | undefined, _version: number) => {
    if (!state || typeof state !== "object")
      return Promise.resolve(state ?? undefined);
    const unknownKeys = Object.keys(state).filter(
      (k) =>
        !KNOWN_REDUCER_KEYS.includes(k as (typeof KNOWN_REDUCER_KEYS)[number]),
    );
    if (unknownKeys.length === 0) return Promise.resolve(state);
    const cleaned: Record<string, unknown> = {};
    for (const key of KNOWN_REDUCER_KEYS) {
      if (key in state) cleaned[key] = state[key];
    }
    // Preserve _persist so redux-persist types are satisfied
    if ("_persist" in state && state._persist != null) cleaned._persist = state._persist;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return Promise.resolve(cleaned as any);
  },
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
