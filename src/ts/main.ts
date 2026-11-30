import { startClock } from './clock.js';
import { isValidHexColor, readableTextOn } from './color.js';
import { ICONS, parseSvgIcon } from './icons.js';
import {
  type BookmarkLink,
  type Category,
  type CategoryColumns,
  type ContentWidth,
  DEFAULT_CATEGORY_COLOR,
  loadState,
  type NameAlign,
  resetState,
  type SearchEngine,
  type StartPageState,
  saveState,
  type ThemeState,
} from './state.js';
import { renderGrid } from './ui.js';
import { fetchWeatherForLocation } from './weather.js';

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing required element: #${id}`);
  return node as T;
}

const grid = el<HTMLElement>('categories-grid');

const quoteTextEl = el<HTMLElement>('quote-text');
const weatherTextEl = el<HTMLElement>('weather-text');
const weatherDisplayEl = el<HTMLElement>('weather-display');
const weatherSepEl = el<HTMLElement>('weather-sep');
const clockEl = el<HTMLElement>('live-clock');
const dateEl = el<HTMLElement>('live-date');

const searchSection = el<HTMLElement>('search-section');
const filterInput = el<HTMLInputElement>('quick-filter');

const customizeBtn = el<HTMLButtonElement>('customize-toggle');

const overlay = el<HTMLElement>('customize-overlay');
const closePanelBtn = el<HTMLButtonElement>('close-customize-btn');
const donePanelBtn = el<HTMLButtonElement>('done-customize-btn');
const resetDefaultsBtn = el<HTMLButtonElement>('reset-defaults-btn');
const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-btn[data-tab]'));
const tabPanels: Record<string, HTMLElement> = {
  settings: el('panel-settings'),
  categories: el('panel-categories'),
  links: el('panel-links'),
  appearance: el('panel-appearance'),
};

const optQuote = el<HTMLTextAreaElement>('opt-quote');
const optWeatherLocation = el<HTMLInputElement>('opt-weather-location');
const optClock24h = el<HTMLButtonElement>('opt-clock-24h');
const optShowSearch = el<HTMLButtonElement>('opt-show-search');
const optShowWeather = el<HTMLButtonElement>('opt-show-weather');
const optCustomizeVisible = el<HTMLButtonElement>('opt-customize-btn-visible');

const widthButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('#panel-appearance .segmented-btn[data-width]'),
);

const columnButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('#panel-appearance .segmented-btn[data-columns]'),
);

const engineButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('#panel-settings .segmented-btn'),
);

interface ThemeField {
  key: keyof ThemeState;
  picker: HTMLInputElement;
  hex: HTMLInputElement;
}

const themeFields: ThemeField[] = [
  { key: 'background', picker: el('theme-background'), hex: el('theme-background-hex') },
  { key: 'foreground', picker: el('theme-foreground'), hex: el('theme-foreground-hex') },
  { key: 'accent', picker: el('theme-accent'), hex: el('theme-accent-hex') },
  { key: 'surface', picker: el('theme-surface'), hex: el('theme-surface-hex') },
  {
    key: 'categoryText',
    picker: el('theme-category-text'),
    hex: el('theme-category-text-hex'),
  },
];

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

let state: StartPageState = loadState();
let filterQuery = '';
let selectedLinkCatId: string | null = state.categories[0]?.id ?? null;
let weatherTimer: number | null = null;
let weatherRequestId = 0;

function persist(): void {
  saveState(state);
}

function render(): void {
  quoteTextEl.textContent = state.quote;
  weatherTextEl.textContent = state.weather || '—';

  searchSection.classList.toggle('hidden', !state.showSearch);
  weatherDisplayEl.classList.toggle('hidden', !state.showWeather);
  weatherSepEl.classList.toggle('hidden', !state.showWeather);
  if (!state.showSearch && filterQuery) {
    filterQuery = '';
    filterInput.value = '';
  }

  renderGrid(grid, state, filterQuery);
}

function applyTheme(): void {
  const root = document.documentElement;
  const theme = state.theme;
  root.style.setProperty('--bg-user', theme.background);
  root.style.setProperty('--fg-user', theme.foreground);
  root.style.setProperty('--accent-user', theme.accent);
  root.style.setProperty('--surface-user', theme.surface);
  root.style.setProperty('--cat-text-user', theme.categoryText);
  root.style.setProperty('--on-primary', readableTextOn(theme.accent));
}

