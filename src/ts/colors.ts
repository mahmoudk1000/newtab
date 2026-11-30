import type { ThemeState } from './types.js';

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value);
}

export function normalizeHex(value: unknown, fallback: string): string {
  return typeof value === 'string' && isValidHexColor(value) ? value : fallback;
}

export function readableTextOn(hex: string): string {
  if (!isValidHexColor(hex)) return '#003450';
  return luminanceOf(hex) > 0.45 ? '#003450' : '#F5F8FB';
}

export function readableAccentOn(accent: string, surface: string, fallback: string): string {
  if (isValidHexColor(accent) && isValidHexColor(surface) && contrastRatio(accent, surface) >= 3) {
    return accent;
  }
  if (!isValidHexColor(fallback)) return accent;
  if (!isValidHexColor(accent)) return fallback;
  for (const amount of [0.5, 0.65, 0.8, 1]) {
    const mixed = mixHex(accent, fallback, amount);
    if (contrastRatio(mixed, surface) >= 3) return mixed;
  }
  return fallback;
}

export function contrastRatio(a: string, b: string): number {
  if (!isValidHexColor(a) || !isValidHexColor(b)) return 1;
  const la = luminanceOf(a);
  const lb = luminanceOf(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function deleteColorFor(background: string): string {
  if (!isValidHexColor(background)) return '#F28B82';
  return luminanceOf(background) > 0.45 ? '#C62828' : '#F28B82';
}

function luminanceOf(hex: string): number {
  const r = channel(hex, 1, 3);
  const g = channel(hex, 3, 5);
  const b = channel(hex, 5, 7);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function mixHex(a: string, b: string, amount: number): string {
  const channelAt = (start: number): string => {
    const va = parseInt(a.slice(start, start + 2), 16);
    const vb = parseInt(b.slice(start, start + 2), 16);
    return Math.round(va + (vb - va) * amount)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channelAt(1)}${channelAt(3)}${channelAt(5)}`;
}

function channel(hex: string, start: number, end: number): number {
  return parseInt(hex.slice(start, end), 16) / 255;
}

function linearize(value: number): number {
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export const DEFAULT_CATEGORY_COLOR = '#96CDFB';

export const DEFAULT_THEME: ThemeState = {
  background: '#121212',
  foreground: '#E6E6E6',
  accent: '#CCE6FF',
  surface: '#1E1E1E',
  lightForeground: '#A3A3A3',
  categoryText: '#003450',
};

export const LIGHT_THEME: ThemeState = {
  background: '#F4F5F7',
  foreground: '#1B2129',
  accent: '#1663A8',
  surface: '#FFFFFF',
  lightForeground: '#5C6670',
  categoryText: '#003450',
};
