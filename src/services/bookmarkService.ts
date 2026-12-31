import type { Bookmark, Category, SortOption } from '../types';
import { getCanonicalUrlKey } from '../utils/url';

export function findDuplicateBookmark(
  bookmarks: Bookmark[],
  url: string,
  excludeId?: string
): Bookmark | undefined {
  const targetKey = getCanonicalUrlKey(url);
  return bookmarks.find(
    (bm) => bm.id !== excludeId && getCanonicalUrlKey(bm.url) === targetKey
  );
}

export function filterBookmarksBySearch(
  bookmarks: Bookmark[],
  query: string,
  categories: Category[]
): Bookmark[] {
  const q = query.trim().toLowerCase();
  if (!q) return bookmarks;

  const categoryNameMap = new Map<string, string>();
  categories.forEach((c) => categoryNameMap.set(c.id, c.name.toLowerCase()));

  return bookmarks.filter((bm) => {
    const catName = categoryNameMap.get(bm.categoryId) ?? '';
    return (
      bm.title.toLowerCase().includes(q) ||
      bm.url.toLowerCase().includes(q) ||
      bm.domain.toLowerCase().includes(q) ||
      bm.description.toLowerCase().includes(q) ||
      catName.includes(q) ||
      bm.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}

export function sortBookmarks(bookmarks: Bookmark[], sortBy: SortOption): Bookmark[] {
  const list = [...bookmarks];
  switch (sortBy) {
    case 'recent':
      return list.sort((a, b) => b.createdAt - a.createdAt);
    case 'updated':
      return list.sort((a, b) => b.updatedAt - a.updatedAt);
    case 'alpha-asc':
      return list.sort((a, b) => a.title.localeCompare(b.title));
    case 'alpha-desc':
      return list.sort((a, b) => b.title.localeCompare(a.title));
    case 'most-visited':
      return list.sort((a, b) => b.visitCount - a.visitCount);
    case 'recently-visited':
      return list.sort((a, b) => (b.lastVisitedAt ?? 0) - (a.lastVisitedAt ?? 0));
    case 'custom':
    default:
      return list.sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt - b.createdAt);
  }
}

export function reorderBookmarksWithinOrAcrossCategories(
  bookmarks: Bookmark[],
  draggedId: string,
  targetCategoryId: string,
  targetBookmarkId?: string
): Bookmark[] {
  const dragged = bookmarks.find((b) => b.id === draggedId);
  if (!dragged) return bookmarks;

  const updated = bookmarks.map((b) => ({ ...b }));
  const draggedItem = updated.find((b) => b.id === draggedId)!;
  const sourceCategoryId = draggedItem.categoryId;

  // Move to target category if changed
  draggedItem.categoryId = targetCategoryId;
  draggedItem.updatedAt = Date.now();

  // Sort items in target category excluding dragged item
  const targetItems = updated
    .filter((b) => b.categoryId === targetCategoryId && b.id !== draggedId && !b.isArchived)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  let insertIndex = targetItems.length;
  if (targetBookmarkId && targetBookmarkId !== draggedId) {
    const idx = targetItems.findIndex((b) => b.id === targetBookmarkId);
    if (idx >= 0) insertIndex = idx;
  }

  targetItems.splice(insertIndex, 0, draggedItem);
  targetItems.forEach((item, index) => {
    item.sortOrder = index;
  });

  // Normalize source category sort orders if moved across categories
  if (sourceCategoryId !== targetCategoryId) {
    const sourceItems = updated
      .filter((b) => b.categoryId === sourceCategoryId && !b.isArchived)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    sourceItems.forEach((item, index) => {
      item.sortOrder = index;
    });
  }

  return updated;
}
