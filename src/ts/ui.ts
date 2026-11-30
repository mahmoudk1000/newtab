/**
 * DOM rendering for the bookmark categories grid (browse mode).
 * Pure with respect to app state: it only reads the state it is handed.
 */

import { readableTextOn } from './color.js';
import { ICONS, parseSvgIcon } from './icons.js';
import type { Category, StartPageState } from './state.js';

/**
 * Render every category card into the given grid, hiding cards that have
 * no links matching the active filter.
 */
export function renderGrid(grid: HTMLElement, state: StartPageState, filter: string): void {
  grid.innerHTML = '';
  const query = filter.trim().toLowerCase();

  for (const category of state.categories) {
    const links = query
      ? category.links.filter((link) => matchesFilter(link, category.name, query))
      : category.links;

    if (query && links.length === 0) continue;

    grid.appendChild(buildCard(category, links));
  }
}

function matchesFilter(
  link: { label: string; url: string },
  categoryName: string,
  query: string,
): boolean {
  return (
    link.label.toLowerCase().includes(query) ||
    link.url.toLowerCase().includes(query) ||
    categoryName.toLowerCase().includes(query)
  );
}

/** Build one category card: pastel badge header plus the link list. */
function buildCard(category: Category, links: Category['links']): HTMLElement {
  const card = document.createElement('article');
  card.className = 'category-card';

  const top = document.createElement('div');
  top.className = 'card-top';
  top.appendChild(buildHeader(category));
  top.appendChild(buildLinkList(links));
  card.appendChild(top);

  return card;
}

/** Card header: pastel badge with the category name. */
function buildHeader(category: Category): HTMLElement {
  const header = document.createElement('header');
  header.className = 'card-header';

  const badge = document.createElement('div');
  badge.className = 'cat-badge';
  badge.style.backgroundColor = category.color;

  const title = document.createElement('h2');
  title.className = 'cat-title';
  title.style.color = readableTextOn(category.color);
  title.textContent = category.name;

  badge.appendChild(title);
  header.appendChild(badge);

  return header;
}

/** The list of links as plain anchors, or an empty note. */
function buildLinkList(links: Category['links']): HTMLElement {
  const list = document.createElement('div');
  list.className = 'link-list';

  if (links.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-note';
    empty.textContent = 'No links yet.';
    list.appendChild(empty);
    return list;
  }

  for (const link of links) {
    list.appendChild(buildLinkAnchor(link));
  }

  return list;
}

/** A normal bookmark link, opening in a new tab. */
function buildLinkAnchor(link: { label: string; url: string }): HTMLElement {
  const anchor = document.createElement('a');
  anchor.href = link.url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.className = 'link-row';

  const label = document.createElement('span');
  label.textContent = link.label;
  anchor.appendChild(label);
  anchor.appendChild(parseSvgIcon(ICONS.arrowOutward));

  return anchor;
}
