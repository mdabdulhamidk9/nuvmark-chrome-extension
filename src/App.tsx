import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { BookmarkModal } from './components/AddBookmarkModal/BookmarkModal';
import { CategoryModal } from './components/AddCategoryModal/CategoryModal';
import { BackgroundWaves } from './components/BackgroundWaves/BackgroundWaves';
import { ConfirmDialog } from './components/ConfirmDialog/ConfirmDialog';
import { DeleteCategoryModal } from './components/DeleteCategoryModal/DeleteCategoryModal';
import { Header } from './components/Header/Header';
import { PopupPreviewModal } from './components/QuickPopupPreview/PopupPreviewModal';
import { Sidebar } from './components/Sidebar/Sidebar';
import { ToastContainer } from './components/Toast/ToastContainer';
import { useBookmarklyStore, type BookmarkInput } from './hooks/useBookmarklyStore';
import { Dashboard } from './pages/Dashboard';
import { FilteredView } from './pages/FilteredView';
import { SettingsPage } from './pages/Settings';
import type { Bookmark, Category, CategoryIconId, SortOption, ViewRoute } from './types';

export default function App() {
  const store = useBookmarklyStore();

  const [route, setRoute] = useState<ViewRoute>({ type: 'dashboard' });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('custom');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Modals
  const [bookmarkModalOpen, setBookmarkModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [modalDefaultCategoryId, setModalDefaultCategoryId] = useState<string>('development');

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [popupPreviewOpen, setPopupPreviewOpen] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    isDestructive: boolean;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    isDestructive: true,
    onConfirm: () => {},
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Lock outer document/body scrolling while dashboard is mounted (keeps popup.html unaffected)
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlHeight = html.style.height;
    const prevBodyHeight = body.style.height;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    html.style.height = '100%';
    body.style.height = '100%';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.height = prevHtmlHeight;
      body.style.height = prevBodyHeight;
    };
  }, []);

  // Reset central content scroll position when switching views
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    setShowScrollTop(false);
  }, [route.type, route.type === 'category' ? route.categoryId : '']);

  const handleContentScroll = (scrollTop: number) => {
    setShowScrollTop(scrollTop > 180);
  };

  // Global keyboard shortcuts (Ctrl+K, Alt+N, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditingBookmark(null);
        setModalDefaultCategoryId(
          route.type === 'category'
            ? route.categoryId
            : store.data.settings.defaultCategoryId
        );
        setBookmarkModalOpen(true);
        return;
      }
      if (e.key === 'Escape') {
        if (bookmarkModalOpen) {
          setBookmarkModalOpen(false);
        } else if (categoryModalOpen) {
          setCategoryModalOpen(false);
        } else if (deletingCategory) {
          setDeletingCategory(null);
        } else if (popupPreviewOpen) {
          setPopupPreviewOpen(false);
        } else if (confirmState.isOpen) {
          setConfirmState((prev) => ({ ...prev, isOpen: false }));
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        } else if (searchQuery) {
          setSearchQuery('');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    bookmarkModalOpen,
    categoryModalOpen,
    deletingCategory,
    popupPreviewOpen,
    confirmState.isOpen,
    mobileMenuOpen,
    searchQuery,
    route,
    store.data.settings.defaultCategoryId,
  ]);

  const handleOpenAddBookmark = (categoryId?: string) => {
    setEditingBookmark(null);
    setModalDefaultCategoryId(
      categoryId ||
        (route.type === 'category'
          ? route.categoryId
          : store.data.settings.defaultCategoryId)
    );
    setBookmarkModalOpen(true);
  };

  const handleOpenEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setModalDefaultCategoryId(bookmark.categoryId);
    setBookmarkModalOpen(true);
  };

  const handleSaveBookmark = async (input: BookmarkInput, editingId?: string) => {
    if (editingId) {
      return store.updateBookmark(editingId, input);
    }
    const created = await store.addBookmark(input);
    return Boolean(created);
  };

  const handleSaveCategory = (
    name: string,
    icon: CategoryIconId,
    color: string,
    editingId?: string
  ) => {
    if (editingId) {
      store.updateCategory(editingId, name, icon, color);
    } else {
      store.addCategory(name, icon, color);
    }
  };

  const handleRequestDeleteBookmark = (bookmark: Bookmark) => {
    if (bookmark.isArchived) {
      setConfirmState({
        isOpen: true,
        title: 'Delete Permanently?',
        description: `"${bookmark.title}" will be permanently removed from Nuvmark. This cannot be undone.`,
        confirmLabel: 'Delete Permanently',
        isDestructive: true,
        onConfirm: () => store.deleteBookmark(bookmark.id),
      });
    } else {
      setConfirmState({
        isOpen: true,
        title: `Delete "${bookmark.title}"?`,
        description: 'This will remove the bookmark from your dashboard. You can archive it instead if you want to keep it for later.',
        confirmLabel: 'Delete',
        isDestructive: true,
        onConfirm: () => store.deleteBookmark(bookmark.id),
      });
    }
  };

  const handleVisit = (bookmark: Bookmark) => {
    store.recordBookmarkVisit(bookmark.id);
  };

  const activeCategory =
    route.type === 'category'
      ? store.sortedCategories.find((c) => c.id === route.categoryId)
      : undefined;

  return (
    <div className="relative h-screen overflow-hidden bg-[#F2F7F7] dark:bg-[#0C1514] text-[#17212B] dark:text-[#F0F6F5] transition-colors duration-200">
      <BackgroundWaves />

      <div className="relative z-10 flex gap-5 lg:gap-7 max-w-[1680px] mx-auto px-3 sm:px-5 py-4 h-screen overflow-hidden">
        {/* Left Sidebar (FIXED) */}
        <Sidebar
          route={route}
          onNavigate={(next) => {
            setRoute(next);
            if (next.type === 'settings') setSearchQuery('');
          }}
          categories={store.sortedCategories}
          activeBookmarks={store.activeBookmarks}
          archivedCount={store.archivedBookmarks.length}
          favoritesCount={store.favoriteBookmarks.length}
          showCategoryCounts={store.data.settings.showCategoryCounts}
          onAddCategory={() => {
            setEditingCategory(null);
            setCategoryModalOpen(true);
          }}
          onEditCategory={(cat) => {
            setEditingCategory(cat);
            setCategoryModalOpen(true);
          }}
          onDeleteCategory={(cat) => setDeletingCategory(cat)}
          onReorderCategory={store.reorderCategory}
          isMobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Right Main Column (FIXED height flex column) */}
        <div className="flex-1 min-w-0 min-h-0 h-full flex flex-col overflow-hidden">
          <Header
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              if (route.type === 'settings' && val.trim()) {
                setRoute({ type: 'dashboard' });
              }
            }}
            searchInputRef={searchInputRef}
            theme={store.data.settings.theme}
            onThemeChange={(theme) => store.updateSettings({ theme })}
            onOpenAddBookmark={() => handleOpenAddBookmark()}
            onOpenSettings={() => setRoute({ type: 'settings' })}
            onExportJson={store.exportJson}
            onOpenPopupPreview={() => setPopupPreviewOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            userName={store.data.settings.userName}
          />

          <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {!store.isLoaded ? (
              <div className="flex-1 min-h-0 overflow-y-auto pr-2 pb-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 pt-6">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-[156px] rounded-[18px] bg-white/70 dark:bg-[#13201E]/70 border border-[#E5ECEA] dark:border-[#203430] animate-pulse"
                    />
                  ))}
                </div>
              </div>
            ) : route.type === 'dashboard' ? (
              <Dashboard
                categories={store.sortedCategories}
                activeBookmarks={store.activeBookmarks}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                sortBy={sortBy}
                onSortChange={setSortBy}
                settings={store.data.settings}
                scrollContainerRef={scrollContainerRef}
                onContentScroll={handleContentScroll}
                onViewCategory={(categoryId) => setRoute({ type: 'category', categoryId })}
                onOpenAddBookmark={handleOpenAddBookmark}
                onVisit={handleVisit}
                onEdit={handleOpenEditBookmark}
                onToggleFavorite={store.toggleFavorite}
                onArchive={store.archiveBookmark}
                onRestore={store.restoreBookmark}
                onDelete={handleRequestDeleteBookmark}
                onMoveToCategory={store.moveBookmarkToCategory}
                onReorderBookmark={store.reorderBookmark}
                onReorderCategory={store.reorderCategory}
              />
            ) : route.type === 'category' ? (
              <FilteredView
                mode="category"
                category={activeCategory}
                categories={store.sortedCategories}
                bookmarks={store.activeBookmarks.filter(
                  (b) => b.categoryId === route.categoryId
                )}
                searchQuery={searchQuery}
                sortBy={sortBy}
                onSortChange={setSortBy}
                settings={store.data.settings}
                scrollContainerRef={scrollContainerRef}
                onContentScroll={handleContentScroll}
                onBack={() => setRoute({ type: 'dashboard' })}
                onOpenAddBookmark={handleOpenAddBookmark}
                onEditCategory={(cat) => {
                  setEditingCategory(cat);
                  setCategoryModalOpen(true);
                }}
                onDeleteCategory={(cat) => setDeletingCategory(cat)}
                onVisit={handleVisit}
                onEdit={handleOpenEditBookmark}
                onToggleFavorite={store.toggleFavorite}
                onArchive={store.archiveBookmark}
                onRestore={store.restoreBookmark}
                onDelete={handleRequestDeleteBookmark}
                onMoveToCategory={store.moveBookmarkToCategory}
                onReorderBookmark={store.reorderBookmark}
              />
            ) : route.type === 'favorites' ? (
              <FilteredView
                mode="favorites"
                categories={store.sortedCategories}
                bookmarks={store.favoriteBookmarks}
                searchQuery={searchQuery}
                sortBy={sortBy}
                onSortChange={setSortBy}
                settings={store.data.settings}
                scrollContainerRef={scrollContainerRef}
                onContentScroll={handleContentScroll}
                onBack={() => setRoute({ type: 'dashboard' })}
                onOpenAddBookmark={handleOpenAddBookmark}
                onVisit={handleVisit}
                onEdit={handleOpenEditBookmark}
                onToggleFavorite={store.toggleFavorite}
                onArchive={store.archiveBookmark}
                onRestore={store.restoreBookmark}
                onDelete={handleRequestDeleteBookmark}
                onMoveToCategory={store.moveBookmarkToCategory}
                onReorderBookmark={store.reorderBookmark}
              />
            ) : route.type === 'archived' ? (
              <FilteredView
                mode="archived"
                categories={store.sortedCategories}
                bookmarks={store.archivedBookmarks}
                searchQuery={searchQuery}
                sortBy={sortBy}
                onSortChange={setSortBy}
                settings={store.data.settings}
                scrollContainerRef={scrollContainerRef}
                onContentScroll={handleContentScroll}
                onBack={() => setRoute({ type: 'dashboard' })}
                onOpenAddBookmark={handleOpenAddBookmark}
                onVisit={handleVisit}
                onEdit={handleOpenEditBookmark}
                onToggleFavorite={store.toggleFavorite}
                onArchive={store.archiveBookmark}
                onRestore={store.restoreBookmark}
                onDelete={handleRequestDeleteBookmark}
                onMoveToCategory={store.moveBookmarkToCategory}
                onReorderBookmark={store.reorderBookmark}
              />
            ) : (
              <SettingsPage
                settings={store.data.settings}
                categories={store.sortedCategories}
                bookmarkCount={store.activeBookmarks.length}
                archivedCount={store.archivedBookmarks.length}
                backupTimestamp={store.data.backupSnapshot?.timestamp ?? null}
                scrollContainerRef={scrollContainerRef}
                onContentScroll={handleContentScroll}
                onBack={() => setRoute({ type: 'dashboard' })}
                onUpdateSettings={store.updateSettings}
                onExportJson={store.exportJson}
                onExportHtml={store.exportHtml}
                onImportJson={store.importJson}
                onCreateBackup={store.createSnapshotBackup}
                onRestoreBackup={store.restoreSnapshotBackup}
                onRequestClearAll={() =>
                  setConfirmState({
                    isOpen: true,
                    title: 'Clear All Nuvmark Data?',
                    description:
                      'This deletes all bookmarks and custom categories stored by Nuvmark. A temporary snapshot backup will be saved first. Your native Chrome bookmarks are never modified.',
                    confirmLabel: 'Clear All',
                    isDestructive: true,
                    onConfirm: () => {
                      store.clearAllData();
                      setRoute({ type: 'dashboard' });
                    },
                  })
                }
                onRequestResetDefaults={() =>
                  setConfirmState({
                    isOpen: true,
                    title: 'Restore Starter Bookmarks?',
                    description:
                      'This replaces your current dashboard with the default Nuvmark categories and 18 sample bookmarks. A snapshot of your current data will be saved first.',
                    confirmLabel: 'Restore Defaults',
                    isDestructive: false,
                    onConfirm: () => {
                      store.resetToDefaults();
                      setRoute({ type: 'dashboard' });
                    },
                  })
                }
              />
            )}
          </main>
        </div>
      </div>

      {/* Floating Scroll to Top Button (scrolls only the central bookmark content area) */}
      <button
        type="button"
        onClick={() =>
          scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
        }
        aria-label="Scroll to top"
        title="Back to top"
        className={`fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full bg-white dark:bg-[#13201E] border border-[#DCE6E3] dark:border-[#243B36] text-[#17212B] dark:text-[#F0F6F5] shadow-lg hover:border-[#087F68] hover:text-[#087F68] flex items-center justify-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
          showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-80 translate-y-0'
        }`}
      >
        <ArrowUp className="w-5 h-5" strokeWidth={2.2} />
      </button>

      {/* Modals */}
      <BookmarkModal
        isOpen={bookmarkModalOpen}
        editingBookmark={editingBookmark}
        defaultCategoryId={modalDefaultCategoryId}
        categories={store.sortedCategories}
        onClose={() => setBookmarkModalOpen(false)}
        onSave={handleSaveBookmark}
        checkDuplicate={store.checkDuplicate}
      />

      <CategoryModal
        isOpen={categoryModalOpen}
        editingCategory={editingCategory}
        onClose={() => setCategoryModalOpen(false)}
        onSave={handleSaveCategory}
      />

      <DeleteCategoryModal
        category={deletingCategory}
        bookmarkCount={
          deletingCategory
            ? store.data.bookmarks.filter((b) => b.categoryId === deletingCategory.id).length
            : 0
        }
        otherCategories={store.sortedCategories.filter(
          (c) => c.id !== deletingCategory?.id
        )}
        onClose={() => setDeletingCategory(null)}
        onConfirm={(catId, strategy) => {
          store.deleteCategory(catId, strategy);
          if (route.type === 'category' && route.categoryId === catId) {
            setRoute({ type: 'dashboard' });
          }
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        isDestructive={confirmState.isDestructive}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />

      <PopupPreviewModal
        isOpen={popupPreviewOpen}
        onClose={() => setPopupPreviewOpen(false)}
      />

      <ToastContainer toasts={store.toasts} onDismiss={store.dismissToast} />
    </div>
  );
}
