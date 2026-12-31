import {
  DEFAULT_SETTINGS,
  STORAGE_KEY,
  STORAGE_VERSION,
  UNCATEGORIZED_ID,
  createInitialData,
} from '../data/defaults';
import type { Bookmark, BookmarklyData, Category, ExportPayload, Settings } from '../types';
import { extractDomain, generateId, normalizeUrl, sanitizeText } from '../utils/url';

const isChromeStorageAvailable = (): boolean => {
  return (
    typeof chrome !== 'undefined' &&
    Boolean(chrome.storage) &&
    Boolean(chrome.storage.local)
  );
};

function sanitizeCategory(raw: Partial<Category>, index: number): Category | null {
  if (!raw || typeof raw.name !== 'string' || !raw.name.trim()) return null;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId('cat');
  return {
    id,
    name: sanitizeText(raw.name, 48),
    icon: (raw.icon as Category['icon']) || 'folder',
    color: typeof raw.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.color)
      ? raw.color
      : '#087F68',
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : index,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    isSystem: Boolean(raw.isSystem || id === UNCATEGORIZED_ID),
  };
}

function sanitizeBookmark(
  raw: Partial<Bookmark>,
  index: number,
  validCategoryIds: Set<string>
): Bookmark | null {
  if (!raw || typeof raw.url !== 'string') return null;
  const normalizedUrl = normalizeUrl(raw.url);
  if (!normalizedUrl) return null;

  const domain = extractDomain(normalizedUrl);
  const categoryId =
    typeof raw.categoryId === 'string' && validCategoryIds.has(raw.categoryId)
      ? raw.categoryId
      : UNCATEGORIZED_ID;

  const tags = Array.isArray(raw.tags)
    ? Array.from(
        new Set(
          raw.tags
            .filter((t): t is string => typeof t === 'string')
            .map((t) => sanitizeText(t, 28))
            .filter(Boolean)
        )
      ).slice(0, 8)
    : [];

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId('bm'),
    title: sanitizeText(raw.title || domain, 100) || domain,
    url: normalizedUrl,
    domain,
    description: sanitizeText(raw.description || '', 240),
    favicon: typeof raw.favicon === 'string' ? raw.favicon.trim() : '',
    categoryId,
    tags,
    isFavorite: Boolean(raw.isFavorite),
    isArchived: Boolean(raw.isArchived),
    visitCount: typeof raw.visitCount === 'number' && raw.visitCount >= 0 ? raw.visitCount : 0,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
    lastVisitedAt: typeof raw.lastVisitedAt === 'number' ? raw.lastVisitedAt : null,
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : index,
  };
}

export function migrateAndValidate(raw: unknown): BookmarklyData {
  if (!raw || typeof raw !== 'object') {
    return createInitialData();
  }

  const candidate = raw as Partial<BookmarklyData>;
  const rawCategories = Array.isArray(candidate.categories) ? candidate.categories : [];
  const categories: Category[] = [];
  const seenCatIds = new Set<string>();

  rawCategories.forEach((item, idx) => {
    const clean = sanitizeCategory(item, idx);
    if (clean && !seenCatIds.has(clean.id)) {
      seenCatIds.add(clean.id);
      categories.push(clean);
    }
  });

  if (!seenCatIds.has(UNCATEGORIZED_ID)) {
    categories.push({
      id: UNCATEGORIZED_ID,
      name: 'Uncategorized',
      icon: 'folder',
      color: '#64748B',
      sortOrder: 999,
      createdAt: Date.now(),
      isSystem: true,
    });
    seenCatIds.add(UNCATEGORIZED_ID);
  }

  const rawBookmarks = Array.isArray(candidate.bookmarks) ? candidate.bookmarks : [];
  const bookmarks: Bookmark[] = [];
  const seenBmIds = new Set<string>();

  rawBookmarks.forEach((item, idx) => {
    const clean = sanitizeBookmark(item, idx, seenCatIds);
    if (clean && !seenBmIds.has(clean.id)) {
      seenBmIds.add(clean.id);
      bookmarks.push(clean);
    }
  });

  const mergedSettings: Settings = {
    ...DEFAULT_SETTINGS,
    ...(candidate.settings && typeof candidate.settings === 'object' ? candidate.settings : {}),
  };

  if (!seenCatIds.has(mergedSettings.defaultCategoryId)) {
    mergedSettings.defaultCategoryId =
      categories.find((c) => !c.isSystem)?.id ?? UNCATEGORIZED_ID;
  }

  return {
    version: STORAGE_VERSION,
    categories,
    bookmarks,
    settings: mergedSettings,
    lastUpdated: typeof candidate.lastUpdated === 'number' ? candidate.lastUpdated : Date.now(),
    backupSnapshot: candidate.backupSnapshot ?? null,
  };
}

export async function loadData(): Promise<BookmarklyData> {
  try {
    if (isChromeStorageAvailable()) {
      const result = await chrome.storage.local.get(STORAGE_KEY);
      if (result && result[STORAGE_KEY]) {
        return migrateAndValidate(result[STORAGE_KEY]);
      }
      const initial = createInitialData();
      await chrome.storage.local.set({ [STORAGE_KEY]: initial });
      return initial;
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return migrateAndValidate(JSON.parse(raw));
    }
    const initial = createInitialData();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  } catch (err) {
    console.error('Nuvmark storage load error:', err);
    return createInitialData();
  }
}

export async function saveData(data: BookmarklyData): Promise<void> {
  const payload: BookmarklyData = {
    ...data,
    version: STORAGE_VERSION,
    lastUpdated: Date.now(),
  };

  try {
    if (isChromeStorageAvailable()) {
      await chrome.storage.local.set({ [STORAGE_KEY]: payload });
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  } catch (err) {
    console.error('Nuvmark storage save error:', err);
    throw new Error('Could not save changes to local storage.');
  }
}

export function subscribeToStorageChanges(
  callback: (data: BookmarklyData) => void
): () => void {
  if (isChromeStorageAvailable() && chrome.storage.onChanged) {
    const listener = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string
    ) => {
      if (areaName === 'local' && changes[STORAGE_KEY]?.newValue) {
        callback(migrateAndValidate(changes[STORAGE_KEY].newValue));
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }

  const handleStorageEvent = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        callback(migrateAndValidate(JSON.parse(e.newValue)));
      } catch {
        // Ignore malformed cross-tab data
      }
    }
  };
  window.addEventListener('storage', handleStorageEvent);
  return () => window.removeEventListener('storage', handleStorageEvent);
}

export function buildExportPayload(data: BookmarklyData): ExportPayload {
  return {
    app: 'Nuvmark',
    version: STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    categories: data.categories,
    bookmarks: data.bookmarks,
    settings: data.settings,
  };
}

export function parseImportPayload(jsonText: string): BookmarklyData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Invalid JSON file. Please select a valid Nuvmark backup.');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file format is not recognized.');
  }
  const obj = parsed as Partial<BookmarklyData>;
  if (!Array.isArray(obj.bookmarks) && !Array.isArray(obj.categories)) {
    throw new Error('Backup file does not contain Nuvmark bookmarks or categories.');
  }
  return migrateAndValidate(obj);
}

export function isExtensionEnvironment(): boolean {
  return isChromeStorageAvailable();
}