const WIDTH_RATIOS: Record<ContentWidth, string> = {
  small: '50%',
  medium: '66.666%',
  wide: '83.333%',
};

function applyWidth(): void {
  document.documentElement.style.setProperty('--content-width', WIDTH_RATIOS[state.contentWidth]);
  for (const button of widthButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.width === state.contentWidth));
  }
}

function applyColumns(): void {
  document.documentElement.style.setProperty('--category-columns', String(state.categoryColumns));
  for (const button of columnButtons) {
    const columns = Number(button.dataset.columns);
    button.setAttribute('aria-pressed', String(columns === state.categoryColumns));
  }
}

const SEARCH_URLS: Record<SearchEngine, string> = {
  duckduckgo: 'https://duckduckgo.com/?q=%s',
  google: 'https://www.google.com/search?q=%s',
};

const SEARCH_ENGINE_LABELS: Record<SearchEngine, string> = {
  duckduckgo: 'DuckDuckGo',
  google: 'Google',
};

function applySearchEngine(): void {
  for (const button of engineButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.engine === state.searchEngine));
  }
  filterInput.placeholder = `Search ${SEARCH_ENGINE_LABELS[state.searchEngine]}… (press / or ?)`;
}

/** Submit the search bar: query the selected engine in a new tab. */
function submitSearch(): void {
  const query = filterInput.value.trim();
  if (!query) return;
  const url = SEARCH_URLS[state.searchEngine].replace('%s', encodeURIComponent(query));
  window.open(url, '_blank');
}

function applyCustomizeButton(): void {
  customizeBtn.classList.toggle('hover-only', !state.customizeButtonVisible);
}

const updateClock = startClock(clockEl, dateEl, () => state.use24h);

function syncPanelFields(): void {
  optQuote.value = state.quote;
  optWeatherLocation.value = state.weatherLocation;
  optClock24h.setAttribute('aria-checked', String(state.use24h));
  optShowSearch.setAttribute('aria-checked', String(state.showSearch));
  optShowWeather.setAttribute('aria-checked', String(state.showWeather));
  optCustomizeVisible.setAttribute('aria-checked', String(state.customizeButtonVisible));
  syncThemeFields();
}

function syncThemeFields(): void {
  for (const field of themeFields) {
    field.picker.value = state.theme[field.key];
    field.hex.value = state.theme[field.key].toUpperCase();
  }
}

function setActiveTab(tab: string): void {
  for (const button of tabButtons) {
    button.setAttribute('aria-selected', String(button.dataset.tab === tab));
  }
  for (const [name, panel] of Object.entries(tabPanels)) {
    panel.classList.toggle('hidden', name !== tab);
  }
}

function renderCategoryRows(): void {
  manageCategoriesList.replaceChildren(...state.categories.map(buildCategoryRow));
}

function buildCategoryRow(category: Category): HTMLElement {
  const row = document.createElement('div');
  row.className = 'manage-row';

  const left = document.createElement('div');
  left.className = 'manage-row-left';

  const dot = document.createElement('span');
  dot.className = 'color-dot';
  dot.style.backgroundColor = category.color;

  const title = document.createElement('span');
  title.className = 'manage-title';
  title.textContent = category.name;

  left.appendChild(dot);
  left.appendChild(title);

  const deleteBtn = labeledDeleteButton(`Delete ${category.name}`, () => {
    state.categories = state.categories.filter((c) => c.id !== category.id);
    if (selectedLinkCatId === category.id) selectedLinkCatId = state.categories[0]?.id ?? null;
    persist();
    render();
    renderCategoryRows();
    renderLinksTab();
  });

  row.appendChild(left);
  row.appendChild(buildAlignPicker(category));
  row.appendChild(deleteBtn);
  return row;
}

const ALIGN_OPTIONS: { value: NameAlign; icon: keyof typeof ICONS; label: string }[] = [
  { value: 'left', icon: 'alignLeft', label: 'Align name left' },
  { value: 'center', icon: 'alignCenter', label: 'Align name center' },
  { value: 'right', icon: 'alignRight', label: 'Align name right' },
];

