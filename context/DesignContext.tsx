"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_STATE, THEME_STORAGE_KEY } from "@/lib/presets";
import { designReducer, sanitizeState } from "@/lib/designState";
import { buildThemeVars } from "@/lib/theme";
import type {
  CSSVariableStyle,
  CssVars,
  DesignDispatch,
  DesignState,
} from "@/types/design";

interface DesignContextValue {
  state: DesignState;
  dispatch: DesignDispatch;
  hydrated: boolean;
  vars: CssVars;
  varsStyle: CSSVariableStyle;
  resetDesign: () => void;
  importDesign: (value: unknown) => boolean;
}

const DesignContext = createContext<DesignContextValue | null>(null);

function loadPersistedState(): DesignState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return null;
    return sanitizeState(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

function persistState(state: DesignState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* Storage can be unavailable (private mode, quota). State stays in memory. */
  }
}

export function DesignProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(designReducer, DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const persisted = loadPersistedState();
    if (persisted) {
      dispatch({ type: "hydrate", state: persisted });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistState(state);
  }, [state, hydrated]);

  const resetDesign = useCallback(() => {
    dispatch({ type: "reset" });
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      /* Ignore storage failures. */
    }
  }, []);

  const importDesign = useCallback((value: unknown): boolean => {
    const parsed = sanitizeState(value);
    if (!parsed) return false;
    dispatch({ type: "hydrate", state: parsed });
    return true;
  }, []);

  const vars = useMemo(() => buildThemeVars(state), [state]);
  const varsStyle = useMemo(
    () => ({ ...vars, colorScheme: state.colorMode }) as CSSVariableStyle,
    [vars, state.colorMode],
  );

  const value = useMemo<DesignContextValue>(
    () => ({
      state,
      dispatch,
      hydrated,
      vars,
      varsStyle,
      resetDesign,
      importDesign,
    }),
    [state, dispatch, hydrated, vars, varsStyle, resetDesign, importDesign],
  );

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>;
}

export function useDesign(): DesignContextValue {
  const context = useContext(DesignContext);
  if (!context) {
    throw new Error("useDesign must be used inside <DesignProvider>.");
  }
  return context;
}
