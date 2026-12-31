import React, { useState } from 'react';
import {
  Archive,
  GripVertical,
  LayoutGrid,
  Pencil,
  Plus,
  Rocket,
  Settings,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { Bookmark, Category, ViewRoute } from '../../types';
import { BookmarklyLogo, renderCategoryIcon } from '../../utils/icons';

interface SidebarProps {
  route: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
  categories: Category[];
  activeBookmarks: Bookmark[];
  archivedCount: number;
  favoritesCount: number;
  showCategoryCounts: boolean;
  onAddCategory: () => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (category: Category) => void;
  onReorderCategory: (draggedId: string, targetId: string) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  route,
  onNavigate,
  categories,
  activeBookmarks,
  archivedCount,
  favoritesCount,
  showCategoryCounts,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onReorderCategory,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [draggedCatId, setDraggedCatId] = useState<string | null>(null);
  const [dragOverCatId, setDragOverCatId] = useState<string | null>(null);

  const countByCategory = new Map<string, number>();
  activeBookmarks.forEach((bm) => {
    countByCategory.set(bm.categoryId, (countByCategory.get(bm.categoryId) ?? 0) + 1);
  });

  // Only show Uncategorized in the sidebar when it has bookmarks
  const visibleCategories = categories.filter(
    (c) => !c.isSystem || (countByCategory.get(c.id) ?? 0) > 0
  );

  const handleSelect = (next: ViewRoute) => {
    onNavigate(next);
    onCloseMobile();
  };

  const handleDragStart = (e: React.DragEvent, catId: string) => {
    setDraggedCatId(catId);
    e.dataTransfer.setData('application/x-bookmarkly-category', catId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, catId: string) => {
    if (!draggedCatId || draggedCatId === catId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCatId(catId);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const id = draggedCatId || e.dataTransfer.getData('application/x-bookmarkly-category');
    if (id && id !== targetId) {
      onReorderCategory(id, targetId);
    }
    setDraggedCatId(null);
    setDragOverCatId(null);
  };

  const sidebarContent = (
    <aside className="flex flex-col h-full bg-white dark:bg-[#13201E] border border-[#E5ECEA]/90 dark:border-[#203430] rounded-[24px] bookmarkly-sidebar-shadow p-4 overflow-hidden">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-2 pt-2 pb-5">
        <button
          type="button"
          onClick={() => handleSelect({ type: 'dashboard' })}
          className="flex items-center gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] rounded-xl p-1 -m-1"
        >
          <BookmarklyLogo className="w-10 h-10 shrink-0 transition-transform duration-150 group-hover:scale-[1.03]" />
          <div className="min-w-0">
            <div className="text-[19px] font-bold tracking-tight text-[#17212B] dark:text-[#F0F6F5] leading-tight">
              Nuvmark
            </div>
            <div className="text-[11px] font-medium text-[#64748B] dark:text-[#92A8A3] tracking-[0.01em] whitespace-nowrap">
              Save &bull; Organize &bull; Access
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Scrollable Navigation */}
      <nav className="flex-1 overflow-y-auto pr-0.5 space-y-1" aria-label="Primary navigation">
        {/* All Bookmarks */}
        <button
          type="button"
          onClick={() => handleSelect({ type: 'dashboard' })}
          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[14px] font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
            route.type === 'dashboard'
              ? 'bg-gradient-to-r from-[#DDF5EC] to-[#EAF8F3] dark:from-[#123830] dark:to-[#173A32] text-[#075B4D] dark:text-[#6EE7B7]'
              : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F4F8F7] dark:hover:bg-[#192A27]'
          }`}
        >
          <span className="flex items-center gap-3 min-w-0">
            <LayoutGrid
              className={`w-[18px] h-[18px] shrink-0 ${
                route.type === 'dashboard'
                  ? 'text-[#087F68] dark:text-[#34D399]'
                  : 'text-[#64748B] dark:text-[#92A8A3]'
              }`}
              strokeWidth={2.2}
            />
            <span className="truncate whitespace-nowrap">All Bookmarks</span>
          </span>
          {showCategoryCounts && (
            <span
              className={`tabular-nums text-[12px] font-bold min-w-[26px] h-[22px] px-1.5 inline-flex items-center justify-center rounded-full shrink-0 ${
                route.type === 'dashboard'
                  ? 'bg-[#C4ECE0] text-[#075B4D] dark:bg-[#0D5948] dark:text-[#A7F3D0]'
                  : 'bg-[#EEF3F2] text-[#475569] dark:bg-[#1C2F2B] dark:text-[#92A8A3]'
              }`}
            >
              {activeBookmarks.length}
            </span>
          )}
        </button>

        {/* Categories List */}
        <div className="pt-1 space-y-0.5">
          {visibleCategories.map((cat) => {
            const count = countByCategory.get(cat.id) ?? 0;
            const isSelected = route.type === 'category' && route.categoryId === cat.id;
            const isDragOver = dragOverCatId === cat.id;
            return (
              <div
                key={cat.id}
                draggable={!cat.isSystem}
                onDragStart={(e) => !cat.isSystem && handleDragStart(e, cat.id)}
                onDragOver={(e) => !cat.isSystem && handleDragOver(e, cat.id)}
                onDragLeave={() => setDragOverCatId(null)}
                onDrop={(e) => !cat.isSystem && handleDrop(e, cat.id)}
                onDragEnd={() => {
                  setDraggedCatId(null);
                  setDragOverCatId(null);
                }}
                className={`group relative flex items-center justify-between gap-1 rounded-xl transition-all duration-150 ${
                  isSelected
                    ? 'bg-[#E6F5F0] dark:bg-[#143730] text-[#075B4D] dark:text-[#6EE7B7]'
                    : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F4F8F7] dark:hover:bg-[#192A27]'
                } ${isDragOver ? 'ring-2 ring-[#087F68]/50 bg-[#E6F5F0]/70' : ''} ${
                  draggedCatId === cat.id ? 'opacity-45' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelect({ type: 'category', categoryId: cat.id })}
                  className="flex-1 min-w-0 flex items-center gap-3 pl-3.5 pr-2 py-2.5 text-[14px] font-medium text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] rounded-xl"
                >
                  <span className="shrink-0 flex items-center justify-center w-[18px]">
                    {renderCategoryIcon(cat.icon, 'w-[18px] h-[18px]', cat.color)}
                  </span>
                  <span className={`truncate whitespace-nowrap ${isSelected ? 'font-semibold' : ''}`}>
                    {cat.name}
                  </span>
                </button>

                <div className="flex items-center gap-0.5 pr-2.5 shrink-0">
                  {!cat.isSystem && (
                    <div className="hidden group-hover:flex items-center gap-0.5 mr-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditCategory(cat);
                        }}
                        title={`Edit ${cat.name}`}
                        aria-label={`Edit ${cat.name}`}
                        className="p-1 rounded-md text-[#64748B] hover:text-[#087F68] hover:bg-white dark:hover:bg-[#13201E] transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCategory(cat);
                        }}
                        title={`Delete ${cat.name}`}
                        aria-label={`Delete ${cat.name}`}
                        className="p-1 rounded-md text-[#64748B] hover:text-red-600 hover:bg-white dark:hover:bg-[#13201E] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {showCategoryCounts && (
                    <span
                      className={`tabular-nums text-[12px] font-semibold min-w-[24px] h-[22px] px-1.5 inline-flex items-center justify-center rounded-full ${
                        isSelected
                          ? 'bg-[#C4ECE0] text-[#075B4D] dark:bg-[#0D5948] dark:text-[#A7F3D0]'
                          : 'bg-[#EEF3F2] text-[#475569] dark:bg-[#1C2F2B] dark:text-[#92A8A3]'
                      }`}
                    >
                      {count}
                    </span>
                  )}

                  {!cat.isSystem && (
                    <GripVertical
                      className="w-3 h-3 text-[#94A3B8] opacity-0 group-hover:opacity-60 cursor-grab active:cursor-grabbing hidden sm:block ml-0.5"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Category & Archived */}
        <div className="mt-3 pt-3 border-t border-[#EDF2F1] dark:border-[#1E312E] space-y-1">
          <button
            type="button"
            onClick={onAddCategory}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F4F8F7] dark:hover:bg-[#192A27] hover:text-[#087F68] dark:hover:text-[#34D399] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68]"
          >
            <Plus className="w-[18px] h-[18px] text-[#64748B] dark:text-[#92A8A3]" strokeWidth={2.2} />
            <span className="whitespace-nowrap">Add Category</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect({ type: 'archived' })}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-[13.5px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
              route.type === 'archived'
                ? 'bg-[#E6F5F0] dark:bg-[#143730] text-[#075B4D] dark:text-[#6EE7B7] font-semibold'
                : 'text-[#64748B] dark:text-[#92A8A3] hover:bg-[#F4F8F7] dark:hover:bg-[#192A27] hover:text-[#17212B] dark:hover:text-[#F0F6F5]'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Archive className="w-[17px] h-[17px] shrink-0" strokeWidth={2} />
              <span className="whitespace-nowrap">Archived</span>
            </span>
            {showCategoryCounts && archivedCount > 0 && (
              <span className="tabular-nums text-[12px] font-semibold min-w-[22px] h-[20px] px-1.5 inline-flex items-center justify-center rounded-full bg-[#EEF3F2] text-[#475569] dark:bg-[#1C2F2B] dark:text-[#92A8A3]">
                {archivedCount}
              </span>
            )}
          </button>
        </div>

        {/* Favorites Highlight Card */}
        <div className="pt-2.5">
          <button
            type="button"
            onClick={() => handleSelect({ type: 'favorites' })}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-2xl border text-[14px] font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
              route.type === 'favorites'
                ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E] dark:bg-[#2F2510] dark:border-[#5C4618] dark:text-[#FCD34D]'
                : 'bg-[#F8FAFB] dark:bg-[#172724] border-[#EEF2F1] dark:border-[#213632] text-[#1E293B] dark:text-[#E2EFEA] hover:border-[#E2E8F0] dark:hover:border-[#2C4742]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Star
                className="w-[18px] h-[18px] text-[#F5B400] fill-[#F5B400] shrink-0"
                strokeWidth={2}
              />
              <span className="whitespace-nowrap">Favorites</span>
            </span>
            {showCategoryCounts && (
              <span className="tabular-nums text-[12px] font-semibold min-w-[24px] h-[22px] px-1.5 inline-flex items-center justify-center rounded-full bg-white dark:bg-[#13201E] text-[#475569] dark:text-[#CBD5E1] border border-[#E5ECEA] dark:border-[#243B36]">
                {favoritesCount}
              </span>
            )}
          </button>
        </div>

        {/* Stay Productive Card */}
        <div className="pt-2.5">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#DEF6EC] via-[#EDF9F4] to-[#E6F2FC] dark:from-[#12332C] dark:via-[#142D2A] dark:to-[#142838] p-4 text-center border border-[#D4EFE4]/80 dark:border-[#1E443B]">
            <div className="w-10 h-10 mx-auto mb-2 rounded-2xl bg-white/80 dark:bg-[#1A3B34] flex items-center justify-center shadow-sm">
              <Rocket className="w-5 h-5 text-[#087F68] dark:text-[#34D399]" strokeWidth={2.2} />
            </div>
            <h3 className="text-[13.5px] font-bold text-[#17212B] dark:text-[#F0F6F5] leading-snug">
              Stay Productive!
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4E626A] dark:text-[#A0B7B1]">
              Organize your bookmarks for a better browsing experience.
            </p>
          </div>
        </div>
      </nav>

      {/* Bottom Settings Link */}
      <div className="mt-3 pt-3 border-t border-[#EDF2F1] dark:border-[#1E312E]">
        <button
          type="button"
          onClick={() => handleSelect({ type: 'settings' })}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
            route.type === 'settings'
              ? 'bg-[#E6F5F0] dark:bg-[#143730] text-[#075B4D] dark:text-[#6EE7B7] font-semibold'
              : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F4F8F7] dark:hover:bg-[#192A27]'
          }`}
        >
          <Settings
            className={`w-[18px] h-[18px] ${
              route.type === 'settings'
                ? 'text-[#087F68] dark:text-[#34D399]'
                : 'text-[#475569] dark:text-[#92A8A3]'
            }`}
            strokeWidth={2}
          />
          <span className="whitespace-nowrap">Settings</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed-Height Sidebar */}
      <div className="hidden lg:block w-[272px] shrink-0 h-full min-h-0 z-20">
        {sidebarContent}
      </div>

      {/* Mobile / Tablet Slide-out Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0C1D1A]/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[288px] max-w-[85vw] h-full p-3 z-10 animate-modal-in">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
