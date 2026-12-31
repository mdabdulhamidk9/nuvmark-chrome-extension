import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UNCATEGORIZED_ID, createInitialData } from '../data/defaults';
import {
  findDuplicateBookmark,
  reorderBookmarksWithinOrAcrossCategories,
} from '../services/bookmarkService';
import {
  deleteCategorySafely,
  reorderCategories,
  sortCategories,
  type DeleteCategoryStrategy,
} from '../services/categoryService';
import { getFaviconUrl } from '../services/faviconService';
import {
  buildExportPayload,
  loadData,
  parseImportPayload,
  saveData,
  subscribeToStorageChanges,
} from '../services/storageService';
import type {
  Bookmark,
  BookmarklyData,
  Category,
  CategoryIconId,
  Settings,
  ThemeMode,
  ToastItem,
} from '../types';
import {
  extractDomain,
  generateBookmarksHtml,
  generateId,
  normalizeUrl,
  sanitizeText,
  triggerFileDownload,
} from '../utils/url';

export interface BookmarkInput {
  url: string;
  title: string;
  description: string;
  categoryId: string;
  tags: string[];
  isFavorite: boolean;
  favicon?: string;
}

export function useBookmarklyStore() {
  const [data, setData] = useState<BookmarklyData>(() => createInitialData());
  const [isLoaded, setIsLoaded] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const dataRef = useRef(data);
  dataRef.current = data;

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load initial data from chrome.storage.local or localStorage
  useEffect(() => {
    let mounted = true;
    loadData().then((loaded) => {
      if (mounted) {
        setData(loaded);
        setIsLoaded(true);
      }
    });

    const unsubscribe = subscribeToStorageChanges((next) => {
      if (mounted) {
        setData(next);
      }
    });

    const handleLocalSync = () => {
      loadData().then((loaded) => {
        if (mounted) setData(loaded);
      });
    };
    window.addEventListener('bookmarkly-local-sync', handleLocalSync);

    return () => {
      mounted = false;
      unsubscribe();
      window.removeEventListener('bookmarkly-local-sync', handleLocalSync);
    };
  }, []);

  // Sync Tailwind dark mode class with settings.theme
  useEffect(() => {
    const applyTheme = (mode: ThemeMode) => {
      const root = document.documentElement;
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark = mode === 'dark' || (mode === 'system' && prefersDark);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme(data.settings.theme);

    if (data.settings.theme === 'system' && window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme('system');
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    }
  }, [data.settings.theme]);

  const commit = useCallback(
    async (updater: (prev: BookmarklyData) => BookmarklyData) => {
      const next = updater(dataRef.current);
      setData(next);
      try {
        await saveData(next);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Failed to save data.',
          'error'
        );
      }
    },
    [showToast]
  );

  const activeBookmarks = useMemo(
    () => data.bookmarks.filter((b) => !b.isArchived),
    [data.bookmarks]
  );

  const archivedBookmarks = useMemo(
    () => data.bookmarks.filter((b) => b.isArchived),
    [data.bookmarks]
  );

  const favoriteBookmarks = useMemo(
    () => activeBookmarks.filter((b) => b.isFavorite),
    [activeBookmarks]
  );

  const sortedCategories = useMemo(
    () => sortCategories(data.categories),
    [data.categories]
  );

  const checkDuplicate = useCallback(
    (url: string, excludeId?: string): Bookmark | undefined => {
      if (!dataRef.current.settings.enableDuplicateDetection) return undefined;
      return findDuplicateBookmark(dataRef.current.bookmarks, url, excludeId);
    },
    []
  );

  const addBookmark = useCallback(
    async (input: BookmarkInput): Promise<Bookmark | null> => {
      const normalized = normalizeUrl(input.url);
      if (!normalized) {
        showToast('Please enter a valid website URL.', 'error');
        return null;
      }

      const domain = extractDomain(normalized);
      const now = Date.now();
      const targetCatId = dataRef.current.categories.some((c) => c.id === input.categoryId)
        ? input.categoryId
        : UNCATEGORIZED_ID;

      const maxOrder = dataRef.current.bookmarks
        .filter((b) => b.categoryId === targetCatId && !b.isArchived)
        .reduce((max, b) => Math.max(max, b.sortOrder), -1);

      const newBookmark: Bookmark = {
        id: generateId('bm'),
        title: sanitizeText(input.title || domain, 100) || domain,
        url: normalized,
        domain,
        description: sanitizeText(input.description || '', 240),
        favicon: input.favicon?.trim() || getFaviconUrl(normalized, 64),
        categoryId: targetCatId,
        tags: Array.from(
          new Set(input.tags.map((t) => sanitizeText(t, 28)).filter(Boolean))
        ).slice(0, 8),
        isFavorite: Boolean(input.isFavorite),
        isArchived: false,
        visitCount: 0,
        createdAt: now,
        updatedAt: now,
        lastVisitedAt: null,
        sortOrder: maxOrder + 1,
      };

      await commit((prev) => ({
        ...prev,
        bookmarks: [...prev.bookmarks, newBookmark],
      }));
      showToast(`Saved "${newBookmark.title}"`);
      return newBookmark;
    },
    [commit, showToast]
  );

  const updateBookmark = useCallback(
    async (id: string, input: BookmarkInput): Promise<boolean> => {
      const normalized = normalizeUrl(input.url);
      if (!normalized) {
        showToast('Please enter a valid website URL.', 'error');
        return false;
      }
      const domain = extractDomain(normalized);
      const targetCatId = dataRef.current.categories.some((c) => c.id === input.categoryId)
        ? input.categoryId
        : UNCATEGORIZED_ID;

      await commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.map((bm) =>
          bm.id === id
            ? {
                ...bm,
                title: sanitizeText(input.title || domain, 100) || domain,
                url: normalized,
                domain,
                description: sanitizeText(input.description || '', 240),
                favicon: input.favicon?.trim() || bm.favicon || getFaviconUrl(normalized, 64),
                categoryId: targetCatId,
                tags: Array.from(
                  new Set(input.tags.map((t) => sanitizeText(t, 28)).filter(Boolean))
                ).slice(0, 8),
                isFavorite: Boolean(input.isFavorite),
                updatedAt: Date.now(),
              }
            : bm
        ),
      }));
      showToast('Bookmark updated');
      return true;
    },
    [commit, showToast]
  );

  const deleteBookmark = useCallback(
    async (id: string) => {
      const target = dataRef.current.bookmarks.find((b) => b.id === id);
      await commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.filter((b) => b.id !== id),
      }));
      showToast(target ? `Deleted "${target.title}"` : 'Bookmark deleted', 'info');
    },
    [commit, showToast]
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      const target = dataRef.current.bookmarks.find((b) => b.id === id);
      if (!target) return;
      const nextFav = !target.isFavorite;
      await commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.map((b) =>
          b.id === id ? { ...b, isFavorite: nextFav, updatedAt: Date.now() } : b
        ),
      }));
      showToast(
        nextFav ? `Added "${target.title}" to Favorites` : `Removed from Favorites`,
        'info'
      );
    },
    [commit, showToast]
  );

  const archiveBookmark = useCallback(
    async (id: string) => {
      const target = dataRef.current.bookmarks.find((b) => b.id === id);
      await commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.map((b) =>
          b.id === id ? { ...b, isArchived: true, updatedAt: Date.now() } : b
        ),
      }));
      showToast(target ? `Archived "${target.title}"` : 'Bookmark archived', 'info');
    },
    [commit, showToast]
  );

  const restoreBookmark = useCallback(
    async (id: string) => {
      const target = dataRef.current.bookmarks.find((b) => b.id === id);
      await commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.map((b) =>
          b.id === id ? { ...b, isArchived: false, updatedAt: Date.now() } : b
        ),
      }));
      showToast(target ? `Restored "${target.title}"` : 'Bookmark restored');
    },
    [commit, showToast]
  );

  const moveBookmarkToCategory = useCallback(
    async (bookmarkId: string, categoryId: string) => {
      const cat = dataRef.current.categories.find((c) => c.id === categoryId);
      if (!cat) return;
      await commit((prev) => {
        const maxOrder = prev.bookmarks
          .filter((b) => b.categoryId === categoryId && !b.isArchived)
          .reduce((max, b) => Math.max(max, b.sortOrder), -1);
        return {
          ...prev,
          bookmarks: prev.bookmarks.map((b) =>
            b.id === bookmarkId
              ? {
                  ...b,
                  categoryId,
                  sortOrder: maxOrder + 1,
                  updatedAt: Date.now(),
                }
              : b
          ),
        };
      });
      showToast(`Moved to ${cat.name}`, 'info');
    },
    [commit, showToast]
  );

  const recordBookmarkVisit = useCallback(
    async (id: string) => {
      const now = Date.now();
      await commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.map((b) =>
          b.id === id
            ? { ...b, visitCount: b.visitCount + 1, lastVisitedAt: now }
            : b
        ),
      }));
    },
    [commit]
  );

  const reorderBookmark = useCallback(
    async (draggedId: string, targetCategoryId: string, targetBookmarkId?: string) => {
      await commit((prev) => ({
        ...prev,
        bookmarks: reorderBookmarksWithinOrAcrossCategories(
          prev.bookmarks,
          draggedId,
          targetCategoryId,
          targetBookmarkId
        ),
      }));
    },
    [commit]
  );

  const addCategory = useCallback(
    async (name: string, icon: CategoryIconId, color: string): Promise<Category | null> => {
      const cleanName = sanitizeText(name, 48);
      if (!cleanName) {
        showToast('Category name cannot be empty.', 'error');
        return null;
      }
      const userCats = dataRef.current.categories.filter((c) => !c.isSystem);
      const maxOrder = userCats.reduce((max, c) => Math.max(max, c.sortOrder), -1);
      const newCategory: Category = {
        id: generateId('cat'),
        name: cleanName,
        icon,
        color,
        sortOrder: maxOrder + 1,
        createdAt: Date.now(),
      };
      await commit((prev) => ({
        ...prev,
        categories: [...prev.categories, newCategory],
      }));
      showToast(`Created category "${newCategory.name}"`);
      return newCategory;
    },
    [commit, showToast]
  );

  const updateCategory = useCallback(
    async (id: string, name: string, icon: CategoryIconId, color: string) => {
      const cleanName = sanitizeText(name, 48);
      if (!cleanName) {
        showToast('Category name cannot be empty.', 'error');
        return;
      }
      await commit((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === id ? { ...c, name: cleanName, icon, color } : c
        ),
      }));
      showToast(`Updated "${cleanName}"`);
    },
    [commit, showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId: string, strategy: DeleteCategoryStrategy) => {
      const target = dataRef.current.categories.find((c) => c.id === categoryId);
      await commit((prev) => {
        const result = deleteCategorySafely(
          prev.categories,
          prev.bookmarks,
          categoryId,
          strategy
        );
        const defaultCategoryId =
          prev.settings.defaultCategoryId === categoryId
            ? result.categories.find((c) => !c.isSystem)?.id ?? UNCATEGORIZED_ID
            : prev.settings.defaultCategoryId;
        return {
          ...prev,
          categories: result.categories,
          bookmarks: result.bookmarks,
          settings: { ...prev.settings, defaultCategoryId },
        };
      });
      showToast(target ? `Deleted category "${target.name}"` : 'Category deleted', 'info');
    },
    [commit, showToast]
  );

  const reorderCategory = useCallback(
    async (draggedId: string, targetId: string) => {
      await commit((prev) => ({
        ...prev,
        categories: reorderCategories(prev.categories, draggedId, targetId),
      }));
    },
    [commit]
  );

  const updateSettings = useCallback(
    async (partial: Partial<Settings>) => {
      await commit((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    [commit]
  );

  const exportJson = useCallback(() => {
    const payload = buildExportPayload(dataRef.current);
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      `nuvmark-backup-${dateStamp}.json`,
      'application/json'
    );
    showToast('Exported bookmarks as JSON');
  }, [showToast]);

  const exportHtml = useCallback(() => {
    const html = generateBookmarksHtml(dataRef.current.bookmarks, sortedCategories);
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      html,
      `nuvmark-bookmarks-${dateStamp}.html`,
      'text/html;charset=utf-8'
    );
    showToast('Exported bookmarks as HTML');
  }, [showToast, sortedCategories]);

  const importJson = useCallback(
    async (jsonText: string) => {
      try {
        const imported = parseImportPayload(jsonText);
        const current = dataRef.current;
        await commit(() => ({
          ...imported,
          backupSnapshot: {
            timestamp: Date.now(),
            bookmarks: current.bookmarks,
            categories: current.categories,
            settings: current.settings,
          },
        }));
        showToast(
          `Imported ${imported.bookmarks.length} bookmarks in ${imported.categories.length} categories`
        );
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Failed to import JSON backup.',
          'error'
        );
        return false;
      }
    },
    [commit, showToast]
  );

  const createSnapshotBackup = useCallback(async () => {
    await commit((prev) => ({
      ...prev,
      backupSnapshot: {
        timestamp: Date.now(),
        bookmarks: prev.bookmarks,
        categories: prev.categories,
        settings: prev.settings,
      },
    }));
    showToast('Local snapshot backup saved');
  }, [commit, showToast]);

  const restoreSnapshotBackup = useCallback(async () => {
    const snap = dataRef.current.backupSnapshot;
    if (!snap) {
      showToast('No local backup snapshot found.', 'info');
      return;
    }
    await commit((prev) => ({
      ...prev,
      bookmarks: snap.bookmarks,
      categories: snap.categories,
      settings: snap.settings,
    }));
    showToast('Restored from local backup snapshot');
  }, [commit, showToast]);

  const clearAllData = useCallback(async () => {
    await commit((prev) => ({
      version: prev.version,
      bookmarks: [],
      categories: [
        {
          id: UNCATEGORIZED_ID,
          name: 'Uncategorized',
          icon: 'folder',
          color: '#64748B',
          sortOrder: 999,
          createdAt: Date.now(),
          isSystem: true,
        },
      ],
      settings: {
        ...prev.settings,
        defaultCategoryId: UNCATEGORIZED_ID,
      },
      lastUpdated: Date.now(),
      backupSnapshot: {
        timestamp: Date.now(),
        bookmarks: prev.bookmarks,
        categories: prev.categories,
        settings: prev.settings,
      },
    }));
    showToast('All data cleared (local snapshot saved)', 'info');
  }, [commit, showToast]);

  const resetToDefaults = useCallback(async () => {
    const fresh = createInitialData();
    await commit((prev) => ({
      ...fresh,
      backupSnapshot: {
        timestamp: Date.now(),
        bookmarks: prev.bookmarks,
        categories: prev.categories,
        settings: prev.settings,
      },
    }));
    showToast('Restored default Nuvmark collection');
  }, [commit, showToast]);

  return {
    data,
    isLoaded,
    toasts,
    dismissToast,
    showToast,
    activeBookmarks,
    archivedBookmarks,
    favoriteBookmarks,
    sortedCategories,
    checkDuplicate,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    toggleFavorite,
    archiveBookmark,
    restoreBookmark,
    moveBookmarkToCategory,
    recordBookmarkVisit,
    reorderBookmark,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategory,
    updateSettings,
    exportJson,
    exportHtml,
    importJson,
    createSnapshotBackup,
    restoreSnapshotBackup,
    clearAllData,
    resetToDefaults,
  };
}
