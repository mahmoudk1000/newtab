export type NameAlign = 'left' | 'center' | 'right';
export type ContentWidth = 'small' | 'medium' | 'wide';
export type CategoryColumns = 3 | 4 | 5 | 6;
export type SearchEngine = 'duckduckgo' | 'google';

export type BookmarkLink = {
  id: string;
  label: string;
  url: string;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  align: NameAlign;
  links: BookmarkLink[];
};

export type ThemeState = {
  background: string;
  foreground: string;
  accent: string;
  surface: string;
  lightForeground: string;
  categoryText: string;
};

export type StartPageState = {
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
  darkMode: boolean;
  customTheme: ThemeState | null;
  theme: ThemeState;
  categories: Category[];
};

/** A color picker input paired with its hex text input in the panel. */
export type ThemeField = {
  key: keyof ThemeState;
  picker: HTMLInputElement;
  hex: HTMLInputElement;
};

/* Open-Meteo API response shapes. */
export type GeoResult = {
  results?: { latitude: number; longitude: number }[];
};

export type ForecastResult = {
  current?: { temperature_2m: number; weather_code: number };
};
