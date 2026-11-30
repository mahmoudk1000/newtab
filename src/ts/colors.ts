import type { ThemeState } from './types.js';

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

/** True when the value is a 6-digit hex color such as `#a1b2c3`. */
export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value);
}

/** Fall back to `fallback` when the value is not a valid hex color. */
export function normalizeHex(value: unknown, fallback: string): string {
  return typeof value === 'string' && isValidHexColor(value) ? value : fallback;
}

/** Pick a readable text color (dark or light) for the given background color. */
export function readableTextOn(hex: string): string {
  if (!isValidHexColor(hex)) return '#003450';
  const r = channel(hex, 1, 3);
  const g = channel(hex, 3, 5);
  const b = channel(hex, 5, 7);
  const luminance = 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  return luminance > 0.45 ? '#003450' : '#F5F8FB';
}

function channel(hex: string, start: number, end: number): number {
  return parseInt(hex.slice(start, end), 16) / 255;
}

function linearize(value: number): number {
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

/** Default color for newly added categories. */
export const DEFAULT_CATEGORY_COLOR = '#96CDFB';

/** Default (dark) theme, used on first load and after "Reset defaults". */
export const DEFAULT_THEME: ThemeState = {
  background: '#0E141A',
  foreground: '#DDE3EC',
  accent: '#CCE6FF',
  surface: '#161C22',
  lightForeground: '#BEC4CD',
  categoryText: '#003450',
};

/** Colors applied while dark mode is switched off. */
export const LIGHT_THEME: ThemeState = {
  background: '#F4F5F7',
  foreground: '#1B2129',
  accent: '#1663A8',
  surface: '#FFFFFF',
  lightForeground: '#5C6670',
  categoryText: '#003450',
};