function buildAlignPicker(category: Category): HTMLElement {
  const picker = document.createElement('div');
  picker.className = 'align-picker';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', `Name alignment for ${category.name}`);

  for (const option of ALIGN_OPTIONS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'align-btn';
    button.setAttribute('aria-label', `${option.label} (${category.name})`);
    button.setAttribute('aria-pressed', String(category.align === option.value));
    button.appendChild(parseSvgIcon(ICONS[option.icon]));
    button.addEventListener('click', () => {
      if (category.align === option.value) return;
      category.align = option.value;
      persist();
      render();
      renderCategoryRows();
    });
    picker.appendChild(button);
  }

  return picker;
}

function renderLinksTab(): void {
  const current = state.categories.find((c) => c.id === selectedLinkCatId) ?? state.categories[0];
  if (current) selectedLinkCatId = current.id;

  linksCatSelect.replaceChildren(
    ...state.categories.map((c) => {
      const option = document.createElement('option');
      option.value = c.id;
      option.textContent = c.name;
      option.selected = c.id === selectedLinkCatId;
      return option;
    }),
  );

  const category = state.categories.find((c) => c.id === selectedLinkCatId);
  manageLinksList.replaceChildren(
    ...(category ? category.links.map((link) => buildLinkRow(category, link)) : []),
  );
}

function buildLinkRow(category: Category, link: BookmarkLink): HTMLElement {
  const row = document.createElement('div');
  row.className = 'manage-row';

  const left = document.createElement('div');
  left.className = 'manage-row-left';

  const title = document.createElement('span');
  title.className = 'manage-title';
  title.textContent = link.label;

  const meta = document.createElement('span');
  meta.className = 'manage-meta';
  meta.textContent = link.url;

  left.appendChild(title);
  left.appendChild(meta);

  const deleteBtn = iconButton(
    `Remove ${link.label}`,
    ICONS.trash,
    () => {
      category.links = category.links.filter((l) => l.id !== link.id);
      persist();
      render();
      renderLinksTab();
    },
    'btn-icon-danger',
  );

  row.appendChild(left);
  row.appendChild(deleteBtn);
  return row;
}

function openPanel(): void {
  syncPanelFields();
  renderCategoryRows();
  renderLinksTab();
  setActiveTab('settings');
  overlay.classList.remove('hidden');
  closePanelBtn.focus();
}

function closePanel(): void {
  overlay.classList.add('hidden');
  customizeBtn.focus();
}

function resetColorFields(): void {
  newCatColor.value = DEFAULT_CATEGORY_COLOR;
  newCatColorHex.value = DEFAULT_CATEGORY_COLOR.toUpperCase();
}

function resolvePanelColor(): string {
  const typed = newCatColorHex.value.trim();
  if (isValidHexColor(typed)) return typed.toLowerCase();
  return isValidHexColor(newCatColor.value) ? newCatColor.value : DEFAULT_CATEGORY_COLOR;
}

function iconButton(
  ariaLabel: string,
  icon: string,
  onClick: () => void,
  extraClass = '',
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', ariaLabel);
  button.className = `btn-icon ${extraClass}`.trim();
  button.appendChild(parseSvgIcon(icon));
  button.addEventListener('click', onClick);
  return button;
}

function labeledDeleteButton(ariaLabel: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', ariaLabel);
  button.className = 'btn btn-accent-danger btn--compact';
  button.appendChild(parseSvgIcon(ICONS.trash));

  const label = document.createElement('span');
  label.textContent = 'Delete';
  button.appendChild(label);

  button.addEventListener('click', onClick);
  return button;
}

customizeBtn.addEventListener('click', openPanel);
closePanelBtn.addEventListener('click', closePanel);
donePanelBtn.addEventListener('click', closePanel);
overlay.addEventListener('click', (event: MouseEvent) => {
  if (event.target === overlay) closePanel();
});

for (const button of tabButtons) {
  button.addEventListener('click', () => {
    const tab = button.dataset.tab;
    if (tab) setActiveTab(tab);
  });
}

optQuote.addEventListener('input', () => {
  state.quote = optQuote.value;
  persist();
  render();
});

function scheduleWeatherFetch(): void {
  if (weatherTimer !== null) window.clearTimeout(weatherTimer);
  weatherTimer = window.setTimeout(runWeatherFetch, 800);
}

async function runWeatherFetch(): Promise<void> {
  weatherTimer = null;
  const requestId = ++weatherRequestId;
  const label = await fetchWeatherForLocation(state.weatherLocation);
  if (requestId !== weatherRequestId) return;
  if (label) {
    state.weather = label;
    persist();
    render();
  }
}

