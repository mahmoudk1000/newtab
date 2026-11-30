import { startClock } from './clock.js';
import { wireDragAndDrop } from './drag.js';
import {
  closePanel,
  openPanel,
  type PanelRefs,
  type SettingsRefs,
  syncSettingsFields,
  wirePanel,
} from './panel.js';
import { renderCategoryRows, resetFormColors, wireCategoryForm } from './panel-categories.js';
import { renderLinksTab, wireLinkForm } from './panel-links.js';
import { submitSearch, syncSearchEngine, wireEngineButtons } from './search.js';
import { loadState, resetState, saveState } from './state.js';
import {
  applyColumns,
  applyTheme,
  applyWidth,
  syncThemeFields,
  toggleDarkMode,
  wireColumnButtons,
  wireThemeFields,
  wireWidthButtons,
} from './theme.js';
import type { StartPageState, ThemeField } from './types.js';
import { renderAccentBar, renderGrid, setSwitch } from './ui.js';
import { fetchWeatherForLocation } from './weather.js';

function el<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element: #${id}`);
  return element as T;
}

const grid = el<HTMLElement>('categories-grid');
const heroAccentBar = el<HTMLElement>('hero-accent-bar');
const quoteTextEl = el<HTMLElement>('quote-text');
const weatherTextEl = el<HTMLElement>('weather-text');
const weatherDisplayEl = el<HTMLElement>('weather-display');
const weatherSepEl = el<HTMLElement>('weather-sep');
const searchSection = el<HTMLElement>('search-section');
const filterInput = el<HTMLInputElement>('quick-filter');
const clockEl = el<HTMLElement>('live-clock');
const dateEl = el<HTMLElement>('live-date');
const customizeBtn = el<HTMLButtonElement>('customize-toggle');

const overlay = el<HTMLElement>('customize-overlay');
const closePanelBtn = el<HTMLButtonElement>('close-customize-btn');
const donePanelBtn = el<HTMLButtonElement>('done-customize-btn');
const resetDefaultsBtn = el<HTMLButtonElement>('reset-defaults-btn');

const optQuote = el<HTMLTextAreaElement>('opt-quote');
const optWeatherLocation = el<HTMLInputElement>('opt-weather-location');
const optClock24h = el<HTMLButtonElement>('opt-clock-24h');
const optShowSearch = el<HTMLButtonElement>('opt-show-search');
const optShowWeather = el<HTMLButtonElement>('opt-show-weather');
const optCustomizeVisible = el<HTMLButtonElement>('opt-customize-btn-visible');
const optDarkMode = el<HTMLButtonElement>('opt-dark-mode');

const manageCategoriesList = el<HTMLElement>('manage-categories-list');
const addCategoryForm = el<HTMLFormElement>('add-category-form');
const newCatName = el<HTMLInputElement>('new-cat-name');
const newCatColor = el<HTMLInputElement>('new-cat-color');
const newCatColorHex = el<HTMLInputElement>('new-cat-color-hex');

const linksCatSelect = el<HTMLSelectElement>('links-cat-select');
const manageLinksList = el<HTMLElement>('manage-links-list');
const addLinkForm = el<HTMLFormElement>('add-link-form');
const newLinkLabel = el<HTMLInputElement>('new-link-label');
const newLinkUrl = el<HTMLInputElement>('new-link-url');

const themeFields: ThemeField[] = [
  {
    key: 'background',
    picker: el<HTMLInputElement>('theme-background'),
    hex: el<HTMLInputElement>('theme-background-hex'),
  },
  {
    key: 'surface',
    picker: el<HTMLInputElement>('theme-surface'),
    hex: el<HTMLInputElement>('theme-surface-hex'),
  },
  {
    key: 'foreground',
    picker: el<HTMLInputElement>('theme-foreground'),
    hex: el<HTMLInputElement>('theme-foreground-hex'),
  },
  {
    key: 'lightForeground',
    picker: el<HTMLInputElement>('theme-light-foreground'),
    hex: el<HTMLInputElement>('theme-light-foreground-hex'),
  },
  {
    key: 'accent',
    picker: el<HTMLInputElement>('theme-accent'),
    hex: el<HTMLInputElement>('theme-accent-hex'),
  },
  {
    key: 'categoryText',
    picker: el<HTMLInputElement>('theme-category-text'),
    hex: el<HTMLInputElement>('theme-category-text-hex'),
  },
];

