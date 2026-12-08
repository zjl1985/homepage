"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  SEASONS,
  detectCurrentSeason,
  isSeasonId,
  type SeasonId,
  type SeasonSpec,
} from "@/lib/seasons";

type SeasonContextValue = {
  season: SeasonId;
  spec: SeasonSpec;
  setSeason: (next: SeasonId) => void;
};

const SeasonContext = createContext<SeasonContextValue>({
  season: "winter",
  spec: SEASONS.winter,
  setSeason: () => {},
});

const STORAGE_KEY = "zero-season";
const listeners = new Set<() => void>();
let clientSeason: SeasonId | null = null;

function resolveClientSeason(): SeasonId {
  if (clientSeason) return clientSeason;
  try {
    const fromQuery = new URLSearchParams(window.location.search).get("season");
    if (isSeasonId(fromQuery)) {
      clientSeason = fromQuery;
      return fromQuery;
    }
    const fromStorage = sessionStorage.getItem(STORAGE_KEY);
    if (isSeasonId(fromStorage)) {
      clientSeason = fromStorage;
      return fromStorage;
    }
  } catch {
    // Ignore storage/URL access errors.
  }
  const attr = document.documentElement.dataset.season;
  if (isSeasonId(attr)) {
    clientSeason = attr;
    return attr;
  }
  clientSeason = detectCurrentSeason();
  return clientSeason;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getClientSeason(): SeasonId {
  return resolveClientSeason();
}

function getServerSeason(): SeasonId {
  return "winter";
}

export function SeasonProvider({ children }: { children: ReactNode }) {
  const season = useSyncExternalStore(subscribe, getClientSeason, getServerSeason);

  useEffect(() => {
    document.documentElement.dataset.season = season;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = SEASONS[season].themeColor;
  }, [season]);

  const setSeason = useCallback((next: SeasonId) => {
    clientSeason = next;
    document.documentElement.dataset.season = next;
    try {
      sessionStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    notify();
  }, []);

  return (
    <SeasonContext.Provider value={{ season, spec: SEASONS[season], setSeason }}>
      {children}
    </SeasonContext.Provider>
  );
}

export function useSeason() {
  return useContext(SeasonContext);
}
