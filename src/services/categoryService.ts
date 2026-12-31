import { UNCATEGORIZED_ID } from '../data/defaults';
import type { Bookmark, Category } from '../types';

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => {
    if (a.isSystem && !b.isSystem) return 1;
    if (!a.isSystem && b.isSystem) return -1;
    return a.sortOrder - b.sortOrder || a.createdAt - b.createdAt;
  });
}

export function reorderCategories(
  categories: Category[],
  draggedId: string,
  targetId: string
): Category[] {
  if (draggedId === targetId) return categories;
  const userCats = sortCategories(categories.filter((c) => !c.isSystem));
  const systemCats = categories.filter((c) => c.isSystem);

  const fromIdx = userCats.findIndex((c) => c.id === draggedId);
  const toIdx = userCats.findIndex((c) => c.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return categories;

  const [moved] = userCats.splice(fromIdx, 1);
  userCats.splice(toIdx, 0, moved);

  const normalized = userCats.map((cat, idx) => ({ ...cat, sortOrder: idx }));
  return [...normalized, ...systemCats];
}

export type DeleteCategoryStrategy =
  | { action: 'move'; targetCategoryId: string }
  | { action: 'uncategorized' }
  | { action: 'delete-bookmarks' };

export function deleteCategorySafely(
  categories: Category[],
  bookmarks: Bookmark[],
  categoryId: string,
  strategy: DeleteCategoryStrategy
): { categories: Category[]; bookmarks: Bookmark[] } {
  const remainingCategories = categories.filter(
    (c) => c.id !== categoryId || c.isSystem
  );

  let updatedBookmarks: Bookmark[];
  if (strategy.action === 'delete-bookmarks') {
    updatedBookmarks = bookmarks.filter((b) => b.categoryId !== categoryId);
  } else if (strategy.action === 'move') {
    const fallback = remainingCategories.some((c) => c.id === strategy.targetCategoryId)
      ? strategy.targetCategoryId
      : UNCATEGORIZED_ID;
    updatedBookmarks = bookmarks.map((b) =>
      b.categoryId === categoryId
        ? { ...b, categoryId: fallback, updatedAt: Date.now() }
        : b
    );
  } else {
    updatedBookmarks = bookmarks.map((b) =>
      b.categoryId === categoryId
        ? { ...b, categoryId: UNCATEGORIZED_ID, updatedAt: Date.now() }
        : b
    );
  }

  return {
    categories: remainingCategories,
    bookmarks: updatedBookmarks,
  };
}