const widthButtons = [
  ...document.querySelectorAll<HTMLButtonElement>('#panel-appearance .segmented-btn[data-width]'),
];
const columnButtons = [
  ...document.querySelectorAll<HTMLButtonElement>('#panel-appearance .segmented-btn[data-columns]'),
];
const engineButtons = [
  ...document.querySelectorAll<HTMLButtonElement>('#panel-settings .segmented-btn[data-engine]'),
];

const panelRefs: PanelRefs = {
  overlay,
  closeBtn: closePanelBtn,
  doneBtn: donePanelBtn,
  customizeBtn,
  tabButtons: [
    el<HTMLButtonElement>('tab-settings'),
    el<HTMLButtonElement>('tab-categories'),
    el<HTMLButtonElement>('tab-links'),
    el<HTMLButtonElement>('tab-appearance'),
  ],
  tabPanels: {
    settings: el<HTMLElement>('panel-settings'),
    categories: el<HTMLElement>('panel-categories'),
    links: el<HTMLElement>('panel-links'),
    appearance: el<HTMLElement>('panel-appearance'),
  },
};

const settingsRefs: SettingsRefs = {
  quote: optQuote,
  weatherLocation: optWeatherLocation,
  clock24h: optClock24h,
  showSearch: optShowSearch,
  showWeather: optShowWeather,
  customizeVisible: optCustomizeVisible,
  darkMode: optDarkMode,
  themeFields,
};

const state: StartPageState = loadState();
let filterQuery = '';
let selectedLinkCatId: string | null = state.categories[0]?.id ?? null;

function persist(): void {
  saveState(state);
}

function renderPage(): void {
  quoteTextEl.textContent = state.quote || 'Add a quote in Customize.';
  weatherTextEl.textContent = state.weather || '—';
  weatherDisplayEl.classList.toggle('hidden', !state.showWeather);
  weatherSepEl.classList.toggle('hidden', !state.showWeather);
  searchSection.classList.toggle('hidden', !state.showSearch);
  renderGrid(grid, state, filterQuery);
  renderAccentBar(heroAccentBar, state.categories);
}

function renderPanelLists(): void {
  if (!state.categories.some((category) => category.id === selectedLinkCatId)) {
    selectedLinkCatId = state.categories[0]?.id ?? null;
  }
  renderCategoryRows(manageCategoriesList, state, categoryActions);
  renderLinksTab(linksCatSelect, manageLinksList, state, selectedLinkCatId, linkActions);
}

function refreshAll(): void {
  renderPage();
  renderPanelLists();
}

const categoryActions = {
  persist,
  refresh: refreshAll,
  onCategoryDeleted: (id: string) => {
    if (selectedLinkCatId === id) selectedLinkCatId = state.categories[0]?.id ?? null;
  },
  onCategoryAdded: (id: string) => {
    selectedLinkCatId = id;
  },
};

const linkActions = {
  persist,
  refresh: refreshAll,
  onSelect: (id: string) => {
    selectedLinkCatId = id;
    renderLinksTab(linksCatSelect, manageLinksList, state, selectedLinkCatId, linkActions);
  },
};

let weatherTimer: number | null = null;
let weatherRequestId = 0;

function scheduleWeatherFetch(): void {
  if (weatherTimer !== null) window.clearTimeout(weatherTimer);
  weatherTimer = window.setTimeout(runWeatherFetch, 800);
}

