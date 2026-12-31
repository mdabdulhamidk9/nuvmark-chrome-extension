import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  ExternalLink,
  Keyboard,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onOpenAddBookmark: () => void;
  onOpenSettings: () => void;
  onExportJson: () => void;
  onOpenPopupPreview: () => void;
  onOpenMobileMenu: () => void;
  userName: string;
}

export function Header({
  searchQuery,
  onSearchChange,
  searchInputRef,
  theme,
  onThemeChange,
  onOpenAddBookmark,
  onOpenSettings,
  onExportJson,
  onOpenPopupPreview,
  onOpenMobileMenu,
  userName,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const initials = (userName || 'BL')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="relative z-30 shrink-0 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-4 mb-6">
      {/* Left: Mobile Drawer Button + Search Bar */}
      <div className="flex items-center gap-2.5 flex-1 min-w-[220px] max-w-[600px]">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden h-11 w-11 shrink-0 rounded-2xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] flex items-center justify-center text-[#17212B] dark:text-[#F0F6F5] bookmarkly-search-shadow hover:border-[#087F68]/40 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative flex-1">
          <Search
            className="w-[18px] h-[18px] text-[#64748B] dark:text-[#92A8A3] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2.2}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search your bookmarks..."
            aria-label="Search bookmarks"
            className="w-full h-11 pl-11 pr-20 rounded-2xl bg-white/95 dark:bg-[#13201E]/95 border border-[#E5ECEA] dark:border-[#203430] text-[14px] text-[#17212B] dark:text-[#F0F6F5] placeholder-[#7B8B94] dark:placeholder-[#6B827C] bookmarkly-search-shadow focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68] transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#64748B] hover:text-[#17212B] dark:hover:text-[#F0F6F5] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-[#F1F5F4] dark:bg-[#1C2F2B] border border-[#E3ECE9] dark:border-[#29423D] text-[11.5px] font-semibold text-[#64748B] dark:text-[#92A8A3] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none whitespace-nowrap">
              Ctrl + K
            </kbd>
          )}
        </div>
      </div>

      {/* Right: Theme Switch + Add Bookmark CTA + Profile Menu */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 ml-auto">
        {/* Segmented Light / Dark Toggle */}
        <div
          className="flex items-center p-1 rounded-full bg-white/90 dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] bookmarkly-search-shadow"
          role="group"
          aria-label="Color theme"
        >
          <button
            type="button"
            onClick={() => onThemeChange('light')}
            title="Light mode"
            aria-label="Switch to light mode"
            aria-pressed={!isDark}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
              !isDark
                ? 'bg-[#FFF5D6] text-[#E39D00] shadow-sm'
                : 'text-[#64748B] hover:text-[#F0F6F5]'
            }`}
          >
            <Sun className="w-[17px] h-[17px]" strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={() => onThemeChange('dark')}
            title="Dark mode"
            aria-label="Switch to dark mode"
            aria-pressed={isDark}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
              isDark
                ? 'bg-[#1D3530] text-[#E2F4EE] shadow-sm'
                : 'text-[#334155] hover:text-[#087F68]'
            }`}
          >
            <Moon className="w-[16px] h-[16px]" strokeWidth={2.2} />
          </button>
        </div>

        {/* Primary Add Bookmark Button */}
        <button
          type="button"
          onClick={onOpenAddBookmark}
          className="h-11 px-4 sm:px-5 rounded-2xl bg-[#087F68] hover:bg-[#075B4D] active:scale-[0.98] text-white text-[14px] font-semibold flex items-center gap-2 shadow-sm shadow-[#087F68]/25 transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] focus-visible:ring-offset-2"
        >
          <Plus className="w-[18px] h-[18px]" strokeWidth={2.4} />
          <span>Add Bookmark</span>
        </button>

        {/* Profile / Quick Actions Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Open profile and quick actions menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-white/80 dark:bg-[#13201E]/90 border border-[#E5ECEA] dark:border-[#203430] hover:border-[#087F68]/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68]"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#087F68] to-[#0D9488] text-white flex items-center justify-center text-[12px] font-bold tracking-wide select-none">
              {initials}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B] dark:text-[#92A8A3]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] shadow-xl shadow-[#0C1D1A]/10 dark:shadow-black/50 p-1.5 z-50 animate-modal-in">
              <div className="px-3 py-2 border-b border-[#EDF2F1] dark:border-[#1E312E] mb-1">
                <p className="text-[13px] font-bold text-[#17212B] dark:text-[#F0F6F5] truncate">
                  {userName || 'Nuvmark Workspace'}
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#92A8A3]">
                  Local Chrome Storage
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPopupPreview();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#087F68] dark:text-[#34D399]" />
                <span>Extension Popup Preview</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onExportJson();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
              >
                <Download className="w-4 h-4 text-[#64748B] dark:text-[#92A8A3]" />
                <span>Quick Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setShortcutsOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
              >
                <Keyboard className="w-4 h-4 text-[#64748B] dark:text-[#92A8A3]" />
                <span>Keyboard Shortcuts</span>
              </button>
              <div className="my-1 border-t border-[#EDF2F1] dark:border-[#1E312E]" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSettings();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
              >
                <Settings className="w-4 h-4 text-[#64748B] dark:text-[#92A8A3]" />
                <span>Settings</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Keyboard Shortcuts Modal */}
      {shortcutsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1D1A]/35 backdrop-blur-[2px]"
          onClick={() => setShortcutsOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] shadow-2xl p-5 animate-modal-in"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-title"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 id="shortcuts-title" className="text-[16px] font-bold text-[#17212B] dark:text-[#F0F6F5]">
                Keyboard Shortcuts
              </h3>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                aria-label="Close shortcuts"
                className="p-1 rounded-lg text-[#64748B] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-[13.5px]">
              <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F4] dark:border-[#1E312E]">
                <span className="text-[#475569] dark:text-[#CBD5E1]">Focus bookmark search</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[#F2F7F7] dark:bg-[#1C2F2B] border border-[#E5ECEA] dark:border-[#29423D] text-[12px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Ctrl + K
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F4] dark:border-[#1E312E]">
                <span className="text-[#475569] dark:text-[#CBD5E1]">Add new bookmark</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[#F2F7F7] dark:bg-[#1C2F2B] border border-[#E5ECEA] dark:border-[#29423D] text-[12px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Alt + N
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#475569] dark:text-[#CBD5E1]">Close modal / clear search</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[#F2F7F7] dark:bg-[#1C2F2B] border border-[#E5ECEA] dark:border-[#29423D] text-[12px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Esc
                </kbd>
              </div>
            </div>
            <p className="mt-4 text-[11.5px] text-[#64748B] dark:text-[#92A8A3] leading-relaxed">
              Alt + N is used alongside Ctrl + K so it does not conflict with Chrome&apos;s built-in New Window shortcut.
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
