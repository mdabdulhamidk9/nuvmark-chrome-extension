export type ThemeMode = 'light' | 'dark' | 'system';

export type CardDensity = 'comfortable' | 'compact' | 'spacious';

export type GridColumns = 'auto' | 3 | 4 | 5;

export type SortOption =
  | 'custom'
  | 'recent'
  | 'updated'
  | 'alpha-asc'
  | 'alpha-desc'
  | 'most-visited'
  | 'recently-visited';

export type ViewRoute =
  | { type: 'dashboard' }
  | { type: 'category'; categoryId: string }
  | { type: 'favorites' }
  | { type: 'archived' }
  | { type: 'settings' };

export type CategoryIconId =
  | 'code'
  | 'palette'
  | 'sparkles'
  | 'graduation-cap'
  | 'play-circle'
  | 'zap'
  | 'folder'
  | 'globe'
  | 'book-open'
  | 'briefcase'
  | 'shopping-bag'
  | 'music'
  | 'camera'
  | 'compass'
  | 'terminal'
  | 'heart'
  | 'star'
  | 'layers';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  domain: string;
  description: string;
  favicon: string;
  categoryId: string;
  tags: string[];
  isFavorite: boolean;
  isArchived: boolean;
  visitCount: number;
  createdAt: number;
  updatedAt: number;
  lastVisitedAt: number | null;
  sortOrder: number;
}

export interface Category {
  id: string;
  name: string;
  icon: CategoryIconId;
  color: string;
  sortOrder: number;
  createdAt: number;
  isSystem?: boolean;
}

export interface Settings {
  theme: ThemeMode;
  showGreeting: boolean;
  showDateTime: boolean;
  showCategoryCounts: boolean;
  cardDensity: CardDensity;
  gridColumns: GridColumns;
  defaultCategoryId: string;
  openInNewTab: boolean;
  enableDuplicateDetection: boolean;
  userName: string;
}

export interface BookmarklyData {
  version: number;
  bookmarks: Bookmark[];
  categories: Category[];
  settings: Settings;
  lastUpdated: number;
  backupSnapshot?: {
    timestamp: number;
    bookmarks: Bookmark[];
    categories: Category[];
    settings: Settings;
  } | null;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface ExportPayload {
  app: 'Nuvmark' | 'Bookmarkly';
  version: number;
  exportedAt: string;
  categories: Category[];
  bookmarks: Bookmark[];
  settings: Settings;
}
