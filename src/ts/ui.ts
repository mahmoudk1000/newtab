import { ICONS, parseSvgIcon } from './icons.js';
import type { BookmarkLink, Category, StartPageState } from './types.js';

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

export function setSwitch(button: HTMLButtonElement, checked: boolean): void {
  button.setAttribute('aria-checked', String(checked));
}

export function iconButton(
  ariaLabel: string,
  icon: string,
  onClick: () => void,
  extraClass = '',
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `btn-icon ${extraClass}`.trim();
  button.setAttribute('aria-label', ariaLabel);
  button.appendChild(parseSvgIcon(icon));
  button.addEventListener('click', onClick);
  return button;
}

export function labeledDeleteButton(ariaLabel: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-accent-danger btn--compact';
  button.setAttribute('aria-label', ariaLabel);
  button.appendChild(parseSvgIcon(ICONS.trash));

  const label = document.createElement('span');
  label.textContent = 'Delete';
  button.appendChild(label);

  button.addEventListener('click', onClick);
  return button;
}

function matchesFilter(link: BookmarkLink, categoryName: string, query: string): boolean {
  return (
    link.label.toLowerCase().includes(query) ||
    link.url.toLowerCase().includes(query) ||
    categoryName.toLowerCase().includes(query)
  );
}

function buildCard(category: Category, links: BookmarkLink[]): HTMLElement {
  const card = document.createElement('article');
  card.className = 'category-card';
  card.dataset.categoryId = category.id;
  card.draggable = true;

  const top = document.createElement('div');
  top.className = 'card-top';
  top.appendChild(buildHeader(category));
  top.appendChild(buildLinkList(links));
  card.appendChild(top);

  return card;
}

function buildHeader(category: Category): HTMLElement {
  const header = document.createElement('header');
  header.className = 'card-header';

  const badge = document.createElement('div');
  badge.className = `cat-badge cat-badge--${category.align}`;
  badge.style.backgroundColor = category.color;

  const title = document.createElement('h2');
  title.className = 'cat-title';
  title.textContent = category.name;

  badge.appendChild(title);
  header.appendChild(badge);

  return header;
}

function buildLinkList(links: BookmarkLink[]): HTMLElement {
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

function buildLinkAnchor(link: BookmarkLink): HTMLElement {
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
