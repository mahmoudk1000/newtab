/**
 * Application controller: owns the state and all user events, delegates
 * grid rendering to the `ui` module and the clock to the `clock` module.
 * The Customize button opens a three-tab settings panel; every change in
 * it is persisted to localStorage immediately.
 */

import { startClock } from './clock.js';
import { isValidHexColor } from './color.js';
import { ICONS, parseSvgIcon } from './icons.js';
import {
  type BookmarkLink,
  type Category,
  DEFAULT_CATEGORY_COLOR,
  loadState,
  resetState,
  type StartPageState,
  saveState,
} from './state.js';
import { renderGrid } from './ui.js';

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing required element: #${id}`);
  return node as T;
}

// ---------------------------------------------------------------------------
// Page elements
// ---------------------------------------------------------------------------

const grid = el<HTMLElement>('categories-grid');

const quoteTextEl = el<HTMLElement>('quote-text');
const weatherTextEl = el<HTMLElement>('weather-text');
const clockEl = el<HTMLElement>('live-clock');
const dateEl = el<HTMLElement>('live-date');

const searchSection = el<HTMLElement>('search-section');
const filterInput = el<HTMLInputElement>('quick-filter');

const customizeBtn = el<HTMLButtonElement>('customize-toggle');

// ---------------------------------------------------------------------------
// Customize panel elements
// ---------------------------------------------------------------------------

const overlay = el<HTMLElement>('customize-overlay');
const closePanelBtn = el<HTMLButtonElement>('close-customize-btn');
const donePanelBtn = el<HTMLButtonElement>('done-customize-btn');
const resetDefaultsBtn = el<HTMLButtonElement>('reset-defaults-btn');
const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-btn[data-tab]'));
const tabPanels: Record<string, HTMLElement> = {
  general: el('panel-general'),
  categories: el('panel-categories'),
  links: el('panel-links'),
};

const optQuote = el<HTMLTextAreaElement>('opt-quote');
const optWeather = el<HTMLInputElement>('opt-weather');
const optClock24h = el<HTMLButtonElement>('opt-clock-24h');
const optShowSearch = el<HTMLButtonElement>('opt-show-search');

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

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let state: StartPageState = loadState();
let filterQuery = '';
let selectedLinkCatId: string | null = state.categories[0]?.id ?? null;

function persist(): void {
  saveState(state);
}

function render(): void {
  quoteTextEl.textContent = state.quote;
  weatherTextEl.textContent = state.weather;

  searchSection.classList.toggle('hidden', !state.showSearch);
  if (!state.showSearch && filterQuery) {
    filterQuery = '';
    filterInput.value = '';
  }

  renderGrid(grid, state, filterQuery);
}

const updateClock = startClock(clockEl, dateEl, () => state.use24h);

// ---------------------------------------------------------------------------
// Customize panel
// ---------------------------------------------------------------------------

function syncPanelFields(): void {
  optQuote.value = state.quote;
  optWeather.value = state.weather;
  optClock24h.setAttribute('aria-checked', String(state.use24h));
  optShowSearch.setAttribute('aria-checked', String(state.showSearch));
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

  const deleteBtn = iconButton(
    `Delete ${category.name}`,
    ICONS.trash,
    () => {
      state.categories = state.categories.filter((c) => c.id !== category.id);
      if (selectedLinkCatId === category.id) selectedLinkCatId = state.categories[0]?.id ?? null;
      persist();
      render();
      renderCategoryRows();
      renderLinksTab();
    },
    'btn-icon-danger',
  );

  row.appendChild(left);
  row.appendChild(deleteBtn);
  return row;
}

/** Rebuild the category selector and the link rows of the selected category. */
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
  setActiveTab('general');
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

/** Typed hex wins when valid, otherwise the picker value, otherwise the default. */
function resolvePanelColor(): string {
  const typed = newCatColorHex.value.trim();
  if (isValidHexColor(typed)) return typed.toLowerCase();
  return isValidHexColor(newCatColor.value) ? newCatColor.value : DEFAULT_CATEGORY_COLOR;
}

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------

/** Small square icon button with an accessible label. */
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

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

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

optWeather.addEventListener('input', () => {
  state.weather = optWeather.value;
  persist();
  render();
});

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
  persist();
  syncPanelFields();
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
  // "/" or Shift+/ (the Slash key with Shift held) focuses the filter.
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

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

resetColorFields();
render();
