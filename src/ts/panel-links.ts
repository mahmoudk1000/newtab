import { ICONS } from './icons.js';
import type { BookmarkLink, Category, StartPageState } from './types.js';
import { iconButton } from './ui.js';

type LinkActions = {
  persist: () => void;
  refresh: () => void;
  onSelect: (id: string) => void;
};

/** Render the category select and the link list for the selected category. */
export function renderLinksTab(
  categorySelect: HTMLSelectElement,
  linkList: HTMLElement,
  state: StartPageState,
  selectedId: string | null,
  actions: LinkActions,
): void {
  const selected = selectedId ?? state.categories[0]?.id ?? null;

  categorySelect.replaceChildren(
    ...state.categories.map((category) => {
      const option = document.createElement('option');
      option.value = category.id;
      option.textContent = category.name;
      option.selected = category.id === selected;
      return option;
    }),
  );

  const category = state.categories.find((c) => c.id === selected);
  linkList.replaceChildren(
    ...(category ? category.links.map((link) => buildLinkRow(category, link, actions)) : []),
  );
}

function buildLinkRow(category: Category, link: BookmarkLink, actions: LinkActions): HTMLElement {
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
      actions.persist();
      actions.refresh();
    },
    'btn-icon-danger',
  );

  row.appendChild(left);
  row.appendChild(deleteBtn);

  return row;
}

/** Wire the category select and the "Add Link" form. */
export function wireLinkForm(
  categorySelect: HTMLSelectElement,
  form: HTMLFormElement,
  labelInput: HTMLInputElement,
  urlInput: HTMLInputElement,
  state: StartPageState,
  actions: LinkActions,
): void {
  categorySelect.addEventListener('change', () => {
    actions.onSelect(categorySelect.value);
  });

  form.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    const category = state.categories.find((c) => c.id === categorySelect.value);
    if (!category) return;

    const label = labelInput.value.trim();
    let url = urlInput.value.trim();
    if (!label || !url) return;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

    category.links.push({ id: `link-${Date.now()}`, label, url });
    labelInput.value = '';
    urlInput.value = '';
    actions.persist();
    actions.refresh();
  });
}