optWeatherLocation.addEventListener('input', () => {
  state.weatherLocation = optWeatherLocation.value;
  persist();
  scheduleWeatherFetch();
});

for (const field of themeFields) {
  field.picker.addEventListener('input', () => {
    field.hex.value = field.picker.value.toUpperCase();
    state.theme[field.key] = field.picker.value;
    persist();
    applyTheme();
  });
  field.hex.addEventListener('input', () => {
    const value = field.hex.value.trim();
    if (isValidHexColor(value)) {
      field.picker.value = value;
      state.theme[field.key] = value.toLowerCase();
      persist();
      applyTheme();
    }
  });
}

optClock24h.addEventListener('click', () => {
  state.use24h = !state.use24h;
  optClock24h.setAttribute('aria-checked', String(state.use24h));
  persist();
  updateClock();
});

optShowSearch.addEventListener('click', () => {
  state.showSearch = !state.showSearch;
  optShowSearch.setAttribute('aria-checked', String(state.showSearch));
  persist();
  render();
});

optShowWeather.addEventListener('click', () => {
  state.showWeather = !state.showWeather;
  optShowWeather.setAttribute('aria-checked', String(state.showWeather));
  persist();
  render();
});

optCustomizeVisible.addEventListener('click', () => {
  state.customizeButtonVisible = !state.customizeButtonVisible;
  optCustomizeVisible.setAttribute('aria-checked', String(state.customizeButtonVisible));
  persist();
  applyCustomizeButton();
});

for (const button of widthButtons) {
  button.addEventListener('click', () => {
    const width = button.dataset.width;
    if (!width) return;
    state.contentWidth = width as ContentWidth;
    persist();
    applyWidth();
  });
}

for (const button of columnButtons) {
  button.addEventListener('click', () => {
    const raw = button.dataset.columns;
    const columns = Number(raw);
    if (!raw || columns < 3 || columns > 6) return;
    state.categoryColumns = columns as CategoryColumns;
    persist();
    applyColumns();
  });
}

for (const button of engineButtons) {
  button.addEventListener('click', () => {
    const engine = button.dataset.engine;
    if (!engine) return;
    state.searchEngine = engine as SearchEngine;
    persist();
    applySearchEngine();
  });
}

filterInput.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Enter') submitSearch();
});

newCatColor.addEventListener('input', () => {
  newCatColorHex.value = newCatColor.value.toUpperCase();
});
newCatColorHex.addEventListener('input', () => {
  const value = newCatColorHex.value.trim();
  if (isValidHexColor(value)) newCatColor.value = value;
});

addCategoryForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  const name = newCatName.value.trim();
  if (!name) return;

  const category: Category = {
    id: `cat-${Date.now()}`,
    name,
    color: resolvePanelColor(),
    align: 'left',
    links: [],
  };
  state.categories.push(category);
  selectedLinkCatId = category.id;

  newCatName.value = '';
  resetColorFields();
  persist();
  render();
  renderCategoryRows();
  renderLinksTab();
});

linksCatSelect.addEventListener('change', () => {
  selectedLinkCatId = linksCatSelect.value;
  renderLinksTab();
});

addLinkForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  const category = state.categories.find((c) => c.id === selectedLinkCatId);
  if (!category) return;

  const label = newLinkLabel.value.trim();
  let url = newLinkUrl.value.trim();
  if (!label || !url) return;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

  category.links.push({ id: `link-${Date.now()}`, label, url });
  newLinkLabel.value = '';
  newLinkUrl.value = '';
  persist();
  render();
  renderLinksTab();
});

resetDefaultsBtn.addEventListener('click', () => {
  state = resetState();
  selectedLinkCatId = state.categories[0]?.id ?? null;
  weatherRequestId++;
  persist();
  syncPanelFields();
  applyTheme();
  applyWidth();
  applyColumns();
  applySearchEngine();
  applyCustomizeButton();
  render();
  renderCategoryRows();
  renderLinksTab();
});

filterInput.addEventListener('input', () => {
  filterQuery = filterInput.value;
  render();
});

document.addEventListener('keydown', (event: KeyboardEvent) => {
  const panelOpen = !overlay.classList.contains('hidden');

  if (event.key === 'Escape' && panelOpen) {
    closePanel();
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

resetColorFields();
applyTheme();
applyWidth();
applyColumns();
applySearchEngine();
applyCustomizeButton();
render();
if (state.weatherLocation) runWeatherFetch();
