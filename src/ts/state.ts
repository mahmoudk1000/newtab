import { DEFAULT_CATEGORY_COLOR, DEFAULT_THEME, normalizeHex } from './colors.js';
import type {
  BookmarkLink,
  Category,
  CategoryColumns,
  ContentWidth,
  NameAlign,
  SearchEngine,
  StartPageState,
  ThemeState,
} from './types.js';

const STORAGE_KEY = 'novastart_data_v1';

export const DEFAULT_STATE: StartPageState = {
  quote: 'The internet is, where knowledge flows freely, but so does misinformation.',
  weatherLocation: '',
  weather: '',
  showSearch: true,
  showWeather: true,
  use24h: true,
  contentWidth: 'wide',
  categoryColumns: 4,
  searchEngine: 'duckduckgo',
  customizeButtonVisible: true,
  darkMode: true,
  customTheme: null,
  theme: { ...DEFAULT_THEME },
  categories: [
    { id: 'cat-general', name: 'GENERAL', color: '#D7C1ED', align: 'left', links: [] },
    { id: 'cat-tech', name: 'TECH', color: '#96CDFB', align: 'left', links: [] },
    { id: 'cat-daily', name: 'DAILY', color: '#B5E8E0', align: 'left', links: [] },
    { id: 'cat-random', name: 'RANDOM', color: '#F28FAD', align: 'left', links: [] },
  ],
};

/** A fresh copy of the defaults (for first load and "Reset defaults"). */
export function resetState(): StartPageState {
  return structuredClone(DEFAULT_STATE);
}

/** Load the saved state, falling back to defaults for anything missing or invalid. */
export function loadState(): StartPageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return resetState();

    const parsed = JSON.parse(raw) as Partial<StartPageState> | null;
    if (!parsed || !Array.isArray(parsed.categories)) return resetState();

    return {
      quote: typeof parsed.quote === 'string' ? parsed.quote : DEFAULT_STATE.quote,
      weatherLocation: typeof parsed.weatherLocation === 'string' ? parsed.weatherLocation : '',
      weather: typeof parsed.weather === 'string' ? parsed.weather : '',
      showSearch: typeof parsed.showSearch === 'boolean' ? parsed.showSearch : true,
      showWeather: typeof parsed.showWeather === 'boolean' ? parsed.showWeather : true,
      use24h: typeof parsed.use24h === 'boolean' ? parsed.use24h : true,
      contentWidth: normalizeContentWidth(parsed.contentWidth),
      categoryColumns: normalizeCategoryColumns(parsed.categoryColumns),
      searchEngine: normalizeSearchEngine(parsed.searchEngine),
      customizeButtonVisible:
        typeof parsed.customizeButtonVisible === 'boolean' ? parsed.customizeButtonVisible : true,
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : true,
      customTheme:
        typeof parsed.customTheme === 'object' && parsed.customTheme !== null
          ? normalizeTheme(parsed.customTheme)
          : null,
      theme: normalizeTheme(parsed.theme),
      categories: parsed.categories.map(normalizeCategory),
    };
  } catch {
    return resetState();
  }
}

export function saveState(state: StartPageState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/* --- Normalizers for data read from localStorage --- */

function normalizeCategory(raw: unknown, index: number): Category {
  const obj = (raw ?? {}) as Record<string, unknown>;
  const rawLinks = Array.isArray(obj.links) ? obj.links : [];

  return {
    id: typeof obj.id === 'string' ? obj.id : `cat-${index}`,
    name: typeof obj.name === 'string' ? obj.name : `Category ${index + 1}`,
    color: normalizeHex(obj.color, DEFAULT_CATEGORY_COLOR),
    align: normalizeAlign(obj.align),
    links: rawLinks.map(normalizeLink),
  };
}

function normalizeLink(raw: unknown, index: number): BookmarkLink {
  const obj = (raw ?? {}) as Record<string, unknown>;
  return {
    id: typeof obj.id === 'string' ? obj.id : `link-${index}`,
    label: typeof obj.label === 'string' ? obj.label : 'Link',
    url: typeof obj.url === 'string' ? obj.url : 'https://',
  };
}

function normalizeTheme(raw: unknown): ThemeState {
  const obj = (raw ?? {}) as Record<string, unknown>;
  return {
    background: normalizeHex(obj.background, DEFAULT_THEME.background),
    foreground: normalizeHex(obj.foreground, DEFAULT_THEME.foreground),
    accent: normalizeHex(obj.accent, DEFAULT_THEME.accent),
    surface: normalizeHex(obj.surface, DEFAULT_THEME.surface),
    lightForeground: normalizeHex(obj.lightForeground, DEFAULT_THEME.lightForeground),
    categoryText: normalizeHex(obj.categoryText, DEFAULT_THEME.categoryText),
  };
}

function normalizeContentWidth(value: unknown): ContentWidth {
  if (value === 'small' || value === 'narrow') return 'small';
  return value === 'medium' ? 'medium' : 'wide';
}

function normalizeCategoryColumns(value: unknown): CategoryColumns {
  return value === 3 || value === 4 || value === 5 || value === 6 ? value : 4;
}

function normalizeSearchEngine(value: unknown): SearchEngine {
  return value === 'google' ? 'google' : 'duckduckgo';
}

function normalizeAlign(value: unknown): NameAlign {
  return value === 'center' || value === 'right' ? value : 'left';
}
