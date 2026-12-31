import React, { useState } from 'react';
import { ArrowRight, GripVertical } from 'lucide-react';
import type { Bookmark, CardDensity, Category, GridColumns } from '../../types';
import { renderCategoryIcon } from '../../utils/icons';
import { BookmarkCard } from '../BookmarkCard/BookmarkCard';

interface CategorySectionProps {
  category: Category;
  bookmarks: Bookmark[];
  allCategories: Category[];
  density: CardDensity;
  gridColumns: GridColumns;
  openInNewTab: boolean;
  showCategoryCounts: boolean;
  onViewAll: (categoryId: string) => void;
  onVisit: (bookmark: Bookmark) => void;
  onEdit: (bookmark: Bookmark) => void;
  onToggleFavorite: (id: string) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (bookmark: Bookmark) => void;
  onMoveToCategory: (bookmarkId: string, categoryId: string) => void;
  onReorderBookmark: (draggedId: string, targetCategoryId: string, targetBookmarkId?: string) => void;
  onReorderCategory: (draggedId: string, targetId: string) => void;
}

export function getGridColumnClasses(gridColumns: GridColumns): string {
  if (gridColumns === 3) {
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  }
  if (gridColumns === 4) {
    return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4';
  }
  if (gridColumns === 5) {
    return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';
  }
  return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';
}

export function CategorySection({
  category,
  bookmarks,
  allCategories,
  density,
  gridColumns,
  openInNewTab,
  showCategoryCounts,
  onViewAll,
  onVisit,
  onEdit,
  onToggleFavorite,
  onArchive,
  onRestore,
  onDelete,
  onMoveToCategory,
  onReorderBookmark,
  onReorderCategory,
}: CategorySectionProps) {
  const [draggedBmId, setDraggedBmId] = useState<string | null>(null);
  const [dragOverBmId, setDragOverBmId] = useState<string | null>(null);
  const [isSectionDropActive, setIsSectionDropActive] = useState(false);

  const countLabel = `${bookmarks.length} ${bookmarks.length === 1 ? 'bookmark' : 'bookmarks'}`;

  // Use soft tinted count pill matching screenshot
  const countPillClasses =
    category.id === 'development' || category.id === 'ai-tools'
      ? 'bg-[#DCEDE8] text-[#075B4D] dark:bg-[#143730] dark:text-[#6EE7B7]'
      : 'bg-[#E5EAF0] text-[#334155] dark:bg-[#1F2D3A] dark:text-[#CBD5E1]';

  const handleBmDragStart = (e: React.DragEvent, id: string) => {
    setDraggedBmId(id);
    e.dataTransfer.setData('application/x-bookmarkly-bookmark', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleBmDragOver = (e: React.DragEvent, id: string) => {
    if (!e.dataTransfer.types.includes('application/x-bookmarkly-bookmark')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverBmId(id);
    setIsSectionDropActive(true);
  };

  const handleBmDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const bmId = draggedBmId || e.dataTransfer.getData('application/x-bookmarkly-bookmark');
    if (bmId && bmId !== targetId) {
      onReorderBookmark(bmId, category.id, targetId);
    }
    setDraggedBmId(null);
    setDragOverBmId(null);
    setIsSectionDropActive(false);
  };

  const handleSectionDragOver = (e: React.DragEvent) => {
    if (
      e.dataTransfer.types.includes('application/x-bookmarkly-bookmark') ||
      e.dataTransfer.types.includes('application/x-bookmarkly-section')
    ) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (e.dataTransfer.types.includes('application/x-bookmarkly-bookmark')) {
        setIsSectionDropActive(true);
      }
    }
  };

  const handleSectionDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const bmId = e.dataTransfer.getData('application/x-bookmarkly-bookmark');
    const secId = e.dataTransfer.getData('application/x-bookmarkly-section');
    if (bmId) {
      onReorderBookmark(bmId, category.id);
    } else if (secId && secId !== category.id && !category.isSystem) {
      onReorderCategory(secId, category.id);
    }
    setDraggedBmId(null);
    setDragOverBmId(null);
    setIsSectionDropActive(false);
  };

  const gridCols = getGridColumnClasses(gridColumns);

  return (
    <section
      className={`pt-7 pb-2 first:pt-1.5 border-t border-[#E1EBE7]/80 dark:border-[#1B2C29]/90 first:border-t-0 transition-colors duration-200 ${
        isSectionDropActive
          ? 'bg-[#E6F4EF]/55 dark:bg-[#12302A]/45 outline outline-1 outline-dashed outline-[#087F68]/50 rounded-2xl px-3 pb-4'
          : ''
      }`}
      onDragOver={handleSectionDragOver}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsSectionDropActive(false);
        }
      }}
      onDrop={handleSectionDrop}
      aria-labelledby={`section-${category.id}`}
    >
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3 mb-4 group">
        <div className="flex items-center gap-2.5 min-w-0">
          {!category.isSystem && (
            <span
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/x-bookmarkly-section', category.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              title="Drag to reorder category section"
              className="hidden sm:inline-flex text-[#94A3B8] opacity-0 group-hover:opacity-65 hover:text-[#087F68] cursor-grab active:cursor-grabbing -ml-1 transition-opacity duration-200"
            >
              <GripVertical className="w-4 h-4" />
            </span>
          )}
          <span className="w-8 h-8 rounded-[10px] bg-white/85 dark:bg-[#152421] border border-[#E5ECEA] dark:border-[#213531] flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(15,42,36,0.03)]">
            {renderCategoryIcon(category.icon, 'w-[17px] h-[17px]', category.color)}
          </span>
          <h2
            id={`section-${category.id}`}
            className="text-[17px] font-semibold tracking-[-0.015em] text-[#17212B] dark:text-[#EDF4F2] truncate"
          >
            {category.name}
          </h2>
          {showCategoryCounts && (
            <span
              className={`tabular-nums text-[11.5px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${countPillClasses}`}
            >
              {countLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onViewAll(category.id)}
          className="group/view inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#087F68] dark:text-[#6EE7B7] hover:text-[#075B4D] dark:hover:text-[#A7F3D0] transition-colors duration-200 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68]/40 rounded-lg px-2 py-1 -mr-1 hover:bg-[#E7F4EF]/70 dark:hover:bg-[#16312B]"
        >
          <span>View All</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover/view:translate-x-0.5"
            strokeWidth={2}
          />
        </button>
      </div>

      {/* Cards Grid */}
      <div className={`grid gap-4 items-stretch pb-5 ${gridCols}`}>
        {bookmarks.map((bm) => (
          <BookmarkCard
            key={bm.id}
            bookmark={bm}
            categories={allCategories}
            density={density}
            openInNewTab={openInNewTab}
            onVisit={onVisit}
            onEdit={onEdit}
            onToggleFavorite={onToggleFavorite}
            onArchive={onArchive}
            onRestore={onRestore}
            onDelete={onDelete}
            onMoveToCategory={onMoveToCategory}
            onDragStartBookmark={handleBmDragStart}
            onDragOverBookmark={handleBmDragOver}
            onDropOnBookmark={handleBmDrop}
            onDragEndBookmark={() => {
              setDraggedBmId(null);
              setDragOverBmId(null);
              setIsSectionDropActive(false);
            }}
            isDragOver={dragOverBmId === bm.id && draggedBmId !== bm.id}
            isDragging={draggedBmId === bm.id}
          />
        ))}
      </div>
    </section>
  );
}
