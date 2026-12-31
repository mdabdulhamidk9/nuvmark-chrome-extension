import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ChevronRight,
  ExternalLink,
  FolderInput,
  MoreVertical,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { getFallbackInitial, getFaviconUrl } from '../../services/faviconService';
import type { Bookmark, CardDensity, Category } from '../../types';
import { getBuiltInBrandLogo, getTagStyle, renderCategoryIcon } from '../../utils/icons';
import { isSafeHttpUrl } from '../../utils/url';

interface BookmarkCardProps {
  bookmark: Bookmark;
  categories: Category[];
  density: CardDensity;
  openInNewTab: boolean;
  isArchivedView?: boolean;
  draggable?: boolean;
  onVisit: (bookmark: Bookmark) => void;
  onEdit: (bookmark: Bookmark) => void;
  onToggleFavorite: (id: string) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (bookmark: Bookmark) => void;
  onMoveToCategory: (bookmarkId: string, categoryId: string) => void;
  onDragStartBookmark?: (e: React.DragEvent, id: string) => void;
  onDragOverBookmark?: (e: React.DragEvent, id: string) => void;
  onDropOnBookmark?: (e: React.DragEvent, id: string) => void;
  onDragEndBookmark?: () => void;
  isDragOver?: boolean;
  isDragging?: boolean;
}

