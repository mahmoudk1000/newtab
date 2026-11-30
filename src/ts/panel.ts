import { syncThemeFields } from './theme.js';
import type { StartPageState, ThemeField } from './types.js';
import { setSwitch } from './ui.js';

export type PanelRefs = {
  overlay: HTMLElement;
  closeBtn: HTMLButtonElement;
  doneBtn: HTMLButtonElement;
  customizeBtn: HTMLButtonElement;
  tabButtons: HTMLButtonElement[];
  tabPanels: Record<string, HTMLElement>;
};

export type SettingsRefs = {
  quote: HTMLTextAreaElement;
  weatherLocation: HTMLInputElement;
  clock24h: HTMLButtonElement;
  showSearch: HTMLButtonElement;
  showWeather: HTMLButtonElement;
  customizeVisible: HTMLButtonElement;
  darkMode: HTMLButtonElement;
  themeFields: ThemeField[];
};

/** Open the customization overlay and return to the Settings tab. */
export function openPanel(refs: PanelRefs, prepare: () => void): void {
  prepare();
  setActiveTab(refs, 'settings');
  refs.overlay.classList.remove('hidden');
  refs.closeBtn.focus();
}

export function closePanel(refs: PanelRefs): void {
  refs.overlay.classList.add('hidden');
  refs.customizeBtn.focus();
}

export function setActiveTab(refs: PanelRefs, tab: string): void {
  for (const button of refs.tabButtons) {
    button.setAttribute('aria-selected', String(button.dataset.tab === tab));
  }
  for (const [name, panel] of Object.entries(refs.tabPanels)) {
    panel.classList.toggle('hidden', name !== tab);
  }
}

/** Wire the close / done / backdrop and tab buttons. */
export function wirePanel(refs: PanelRefs): void {
  refs.closeBtn.addEventListener('click', () => closePanel(refs));
  refs.doneBtn.addEventListener('click', () => closePanel(refs));
  refs.overlay.addEventListener('click', (event: MouseEvent) => {
    if (event.target === refs.overlay) closePanel(refs);
  });
  for (const button of refs.tabButtons) {
    button.addEventListener('click', () => {
      if (button.dataset.tab) setActiveTab(refs, button.dataset.tab);
    });
  }
}

/** Mirror the Settings tab controls to the current state. */
export function syncSettingsFields(refs: SettingsRefs, state: StartPageState): void {
  refs.quote.value = state.quote;
  refs.weatherLocation.value = state.weatherLocation;
  setSwitch(refs.clock24h, state.use24h);
  setSwitch(refs.showSearch, state.showSearch);
  setSwitch(refs.showWeather, state.showWeather);
  setSwitch(refs.customizeVisible, state.customizeButtonVisible);
  setSwitch(refs.darkMode, state.darkMode);
  syncThemeFields(state.theme, refs.themeFields);
}
