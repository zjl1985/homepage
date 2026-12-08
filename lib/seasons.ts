export type SeasonId = "spring" | "summer" | "autumn" | "winter";

export type SeasonSpec = {
  id: SeasonId;
  index: number;
  zh: string;
  en: string;
  code: string;
  paletteName: string;
  poem: string;
  mode: "light" | "dark";
  themeColor: string;
  /** RGB triplets normalized 0..1 for WebGL uniforms: [bg, primary/mid, highlight/accent] */
  shaderColors: {
    bg: [number, number, number];
    mid: [number, number, number];
    accent: [number, number, number];
  };
  /** Three nature pigment swatches shown in the almanac specimen bar */
  swatches: readonly [string, string, string];
};

export const SEASON_ORDER: readonly SeasonId[] = [
  "spring",
  "summer",
  "autumn",
  "winter",
] as const;

export const SEASONS: Record<SeasonId, SeasonSpec> = {
  spring: {
    id: "spring",
    index: 0,
    zh: "春",
    en: "Spring",
    code: "NT 07",
    paletteName: "Sakura",
    poem: "Soft. Brief. Blooming.",
    mode: "light",
    themeColor: "#f6ebdd",
    shaderColors: {
      bg: [246 / 255, 235 / 255, 221 / 255],
      mid: [59 / 255, 42 / 255, 51 / 255],
      accent: [240 / 255, 100 / 255, 143 / 255],
    },
    swatches: ["#F6EBDD", "#3B2A33", "#F0648F"],
  },
  summer: {
    id: "summer",
    index: 1,
    zh: "夏",
    en: "Summer",
    code: "NT 03",
    paletteName: "Moss Ink",
    poem: "Damp. Green. Breathing.",
    mode: "dark",
    themeColor: "#06150b",
    shaderColors: {
      bg: [6 / 255, 21 / 255, 11 / 255],
      mid: [53 / 255, 196 / 255, 106 / 255],
      accent: [217 / 255, 247 / 255, 166 / 255],
    },
    swatches: ["#06150B", "#35C46A", "#D9F7A6"],
  },
  autumn: {
    id: "autumn",
    index: 2,
    zh: "秋",
    en: "Autumn",
    code: "NT 04",
    paletteName: "Dune",
    poem: "Dry. Slow. Endless.",
    mode: "light",
    themeColor: "#f5e8d0",
    shaderColors: {
      bg: [245 / 255, 232 / 255, 208 / 255],
      mid: [44 / 255, 36 / 255, 86 / 255],
      accent: [210 / 255, 85 / 255, 43 / 255],
    },
    swatches: ["#F1DDB8", "#2C2456", "#D2552B"],
  },
  winter: {
    id: "winter",
    index: 3,
    zh: "冬",
    en: "Winter",
    code: "NT 01",
    paletteName: "Glacier Night",
    poem: "High. Cold. First light.",
    mode: "dark",
    themeColor: "#0a1a3f",
    shaderColors: {
      bg: [10 / 255, 26 / 255, 63 / 255],
      mid: [111 / 255, 168 / 255, 255 / 255],
      accent: [255 / 255, 179 / 255, 138 / 255],
    },
    swatches: ["#0A1A3F", "#6FA8FF", "#FFB38A"],
  },
};

export function isSeasonId(value: string | null | undefined): value is SeasonId {
  return value === "spring" || value === "summer" || value === "autumn" || value === "winter";
}

export function getSeasonForMonth(month1To12: number): SeasonId {
  if (month1To12 >= 3 && month1To12 <= 5) return "spring";
  if (month1To12 >= 6 && month1To12 <= 8) return "summer";
  if (month1To12 >= 9 && month1To12 <= 11) return "autumn";
  return "winter";
}

export function detectCurrentSeason(date: Date = new Date()): SeasonId {
  try {
    const monthStr = new Intl.DateTimeFormat("en-US", {
      month: "numeric",
      timeZone: "Asia/Shanghai",
    }).format(date);
    const month = Number.parseInt(monthStr, 10);
    if (!Number.isNaN(month)) return getSeasonForMonth(month);
  } catch {
    // Fallback to local clock if Intl timezone fails.
  }
  return getSeasonForMonth(date.getMonth() + 1);
}

/** Inline script injected into <head> to apply the seasonal palette before first paint. */
export const SEASON_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(location.search).get('season');var v=['spring','summer','autumn','winter'];var s=v.indexOf(p)!==-1?p:sessionStorage.getItem('zero-season');if(v.indexOf(s)===-1){var m=new Date().getMonth()+1;s=m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter';}document.documentElement.dataset.season=s;}catch(e){document.documentElement.dataset.season='winter';}})();`;
