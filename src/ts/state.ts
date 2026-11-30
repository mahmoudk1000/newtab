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
  links: BookmarkLink[];
}

export interface StartPageState {
  quote: string;
  weather: string;
  showSearch: boolean;
  use24h: boolean;
  categories: Category[];
}

const STORAGE_KEY = 'novastart_data_v1';

export const DEFAULT_CATEGORY_COLOR = '#96CDFB';
export const DEFAULT_STATE: StartPageState = {
  quote: 'The internet is, where knowledge flows freely, but so does misinformation.',
  weather: '18°C • Clear',
  showSearch: true,
  use24h: true,
  categories: [
    { id: 'cat-general', name: 'GENERAL', color: '#D7C1ED', links: [] },
    { id: 'cat-tech', name: 'TECH', color: '#96CDFB', links: [] },
    { id: 'cat-daily', name: 'DAILY', color: '#B5E8E0', links: [] },
    { id: 'cat-sonstige', name: 'SONSTIGE', color: '#F28FAD', links: [] },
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
      weather: typeof parsed.weather === 'string' ? parsed.weather : DEFAULT_STATE.weather,
      showSearch: typeof parsed.showSearch === 'boolean' ? parsed.showSearch : true,
      use24h: typeof parsed.use24h === 'boolean' ? parsed.use24h : true,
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
    color: normalizeColor(obj.color),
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

function normalizeColor(value: unknown): string {
  return typeof value === 'string' && isValidHexColor(value) ? value : DEFAULT_CATEGORY_COLOR;
}
