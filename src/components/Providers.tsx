"use client";

import { useEffect } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { AuthGuard } from "@/components/AuthGuard";
import { configureAuth } from "@/lib/axios";
import { store, persistor } from "@/store";
import { theme } from "@/theme";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    configureAuth(store);
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AuthGuard>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            {children}
          </ThemeProvider>
        </AuthGuard>
      </PersistGate>
    </Provider>
  );
}
