import React, { useState } from 'react';
import { Archive, ArrowLeft, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { BookmarkCard } from '../components/BookmarkCard/BookmarkCard';
import { getGridColumnClasses } from '../components/CategorySection/CategorySection';
import { SortDropdown } from '../components/SortDropdown/SortDropdown';
import { filterBookmarksBySearch, sortBookmarks } from '../services/bookmarkService';
import type { Bookmark, Category, Settings, SortOption } from '../types';
import { renderCategoryIcon } from '../utils/icons';

interface FilteredViewProps {
  mode: 'category' | 'favorites' | 'archived';
  category?: Category;
  categories: Category[];
  bookmarks: Bookmark[];
  searchQuery: string;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  settings: Settings;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  onContentScroll: (scrollTop: number) => void;
  onBack: () => void;
  onOpenAddBookmark: (categoryId?: string) => void;
  onEditCategory?: (category: Category) => void;
  onDeleteCategory?: (category: Category) => void;
  onVisit: (bookmark: Bookmark) => void;
  onEdit: (bookmark: Bookmark) => void;
  onToggleFavorite: (id: string) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (bookmark: Bookmark) => void;
  onMoveToCategory: (bookmarkId: string, categoryId: string) => void;
  onReorderBookmark: (draggedId: string, targetCategoryId: string, targetBookmarkId?: string) => void;
}

export function FilteredView({
  mode,
  category,
  categories,
  bookmarks,
  searchQuery,
  sortBy,
  onSortChange,
  settings,
  scrollContainerRef,
  onContentScroll,
  onBack,
  onOpenAddBookmark,
  onEditCategory,
  onDeleteCategory,
  onVisit,
  onEdit,
  onToggleFavorite,
  onArchive,
  onRestore,
  onDelete,
  onMoveToCategory,
  onReorderBookmark,
}: FilteredViewProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const filtered = sortBookmarks(
    filterBookmarksBySearch(bookmarks, searchQuery, categories),
    sortBy
  );

  const title =
    mode === 'category'
      ? category?.name ?? 'Category'
      : mode === 'favorites'
      ? 'Favorites'
      : 'Archived Bookmarks';

  const subtitle =
    mode === 'category'
      ? 'All bookmarks organized in this category.'
      : mode === 'favorites'
      ? 'Quick access to your starred websites.'
      : 'Restore archived bookmarks anytime or delete them permanently.';

  const icon =
    mode === 'category' && category ? (
      renderCategoryIcon(category.icon, 'w-7 h-7', category.color)
    ) : mode === 'favorites' ? (
      <Star className="w-7 h-7 text-[#F5B400] fill-[#F5B400]" />
    ) : (
      <Archive className="w-7 h-7 text-[#087F68] dark:text-[#34D399]" />
    );

  const canDrag = mode === 'category' && sortBy === 'custom' && !searchQuery.trim();

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.setData('application/x-bookmarkly-bookmark', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    if (!canDrag) return;
    e.preventDefault();
    setDragOverId(id);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!canDrag || !category) return;
    const bmId = draggedId || e.dataTransfer.getData('application/x-bookmarkly-bookmark');
    if (bmId && bmId !== targetId) {
      onReorderBookmark(bmId, category.id, targetId);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Top Breadcrumb + Header (FIXED) */}
      <div className="shrink-0 pr-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#087F68] dark:text-[#34D399] hover:text-[#075B4D] mb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] rounded-lg px-1 py-0.5 -ml-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Bookmarks</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] bookmarkly-card-shadow flex items-center justify-center shrink-0">
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-[#17212B] dark:text-[#F0F6F5] leading-tight">
                {title}
              </h1>
              <span className="tabular-nums text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[#DCEDE8] text-[#075B4D] dark:bg-[#143730] dark:text-[#6EE7B7]">
                {filtered.length} {filtered.length === 1 ? 'bookmark' : 'bookmarks'}
              </span>
            </div>
            <p className="mt-0.5 text-[13.5px] text-[#64748B] dark:text-[#92A8A3]">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <SortDropdown value={sortBy} onChange={onSortChange} />

          {mode === 'category' && category && !category.isSystem && (
            <>
              <button
                type="button"
                onClick={() => onEditCategory?.(category)}
                className="h-10 px-3 rounded-xl bg-white dark:bg-[#13201E] border border-[#DCE6E3] dark:border-[#243B36] text-[13px] font-semibold text-[#334155] dark:text-[#CBD5E1] hover:border-[#087F68]/40 inline-flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteCategory?.(category)}
                className="h-10 px-3 rounded-xl bg-white dark:bg-[#13201E] border border-[#DCE6E3] dark:border-[#243B36] text-[13px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35 inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </>
          )}

          {mode === 'category' && category && (
            <button
              type="button"
              onClick={() => onOpenAddBookmark(category.id)}
              className="h-10 px-4 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm shadow-[#087F68]/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add Here</span>
            </button>
          )}
        </div>
      </div>
      </div>

      {/* ONLY SCROLLABLE Results Grid or Empty State */}
      <div
        ref={scrollContainerRef}
        onScroll={(e) => {
          const top = e.currentTarget.scrollTop;
          setIsScrolled(top > 6);
          onContentScroll(top);
        }}
        className={`bookmarkly-scroll-area flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-2 pb-14 pt-1 border-t transition-colors duration-200 ${
          isScrolled
            ? 'border-[#DDE8E4]/90 dark:border-[#1E312E]'
            : 'border-transparent'
        }`}
      >
      {filtered.length === 0 ? (
        <div className="mt-2 rounded-[20px] bg-white/85 dark:bg-[#13201E]/85 border border-[#E5ECEA] dark:border-[#203430] px-6 py-16 text-center bookmarkly-card-shadow">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF6F3] dark:bg-[#16302A] border border-[#DFECE7] dark:border-[#224139] flex items-center justify-center mx-auto mb-3.5">
            {icon}
          </div>
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#17212B] dark:text-[#EDF4F2]">
            {searchQuery.trim()
              ? `No matches found for "${searchQuery}"`
              : mode === 'favorites'
              ? 'No favorite bookmarks yet'
              : mode === 'archived'
              ? 'Archive is empty'
              : 'No bookmarks in this category yet'}
          </h2>
          <p className="mt-1.5 text-[13px] text-[#60727C] dark:text-[#8DA39D] max-w-sm mx-auto leading-relaxed">
            {mode === 'favorites'
              ? 'Click the star icon on any bookmark card to pin it here.'
              : mode === 'archived'
              ? 'Archived bookmarks will safely stay here until restored or deleted.'
              : 'Start organizing by adding your favorite sites to this category.'}
          </p>
          {mode === 'category' && category && !searchQuery.trim() && (
            <button
              type="button"
              onClick={() => onOpenAddBookmark(category.id)}
              className="mt-5 h-9 px-4 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Bookmark</span>
            </button>
          )}
        </div>
      ) : (
        <div className={`pt-1.5 grid gap-4 items-stretch ${getGridColumnClasses(settings.gridColumns)}`}>
          {filtered.map((bm) => (
            <BookmarkCard
              key={bm.id}
              bookmark={bm}
              categories={categories}
              density={settings.cardDensity}
              openInNewTab={settings.openInNewTab}
              isArchivedView={mode === 'archived'}
              draggable={canDrag}
              onVisit={onVisit}
              onEdit={onEdit}
              onToggleFavorite={onToggleFavorite}
              onArchive={onArchive}
              onRestore={onRestore}
              onDelete={onDelete}
              onMoveToCategory={onMoveToCategory}
              onDragStartBookmark={handleDragStart}
              onDragOverBookmark={handleDragOver}
              onDropOnBookmark={handleDrop}
              onDragEndBookmark={() => {
                setDraggedId(null);
                setDragOverId(null);
              }}
              isDragOver={dragOverId === bm.id && draggedId !== bm.id}
              isDragging={draggedId === bm.id}
            />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