export function BookmarkCard({
  bookmark,
  categories,
  density,
  openInNewTab,
  isArchivedView = false,
  draggable = true,
  onVisit,
  onEdit,
  onToggleFavorite,
  onArchive,
  onRestore,
  onDelete,
  onMoveToCategory,
  onDragStartBookmark,
  onDragOverBookmark,
  onDropOnBookmark,
  onDragEndBookmark,
  isDragOver = false,
  isDragging = false,
}: BookmarkCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moveSubmenuOpen, setMoveSubmenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [favAnimating, setFavAnimating] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isNewlyAdded = Date.now() - bookmark.createdAt < 4000;

  useEffect(() => {
    setImgError(false);
  }, [bookmark.favicon, bookmark.url]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setMoveSubmenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const builtInLogo = getBuiltInBrandLogo(bookmark.domain);
  const faviconSrc = bookmark.favicon || getFaviconUrl(bookmark.url, 64);

  const openUrl = (forceNewTab = false) => {
    if (!isSafeHttpUrl(bookmark.url)) return;
    onVisit(bookmark);
    if (forceNewTab || openInNewTab) {
      window.open(bookmark.url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = bookmark.url;
    }
  };

  const paddingClass =
    density === 'compact'
      ? 'p-4'
      : density === 'spacious'
      ? 'p-5'
      : 'p-[18px]';

  const minHeightClass =
    density === 'compact'
      ? 'min-h-[152px]'
      : density === 'spacious'
      ? 'min-h-[186px]'
      : 'min-h-[170px]';

  const otherCategories = categories.filter((c) => c.id !== bookmark.categoryId);

  const handleFavoriteClick = () => {
    setFavAnimating(true);
    onToggleFavorite(bookmark.id);
    window.setTimeout(() => setFavAnimating(false), 260);
  };

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStartBookmark?.(e, bookmark.id)}
      onDragOver={(e) => onDragOverBookmark?.(e, bookmark.id)}
      onDrop={(e) => onDropOnBookmark?.(e, bookmark.id)}
      onDragEnd={onDragEndBookmark}
      onClick={() => openUrl(false)}
      role="article"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target === e.currentTarget) {
          openUrl(false);
        }
      }}
      className={`group relative flex flex-col justify-between h-full min-w-0 bg-white dark:bg-[#13201E] border rounded-[16px] bookmarkly-card cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68]/50 ${paddingClass} ${minHeightClass} ${
        isNewlyAdded ? 'animate-card-enter' : ''
      } ${
        isDragOver
          ? 'border-[#087F68] ring-2 ring-[#087F68]/20 bg-[#F7FCFA] dark:bg-[#162925]'
          : 'border-[#E6EDEA] dark:border-[#1E302D] hover:border-[#BFDCD3] dark:hover:border-[#2C4C45]'
      } ${isDragging ? 'opacity-40 scale-[0.985]' : ''} ${menuOpen ? 'z-30' : 'z-0'}`}
    >
      {/* Top Row: Uniform Optical Icon Frame + Quick Favorite + 3-Dot Menu */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div className="h-9 min-w-[36px] px-1.5 rounded-[10px] bg-[#F7FAF9] dark:bg-[#182825] border border-[#EDF2F0] dark:border-[#223531] flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:bg-[#F2F8F6] dark:group-hover:bg-[#1B2E2A]">
            {builtInLogo ? (
              <div className="flex items-center justify-center scale-[0.78] origin-center">
                {builtInLogo}
              </div>
            ) : faviconSrc && !imgError ? (
              <img
                src={faviconSrc}
                alt={`${bookmark.title} icon`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-5 h-5 object-contain rounded-sm"
              />
            ) : (
              <span className="text-[#087F68] dark:text-[#6EE7B7] font-semibold text-[14px] leading-none">
                {getFallbackInitial(bookmark.title, bookmark.domain)}
              </span>
            )}
          </div>

          <div
            className="flex items-center gap-0.5 shrink-0 -mr-1 -mt-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            {!isArchivedView && (
              <button
                type="button"
                onClick={handleFavoriteClick}
                title={bookmark.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                aria-label={bookmark.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                className={`p-1.5 rounded-lg transition-all duration-200 ${
                  bookmark.isFavorite
                    ? 'text-[#EAB308] opacity-100'
                    : 'text-[#94A3B8] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-[#EAB308] hover:bg-[#F4F8F7] dark:hover:bg-[#1B2D29]'
                } ${favAnimating ? 'animate-favorite-pop' : ''}`}
              >
                <Star
                  className={`w-[14px] h-[14px] ${bookmark.isFavorite ? 'fill-[#EAB308]' : ''}`}
                  strokeWidth={2}
                />
              </button>
            )}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setMoveSubmenuOpen(false);
                }}
                aria-label={`More options for ${bookmark.title}`}
                aria-expanded={menuOpen}
                className={`p-1.5 rounded-lg text-[#788A92] dark:text-[#869E98] hover:text-[#17212B] dark:hover:text-[#EDF4F2] hover:bg-[#F3F7F6] dark:hover:bg-[#1B2D29] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68]/50 ${
                  menuOpen ? 'opacity-100 bg-[#F3F7F6] dark:bg-[#1B2D29]' : 'opacity-60 group-hover:opacity-100'
                }`}
              >
                <MoreVertical className="w-[15px] h-[15px]" strokeWidth={2} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-white dark:bg-[#162623] border border-[#E5ECEA] dark:border-[#243B36] shadow-xl shadow-[#0C1D1A]/10 dark:shadow-black/50 p-1.5 z-40 animate-menu-in">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      openUrl(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1F3430]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in new tab</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(bookmark);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1F3430]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  {/* Move to Category submenu */}
                  {!isArchivedView && otherCategories.length > 0 && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setMoveSubmenuOpen((prev) => !prev)}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1F3430]"
                      >
                        <span className="flex items-center gap-2.5">
                          <FolderInput className="w-3.5 h-3.5" />
                          <span>Move to</span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                      </button>

                      {moveSubmenuOpen && (
                        <div className="mt-1 mb-1 pl-2 border-l border-[#E5ECEA] dark:border-[#243B36] space-y-0.5 max-h-40 overflow-y-auto">
                          {otherCategories.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setMenuOpen(false);
                                setMoveSubmenuOpen(false);
                                onMoveToCategory(bookmark.id, cat.id);
                              }}
                              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#E9F6F2] dark:hover:bg-[#173A32] hover:text-[#075B4D] dark:hover:text-[#6EE7B7] truncate"
                            >
                              {renderCategoryIcon(cat.icon, 'w-3.5 h-3.5 shrink-0', cat.color)}
                              <span className="truncate">{cat.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {!isArchivedView && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onToggleFavorite(bookmark.id);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1F3430]"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          bookmark.isFavorite ? 'text-[#F5B400] fill-[#F5B400]' : ''
                        }`}
                      />
                      <span>{bookmark.isFavorite ? 'Unfavorite' : 'Add to Favorites'}</span>
                    </button>
                  )}

                  {isArchivedView ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onRestore(bookmark.id);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#087F68] dark:text-[#34D399] hover:bg-[#E9F6F2] dark:hover:bg-[#173A32]"
                    >
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onArchive(bookmark.id);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1F3430]"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                  )}

                  <div className="my-1 border-t border-[#EDF2F1] dark:border-[#213632]" />

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(bookmark);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isArchivedView ? 'Delete Permanently' : 'Delete'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <h3
          className="text-[15px] font-semibold tracking-[-0.012em] text-[#17212B] dark:text-[#EDF4F2] leading-[1.35] line-clamp-1 group-hover:text-[#087F68] dark:group-hover:text-[#6EE7B7] transition-colors duration-200"
          title={`${bookmark.title} — ${bookmark.domain}`}
        >
          {bookmark.title}
        </h3>
        <p className="mt-1.5 text-[12.5px] font-normal text-[#60727C] dark:text-[#8DA39D] leading-[1.52] line-clamp-2 min-h-[2.95em]">
          {bookmark.description || bookmark.domain}
        </p>
      </div>

      {/* Bottom Row: Subtle Hairline + Tag Badge(s) + External Open Icon */}
      <div className="mt-3.5 pt-2.5 border-t border-[#F0F4F3] dark:border-[#1B2C29] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
          {bookmark.tags.length > 0 ? (
            bookmark.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className={`inline-flex items-center px-2 py-[3px] rounded-md text-[11px] font-medium tracking-[0.005em] whitespace-nowrap truncate max-w-[112px] ${getTagStyle(
                  tag
                )}`}
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-[11px] font-medium text-[#8B9BA3] dark:text-[#6A817B] truncate">
              {bookmark.domain}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openUrl(true);
          }}
          title={`Open ${bookmark.domain} in new tab`}
          aria-label={`Open ${bookmark.title} in new tab`}
          className="p-1 rounded-md text-[#7B8D95] dark:text-[#7D958F] opacity-65 group-hover:opacity-100 hover:!text-[#087F68] dark:hover:!text-[#6EE7B7] hover:bg-[#ECF6F3] dark:hover:bg-[#17352E] transition-all duration-200 shrink-0"
        >
          <ExternalLink className="w-[13.5px] h-[13.5px]" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
