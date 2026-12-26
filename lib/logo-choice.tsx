/**
 * TEST ONLY: lets Areej switch between the four logo options inside the app.
 *
 * When she has chosen, set DEFAULT_LOGO to her choice, then delete this
 * provider, app/logo-lab.tsx and the unused paths in components/brand.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import type { LogoOption } from "@/components/brand/logoPaths";

const STORAGE_KEY = "sehail_test_logo";
export const DEFAULT_LOGO: LogoOption = 3;

interface LogoChoice {
  logo: LogoOption;
  setLogo: (option: LogoOption) => void;
}

const LogoContext = createContext<LogoChoice>({ logo: DEFAULT_LOGO, setLogo: () => {} });

export function LogoProvider({ children }: { children: ReactNode }) {
  const [logo, setLogoState] = useState<LogoOption>(DEFAULT_LOGO);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        const option = Number(saved);
        if (option >= 1 && option <= 4) setLogoState(option as LogoOption);
      })
      .catch(() => {});
  }, []);

  const setLogo = useCallback((option: LogoOption) => {
    setLogoState(option);
    AsyncStorage.setItem(STORAGE_KEY, String(option)).catch(() => {});
  }, []);

  return <LogoContext.Provider value={{ logo, setLogo }}>{children}</LogoContext.Provider>;
}

export const useLogo = () => useContext(LogoContext);
