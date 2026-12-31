import React, { useEffect, useState } from 'react';
import { Calendar, Plus, SearchX } from 'lucide-react';
import { BookmarkCard } from '../components/BookmarkCard/BookmarkCard';
import {
  CategorySection,
  getGridColumnClasses,
} from '../components/CategorySection/CategorySection';
import { SortDropdown } from '../components/SortDropdown/SortDropdown';
import { filterBookmarksBySearch, sortBookmarks } from '../services/bookmarkService';
import type { Bookmark, Category, Settings, SortOption } from '../types';

interface DashboardProps {
  categories: Category[];
  activeBookmarks: Bookmark[];
  searchQuery: string;
  onClearSearch: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  settings: Settings;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  onContentScroll: (scrollTop: number) => void;
  onViewCategory: (categoryId: string) => void;
  onOpenAddBookmark: (categoryId?: string) => void;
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

function getGreeting(hour: number, userName?: string): { text: string; emoji: string } {
  const base =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const emoji = hour < 12 ? '👋' : hour < 17 ? '☀️' : '🌙';
  const name = userName?.trim();
  return {
    text: name ? `${base}, ${name}!` : `${base}!`,
    emoji,
  };
}

export function Dashboard({
  categories,
  activeBookmarks,
  searchQuery,
  onClearSearch,
  sortBy,
  onSortChange,
  settings,
  scrollContainerRef,
  onContentScroll,
  onViewCategory,
  onOpenAddBookmark,
  onVisit,
  onEdit,
  onToggleFavorite,
  onArchive,
  onRestore,
  onDelete,
  onMoveToCategory,
  onReorderBookmark,
  onReorderCategory,
}: DashboardProps) {
  const [now, setNow] = useState(() => new Date());
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000 * 15);
    return () => window.clearInterval(timer);
  }, []);

  const greeting = getGreeting(now.getHours(), settings.userName);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);

  const timeParts = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(now);

  const timeDigits = timeParts
    .filter((p) => p.type === 'hour' || p.type === 'literal' || p.type === 'minute')
    .map((p) => p.value)
    .join('')
    .trim();
  const period = timeParts.find((p) => p.type === 'dayPeriod')?.value ?? '';

  const isSearching = searchQuery.trim().length > 0;
  const searchResults = isSearching
    ? sortBookmarks(filterBookmarksBySearch(activeBookmarks, searchQuery, categories), sortBy)
    : [];

  // Group bookmarks by category (hide empty system Uncategorized section)
  const visibleSections = categories
    .map((cat) => ({
      category: cat,
      bookmarks: sortBookmarks(
        activeBookmarks.filter((bm) => bm.categoryId === cat.id),
        sortBy
      ),
    }))
    .filter((s) => !s.category.isSystem || s.bookmarks.length > 0);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Greeting & Live Clock Row (FIXED) */}
      {(settings.showGreeting || settings.showDateTime) && (
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pr-1">
          <div>
            {settings.showGreeting && (
              <>
                <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-[-0.025em] text-[#17212B] dark:text-[#F0F6F5] leading-tight flex items-center gap-2.5">
                  <span role="img" aria-hidden="true" className="text-[28px] sm:text-[30px]">
                    {greeting.emoji}
                  </span>
                  <span>{greeting.text}</span>
                </h1>
                <p className="mt-1 text-[14.5px] text-[#5B6B76] dark:text-[#92A8A3]">
                  Here are your bookmarks, neatly organized.
                </p>
              </>
            )}
          </div>

          {settings.showDateTime && (
            <div className="sm:text-right shrink-0">
              <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#087F68] dark:text-[#34D399]">
                <Calendar className="w-4 h-4" strokeWidth={2.2} />
                <span className="tabular-nums whitespace-nowrap">{formattedDate}</span>
              </div>
              <div className="mt-0.5 tabular-nums flex sm:justify-end items-baseline gap-1.5">
                <span className="text-[32px] sm:text-[36px] font-extrabold tracking-[-0.03em] text-[#075B4D] dark:text-[#A7F3D0] leading-none">
                  {timeDigits}
                </span>
                {period && (
                  <span className="text-[18px] font-bold text-[#075B4D] dark:text-[#6EE7B7]">
                    {period}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search Results Header (FIXED while searching) */}
      {isSearching && (
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 mb-4 pr-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[19px] font-bold text-[#17212B] dark:text-[#F0F6F5]">
              Search Results
            </h2>
            <span className="tabular-nums text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[#DCEDE8] text-[#075B4D] dark:bg-[#143730] dark:text-[#6EE7B7]">
              {searchResults.length} {searchResults.length === 1 ? 'match' : 'matches'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <SortDropdown value={sortBy} onChange={onSortChange} />
            <button
              type="button"
              onClick={onClearSearch}
              className="h-10 px-3.5 rounded-xl bg-white dark:bg-[#13201E] border border-[#DCE6E3] dark:border-[#243B36] text-[13px] font-semibold text-[#475569] dark:text-[#CBD5E1] hover:border-[#087F68]/40"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* ONLY SCROLLABLE Bookmark Content Container */}
      <div
        ref={scrollContainerRef}
        onScroll={(e) => {
          const top = e.currentTarget.scrollTop;
          setIsScrolled(top > 6);
          onContentScroll(top);
        }}
        className={`bookmarkly-scroll-area flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-2 pb-14 border-t transition-colors duration-200 ${
          isScrolled
            ? 'border-[#DDE8E4]/90 dark:border-[#1E312E]'
            : 'border-transparent'
        }`}
      >
        {isSearching ? (
          <>
            {searchResults.length === 0 ? (
              <div className="mt-2 rounded-[20px] bg-white/80 dark:bg-[#13201E]/80 border border-[#E5ECEA] dark:border-[#203430] px-6 py-16 text-center bookmarkly-card-shadow">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF6F3] dark:bg-[#16302A] text-[#087F68] dark:text-[#6EE7B7] border border-[#DFECE7] dark:border-[#224139] flex items-center justify-center mx-auto mb-3.5">
                  <SearchX className="w-5 h-5" strokeWidth={1.9} />
                </div>
                <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#17212B] dark:text-[#EDF4F2]">
                  No bookmarks match &ldquo;{searchQuery}&rdquo;
                </h3>
                <p className="mt-1.5 text-[13px] text-[#60727C] dark:text-[#8DA39D] max-w-sm mx-auto leading-relaxed">
                  Try searching by website title, domain, category, or tag.
                </p>
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="mt-5 h-9 px-4 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[13px] font-medium transition-colors"
                >
                  Reset Search
                </button>
              </div>
            ) : (
              <div className={`pt-2 grid gap-4 items-stretch ${getGridColumnClasses(settings.gridColumns)}`}>
                {searchResults.map((bm) => (
                  <BookmarkCard
                    key={bm.id}
                    bookmark={bm}
                    categories={categories}
                    density={settings.cardDensity}
                    openInNewTab={settings.openInNewTab}
                    draggable={false}
                    onVisit={onVisit}
                    onEdit={onEdit}
                    onToggleFavorite={onToggleFavorite}
                    onArchive={onArchive}
                    onRestore={onRestore}
                    onDelete={onDelete}
                    onMoveToCategory={onMoveToCategory}
                  />
                ))}
              </div>
            )}
          </>
        ) : visibleSections.length === 0 ? (
          <div className="mt-2 rounded-[20px] bg-white/85 dark:bg-[#13201E]/85 border border-[#E5ECEA] dark:border-[#203430] px-6 py-16 text-center bookmarkly-card-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#EEF6F3] dark:bg-[#16302A] text-[#087F68] dark:text-[#6EE7B7] border border-[#DFECE7] dark:border-[#224139] flex items-center justify-center mx-auto mb-3.5">
              <Plus className="w-5 h-5" strokeWidth={2} />
            </div>
            <h2 className="text-[16.5px] font-semibold tracking-[-0.01em] text-[#17212B] dark:text-[#EDF4F2]">
              Your dashboard is ready
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#60727C] dark:text-[#8DA39D] max-w-sm mx-auto leading-relaxed">
              Add your first bookmark or create a custom category to organize your favorite websites.
            </p>
            <button
              type="button"
              onClick={() => onOpenAddBookmark()}
              className="mt-5 h-10 px-5 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[13.5px] font-medium inline-flex items-center gap-2 shadow-sm shadow-[#087F68]/20 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add First Bookmark</span>
            </button>
          </div>
        ) : (
          <div>
          {visibleSections.map(({ category, bookmarks }) => (
            <CategorySection
              key={category.id}
              category={category}
              bookmarks={bookmarks}
              allCategories={categories}
              density={settings.cardDensity}
              gridColumns={settings.gridColumns}
              openInNewTab={settings.openInNewTab}
              showCategoryCounts={settings.showCategoryCounts}
              onViewAll={onViewCategory}
              onVisit={onVisit}
              onEdit={onEdit}
              onToggleFavorite={onToggleFavorite}
              onArchive={onArchive}
              onRestore={onRestore}
              onDelete={onDelete}
              onMoveToCategory={onMoveToCategory}
              onReorderBookmark={onReorderBookmark}
              onReorderCategory={onReorderCategory}
            />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
