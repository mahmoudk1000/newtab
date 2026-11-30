import { isValidHexColor } from './color.js';

export interface BookmarkLink {
  id: string;
  label: string;
  url: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  align: NameAlign;
  links: BookmarkLink[];
}

export type NameAlign = 'left' | 'center' | 'right';

export type ContentWidth = 'small' | 'medium' | 'wide';
export type CategoryColumns = 3 | 4 | 5 | 6;

export type SearchEngine = 'duckduckgo' | 'google';

export interface ThemeState {
  background: string;
  foreground: string;
  accent: string;
  surface: string;
  categoryText: string;
}

export interface StartPageState {
  quote: string;
  weatherLocation: string;
  weather: string;
  showSearch: boolean;
  showWeather: boolean;
  use24h: boolean;
  contentWidth: ContentWidth;
  categoryColumns: CategoryColumns;
  searchEngine: SearchEngine;
  customizeButtonVisible: boolean;
  theme: ThemeState;
  categories: Category[];
}

const STORAGE_KEY = 'novastart_data_v1';

export const DEFAULT_CATEGORY_COLOR = '#96CDFB';
export const DEFAULT_THEME: ThemeState = {
  background: '#0E141A',
  foreground: '#DDE3EC',
  accent: '#CCE6FF',
  surface: '#161C22',
  categoryText: '#003450',
};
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
  theme: { ...DEFAULT_THEME },
  categories: [
    { id: 'cat-general', name: 'GENERAL', color: '#D7C1ED', align: 'left', links: [] },
    { id: 'cat-tech', name: 'TECH', color: '#96CDFB', align: 'left', links: [] },
    { id: 'cat-daily', name: 'DAILY', color: '#B5E8E0', align: 'left', links: [] },
    { id: 'cat-random', name: 'RANDOM', color: '#F28FAD', align: 'left', links: [] },
  ],
};

export function resetState(): StartPageState {
  return structuredClone(DEFAULT_STATE);
}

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

function normalizeHex(value: unknown, fallback: string): string {
  return typeof value === 'string' && isValidHexColor(value) ? value : fallback;
}

function normalizeTheme(raw: unknown): ThemeState {
  const obj = (raw ?? {}) as Record<string, unknown>;
  return {
    background: normalizeHex(obj.background, DEFAULT_THEME.background),
    foreground: normalizeHex(obj.foreground, DEFAULT_THEME.foreground),
    accent: normalizeHex(obj.accent, DEFAULT_THEME.accent),
    surface: normalizeHex(obj.surface, DEFAULT_THEME.surface),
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
