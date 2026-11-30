import type { SearchEngine, StartPageState } from './types.js';

const SEARCH_URLS: Record<SearchEngine, string> = {
  duckduckgo: 'https://duckduckgo.com/?q=%s',
  google: 'https://www.google.com/search?q=%s',
};

const SEARCH_ENGINE_LABELS: Record<SearchEngine, string> = {
  duckduckgo: 'DuckDuckGo',
  google: 'Google',
};

/** Build the search URL for a query on the given engine. */
export function buildSearchUrl(engine: SearchEngine, query: string): string {
  return SEARCH_URLS[engine].replace('%s', encodeURIComponent(query));
}

/** Open the input's query in a new tab on the selected engine. */
export function submitSearch(engine: SearchEngine, input: HTMLInputElement): void {
  const query = input.value.trim();
  if (!query) return;
  window.open(buildSearchUrl(engine, query), '_blank');
}

/** Keep the engine buttons and the search placeholder in sync. */
export function syncSearchEngine(
  engine: SearchEngine,
  buttons: HTMLButtonElement[],
  input: HTMLInputElement,
): void {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.engine === engine));
  }
  input.placeholder = `Search ${SEARCH_ENGINE_LABELS[engine]}… (press / or ?)`;
}

export function wireEngineButtons(
  buttons: HTMLButtonElement[],
  state: StartPageState,
  persist: () => void,
  input: HTMLInputElement,
): void {
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (!button.dataset.engine) return;
      state.searchEngine = button.dataset.engine as SearchEngine;
      persist();
      syncSearchEngine(state.searchEngine, buttons, input);
    });
  }
}
