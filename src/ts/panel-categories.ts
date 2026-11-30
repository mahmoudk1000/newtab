import { DEFAULT_CATEGORY_COLOR, isValidHexColor } from './colors.js';
import { ICONS, type IconName, parseSvgIcon } from './icons.js';
import type { Category, NameAlign, StartPageState } from './types.js';
import { trashDeleteButton } from './ui.js';

type CategoryActions = {
  persist: () => void;
  refresh: () => void;
  onCategoryDeleted: (id: string) => void;
  onCategoryAdded: (id: string) => void;
};

export function renderCategoryRows(
  list: HTMLElement,
  state: StartPageState,
  actions: CategoryActions,
): void {
  list.replaceChildren(
    ...state.categories.map((category) => buildCategoryRow(category, state, actions)),
  );
}

function buildCategoryRow(
  category: Category,
  state: StartPageState,
  actions: CategoryActions,
): HTMLElement {
  const row = document.createElement('div');
  row.className = 'manage-row';
  row.draggable = true;
  row.dataset.categoryId = category.id;

  const handle = document.createElement('span');
  handle.className = 'drag-handle';
  handle.setAttribute('aria-hidden', 'true');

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

  row.appendChild(handle);
  row.appendChild(left);

  const rowActions = document.createElement('div');
  rowActions.className = 'manage-row-actions';
  rowActions.appendChild(buildAlignPicker(category, actions));
  rowActions.appendChild(
    trashDeleteButton(
      `Delete ${category.name}`,
      () => {
        state.categories = state.categories.filter((c) => c.id !== category.id);
        actions.onCategoryDeleted(category.id);
        actions.persist();
        actions.refresh();
      },
      'Delete category',
    ),
  );
  row.appendChild(rowActions);

  return row;
}

const ALIGN_OPTIONS: { value: NameAlign; icon: IconName; label: string }[] = [
  { value: 'left', icon: 'alignLeft', label: 'Align name left' },
  { value: 'center', icon: 'alignCenter', label: 'Align name center' },
  { value: 'right', icon: 'alignRight', label: 'Align name right' },
];

function buildAlignPicker(category: Category, actions: CategoryActions): HTMLElement {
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
      actions.persist();
      actions.refresh();
    });
    picker.appendChild(button);
  }

  return picker;
}

export function wireCategoryForm(
  form: HTMLFormElement,
  nameInput: HTMLInputElement,
  colorPicker: HTMLInputElement,
  colorHex: HTMLInputElement,
  state: StartPageState,
  actions: CategoryActions,
): void {
  colorPicker.addEventListener('input', () => {
    colorHex.value = colorPicker.value.toUpperCase();
  });
  colorHex.addEventListener('input', () => {
    const value = colorHex.value.trim();
    if (isValidHexColor(value)) colorPicker.value = value;
  });

  form.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) return;

    const category: Category = {
      id: `cat-${Date.now()}`,
      name,
      color: resolveFormColor(colorPicker, colorHex),
      align: 'left',
      links: [],
    };
    state.categories.push(category);
    actions.onCategoryAdded(category.id);

    nameInput.value = '';
    resetFormColors(colorPicker, colorHex);
    actions.persist();
    actions.refresh();
  });
}

function resolveFormColor(picker: HTMLInputElement, hex: HTMLInputElement): string {
  const typed = hex.value.trim();
  if (isValidHexColor(typed)) return typed.toLowerCase();
  return isValidHexColor(picker.value) ? picker.value : DEFAULT_CATEGORY_COLOR;
}

export function resetFormColors(picker: HTMLInputElement, hex: HTMLInputElement): void {
  picker.value = DEFAULT_CATEGORY_COLOR;
  hex.value = DEFAULT_CATEGORY_COLOR.toUpperCase();
}
