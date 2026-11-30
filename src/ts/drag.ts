import type { Category, StartPageState } from './types.js';

type DragActions = {
  persist: () => void;
  onReordered: () => void;
};

export function wireDragAndDrop(
  list: HTMLElement,
  state: StartPageState,
  actions: DragActions,
): void {
  let draggedRow: HTMLElement | null = null;

  list.addEventListener('dragstart', (event: DragEvent) => {
    const row = findRow(event.target);
    if (!row) return;
    draggedRow = row;
    row.classList.add('dragging');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', row.dataset.categoryId ?? '');
    }
  });

  list.addEventListener('dragover', (event: DragEvent) => {
    if (!draggedRow) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';

    const target = findRow(event.target);
    if (!target || target === draggedRow) return;

    const rect = target.getBoundingClientRect();
    const before = event.clientY - rect.top < rect.height / 2;
    list.insertBefore(draggedRow, before ? target : target.nextElementSibling);
  });

  list.addEventListener('drop', (event: DragEvent) => {
    event.preventDefault();
  });

  list.addEventListener('dragend', () => {
    if (!draggedRow) return;
    draggedRow.classList.remove('dragging');
    draggedRow = null;
    syncOrder();
  });

  function findRow(target: EventTarget | null): HTMLElement | null {
    return target instanceof Element ? target.closest<HTMLElement>('.manage-row') : null;
  }

  function syncOrder(): void {
    const ids = Array.from(list.querySelectorAll<HTMLElement>('.manage-row')).map(
      (row) => row.dataset.categoryId ?? '',
    );
    const byId = new Map(state.categories.map((category) => [category.id, category]));
    const reordered = ids
      .map((id) => byId.get(id))
      .filter((category): category is Category => category !== undefined);
    if (reordered.length !== state.categories.length) return;
    state.categories = reordered;
    actions.persist();
    actions.onReordered();
  }
}
