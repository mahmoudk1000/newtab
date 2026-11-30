import { isValidHexColor, LIGHT_THEME, readableTextOn } from './colors.js';
import type {
  CategoryColumns,
  ContentWidth,
  StartPageState,
  ThemeField,
  ThemeState,
} from './types.js';

/** Viewport ratio for each content width option. */
export const WIDTH_RATIOS: Record<ContentWidth, string> = {
  small: '50%',
  medium: '66.666%',
  wide: '83.333%',
};

/** Push the theme colors onto CSS custom properties. */
export function applyTheme(theme: ThemeState): void {
  const root = document.documentElement;
  root.style.setProperty('--bg-user', theme.background);
  root.style.setProperty('--fg-user', theme.foreground);
  root.style.setProperty('--accent-user', theme.accent);
  root.style.setProperty('--surface-user', theme.surface);
  root.style.setProperty('--fg-variant-user', theme.lightForeground);
  root.style.setProperty('--cat-text-user', theme.categoryText);
  root.style.setProperty('--on-primary', readableTextOn(theme.accent));
}

export function applyWidth(width: ContentWidth, buttons: HTMLButtonElement[]): void {
  document.documentElement.style.setProperty('--content-width', WIDTH_RATIOS[width]);
  markPressed(buttons, (button) => button.dataset.width === width);
}

export function applyColumns(columns: CategoryColumns, buttons: HTMLButtonElement[]): void {
  document.documentElement.style.setProperty('--category-columns', String(columns));
  markPressed(buttons, (button) => Number(button.dataset.columns) === columns);
}

/** Mirror the theme colors into the picker and hex inputs. */
export function syncThemeFields(theme: ThemeState, fields: ThemeField[]): void {
  for (const field of fields) {
    field.picker.value = theme[field.key];
    field.hex.value = theme[field.key].toUpperCase();
  }
}

/** Wire the color picker and hex inputs to the state, live-updating the page. */
export function wireThemeFields(
  fields: ThemeField[],
  state: StartPageState,
  persist: () => void,
): void {
  for (const field of fields) {
    field.picker.addEventListener('input', () => {
      field.hex.value = field.picker.value.toUpperCase();
      state.theme[field.key] = field.picker.value;
      persist();
      applyTheme(state.theme);
    });
    field.hex.addEventListener('input', () => {
      const value = field.hex.value.trim();
      if (!isValidHexColor(value)) return;
      field.picker.value = value;
      state.theme[field.key] = value.toLowerCase();
      persist();
      applyTheme(state.theme);
    });
  }
}

/**
 * Flip dark mode. When switching to light, the current colors are stashed in
 * `customTheme` so they can be restored when dark mode is switched back on.
 */
export function toggleDarkMode(state: StartPageState): void {
  if (state.darkMode) {
    state.customTheme = state.theme;
    state.theme = { ...LIGHT_THEME };
    state.darkMode = false;
  } else {
    state.theme = state.customTheme ?? state.theme;
    state.customTheme = null;
    state.darkMode = true;
  }
}

export function wireWidthButtons(
  buttons: HTMLButtonElement[],
  state: StartPageState,
  persist: () => void,
): void {
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const width = button.dataset.width;
      if (!width) return;
      state.contentWidth = width as ContentWidth;
      persist();
      applyWidth(state.contentWidth, buttons);
    });
  }
}

export function wireColumnButtons(
  buttons: HTMLButtonElement[],
  state: StartPageState,
  persist: () => void,
): void {
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const columns = Number(button.dataset.columns);
      if (columns < 3 || columns > 6) return;
      state.categoryColumns = columns as CategoryColumns;
      persist();
      applyColumns(state.categoryColumns, buttons);
    });
  }
}

function markPressed(
  buttons: HTMLButtonElement[],
  isPressed: (button: HTMLButtonElement) => boolean,
): void {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(isPressed(button)));
  }
}
