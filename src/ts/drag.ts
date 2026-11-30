import type { Category, StartPageState } from './types.js';

export function wireDragAndDrop(
  grid: HTMLElement,
  state: StartPageState,
  persist: () => void,
): void {
  let draggedCard: HTMLElement | null = null;

  grid.addEventListener('dragstart', (event: DragEvent) => {
    const card = findCard(event.target);
    if (!card) return;
    draggedCard = card;
    card.classList.add('dragging');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', card.dataset.categoryId ?? '');
    }
  });

  grid.addEventListener('dragover', (event: DragEvent) => {
    if (!draggedCard) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';

    const target = findCard(event.target);
    if (!target || target === draggedCard) return;

    const rect = target.getBoundingClientRect();
    const before = event.clientX - rect.left < rect.width / 2;
    grid.insertBefore(draggedCard, before ? target : target.nextElementSibling);
  });

  grid.addEventListener('drop', (event: DragEvent) => {
    event.preventDefault();
  });

  grid.addEventListener('dragend', () => {
    if (!draggedCard) return;
    draggedCard.classList.remove('dragging');
    draggedCard = null;
    syncOrder();
  });

  function findCard(target: EventTarget | null): HTMLElement | null {
    return target instanceof Element ? target.closest<HTMLElement>('.category-card') : null;
  }

  /** Commit the DOM order back to state (skipped when the DOM is partial, e.g. under a filter). */
  function syncOrder(): void {
    const ids = Array.from(grid.querySelectorAll<HTMLElement>('.category-card')).map(
      (card) => card.dataset.categoryId ?? '',
    );
    const byId = new Map(state.categories.map((category) => [category.id, category]));
    const reordered = ids
      .map((id) => byId.get(id))
      .filter((category): category is Category => category !== undefined);
    if (reordered.length !== state.categories.length) return;
    state.categories = reordered;
    persist();
  }
}