async function runWeatherFetch(): Promise<void> {
  weatherTimer = null;
  const requestId = ++weatherRequestId;
  const label = await fetchWeatherForLocation(state.weatherLocation);
  if (requestId !== weatherRequestId) return;
  if (!label) return;
  state.weather = label;
  persist();
  renderPage();
}

function syncCustomizeButton(): void {
  customizeBtn.classList.toggle('hover-only', !state.customizeButtonVisible);
}

function syncAppearance(): void {
  applyTheme(state.theme);
  applyWidth(state.contentWidth, widthButtons);
  applyColumns(state.categoryColumns, columnButtons);
  syncSearchEngine(state.searchEngine, engineButtons, filterInput);
  syncCustomizeButton();
}

const updateClock = startClock(clockEl, dateEl, () => state.use24h);

wirePanel(panelRefs);
customizeBtn.addEventListener('click', () => {
  openPanel(panelRefs, () => {
    syncSettingsFields(settingsRefs, state);
    renderPanelLists();
  });
});

optQuote.addEventListener('input', () => {
  state.quote = optQuote.value;
  persist();
  renderPage();
});

optWeatherLocation.addEventListener('input', () => {
  state.weatherLocation = optWeatherLocation.value;
  persist();
  scheduleWeatherFetch();
});

optClock24h.addEventListener('click', () => {
  state.use24h = !state.use24h;
  setSwitch(optClock24h, state.use24h);
  persist();
  updateClock();
});

optShowSearch.addEventListener('click', () => {
  state.showSearch = !state.showSearch;
  setSwitch(optShowSearch, state.showSearch);
  persist();
  renderPage();
});

optShowWeather.addEventListener('click', () => {
  state.showWeather = !state.showWeather;
  setSwitch(optShowWeather, state.showWeather);
  persist();
  renderPage();
});

optCustomizeVisible.addEventListener('click', () => {
  state.customizeButtonVisible = !state.customizeButtonVisible;
  setSwitch(optCustomizeVisible, state.customizeButtonVisible);
  syncCustomizeButton();
  persist();
});

optDarkMode.addEventListener('click', () => {
  toggleDarkMode(state);
  persist();
  setSwitch(optDarkMode, state.darkMode);
  syncThemeFields(state.theme, themeFields);
  applyTheme(state.theme);
});

wireThemeFields(themeFields, state, persist);
wireWidthButtons(widthButtons, state, persist);
wireColumnButtons(columnButtons, state, persist);
wireEngineButtons(engineButtons, state, persist, filterInput);

filterInput.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Enter') submitSearch(state.searchEngine, filterInput);
});

filterInput.addEventListener('input', () => {
  filterQuery = filterInput.value;
  renderPage();
});

wireCategoryForm(addCategoryForm, newCatName, newCatColor, newCatColorHex, state, categoryActions);
wireLinkForm(linksCatSelect, addLinkForm, newLinkLabel, newLinkUrl, state, linkActions);
wireDragAndDrop(manageCategoriesList, state, { persist, onReordered: renderPage });

resetDefaultsBtn.addEventListener('click', () => {
  Object.assign(state, resetState());
  selectedLinkCatId = state.categories[0]?.id ?? null;
  weatherRequestId++;
  persist();
  syncSettingsFields(settingsRefs, state);
  syncAppearance();
  refreshAll();
});

document.addEventListener('keydown', (event: KeyboardEvent) => {
  const panelOpen = !overlay.classList.contains('hidden');

  if (event.key === 'Escape' && panelOpen) {
    closePanel(panelRefs);
    return;
  }

  const activeTag = document.activeElement?.tagName ?? '';
  const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
  if (
    (event.key === '/' || event.code === 'Slash') &&
    state.showSearch &&
    !isTyping &&
    !panelOpen
  ) {
    event.preventDefault();
    filterInput.focus();
  }
});

resetFormColors(newCatColor, newCatColorHex);
syncAppearance();
renderPage();
if (state.weatherLocation) runWeatherFetch();
