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
import { LOCALE_COOKIE, dirForLocale } from "@/lib/locale";
import type {
  CSSVariableStyle,
  CssVars,
  DesignDispatch,
  DesignState,
} from "@/types/design";
import type { Feedback } from "@/hooks/useDesignActions";

interface DesignContextValue {
  state: DesignState;
  dispatch: DesignDispatch;
  hydrated: boolean;
  vars: CssVars;
  varsStyle: CSSVariableStyle;
  resetDesign: () => void;
  importDesign: (value: unknown) => boolean;
  /** Transient toast shown by the global <Toast /> on every route. */
  feedback: Feedback;
  setFeedback: (feedback: Feedback) => void;
}

const DesignContext = createContext<DesignContextValue | null>(null);

const IDLE_FEEDBACK: Feedback = { kind: "idle", message: "" };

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

function persistLocaleCookie(locale: DesignState["locale"]): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${LOCALE_COOKIE}=${locale};path=/;max-age=${
      60 * 60 * 24 * 365
    };samesite=lax`;
  } catch {
    /* Cookies can be blocked; the server keeps its own fallback. */
  }
}

interface DesignProviderProps {
  children: ReactNode;
  /** Locale resolved on the server so the first paint matches <html lang dir>. */
  initialLocale?: DesignState["locale"];
}

export function DesignProvider({ children, initialLocale }: DesignProviderProps) {
  const [state, dispatch] = useReducer(designReducer, {
    ...DEFAULT_STATE,
    locale: initialLocale ?? DEFAULT_STATE.locale,
  });
  const [hydrated, setHydrated] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(IDLE_FEEDBACK);

  useEffect(() => {
    const persisted = loadPersistedState();
    if (persisted) {
      // The cookie wins over localStorage for the interface language.
      dispatch({
        type: "hydrate",
        state: { ...persisted, locale: initialLocale ?? persisted.locale },
      });
    }
    setHydrated(true);
  }, [initialLocale]);

  useEffect(() => {
    if (!hydrated) return;
    persistState(state);
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (root.lang !== state.locale) root.lang = state.locale;
    const dir = dirForLocale(state.locale);
    if (root.dir !== dir) root.dir = dir;
    persistLocaleCookie(state.locale);
  }, [state.locale, hydrated]);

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
      feedback,
      setFeedback,
    }),
    [
      state,
      dispatch,
      hydrated,
      vars,
      varsStyle,
      resetDesign,
      importDesign,
      feedback,
      setFeedback,
    ],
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
