import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { findDuplicateBookmark } from '../services/bookmarkService';
import { sortCategories } from '../services/categoryService';
import { getFallbackInitial, getFaviconUrl } from '../services/faviconService';
import { loadData, saveData } from '../services/storageService';
import type { Bookmark, BookmarklyData, Category } from '../types';
import { BookmarklyLogo, getBuiltInBrandLogo, getTagStyle } from '../utils/icons';
import { extractDomain, generateId, normalizeUrl, sanitizeText } from '../utils/url';
import { UNCATEGORIZED_ID } from '../data/defaults';

interface PopupAppProps {
  embedded?: boolean;
  onSaved?: () => void;
  onClose?: () => void;
}

export function PopupApp({ embedded = false, onSaved, onClose }: PopupAppProps) {
  const [data, setData] = useState<BookmarklyData | null>(null);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [favicon, setFavicon] = useState('');
  const [categoryId, setCategoryId] = useState('development');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    loadData().then((loaded) => {
      setData(loaded);
      setCategoryId(loaded.settings.defaultCategoryId || 'development');

      const root = document.documentElement;
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      const shouldBeDark =
        loaded.settings.theme === 'dark' ||
        (loaded.settings.theme === 'system' && prefersDark);
      if (!embedded) {
        root.classList.toggle('dark', shouldBeDark);
      }
    });

    // Populate active Chrome tab when running as Chrome Extension
    if (typeof chrome !== 'undefined' && chrome.tabs?.query) {
      chrome.tabs
        .query({ active: true, currentWindow: true })
        .then((tabs) => {
          const active = tabs?.[0];
          if (active?.url && /^https?:\/\//i.test(active.url)) {
            setUrl(active.url);
            setTitle(active.title || extractDomain(active.url));
            setFavicon(active.favIconUrl || getFaviconUrl(active.url, 64));
          }
        })
        .catch(() => {
          // Ignore when outside Chrome tab context
        });
    } else if (embedded) {
      // Friendly prefill using current page when previewing popup in browser
      const href = window.location.href;
      if (/^https?:\/\//i.test(href)) {
        setUrl(href);
        setTitle(document.title || 'Nuvmark');
      }
    }
  }, [embedded]);

  const categories: Category[] = data ? sortCategories(data.categories) : [];
  const normalized = normalizeUrl(url);
  const domain = normalized ? extractDomain(normalized) : '';
  const duplicate =
    data && data.settings.enableDuplicateDetection && normalized
      ? findDuplicateBookmark(data.bookmarks, normalized)
      : undefined;
  const builtInLogo = domain ? getBuiltInBrandLogo(domain) : null;

  const handleAddTag = (raw: string) => {
    const clean = raw.replace(/,/g, '').trim().slice(0, 28);
    if (!clean || tags.length >= 6) return;
    if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const handleUseCurrentPage = async () => {
    if (typeof chrome !== 'undefined' && chrome.tabs?.query) {
      try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const tab = tabs?.[0];
        if (tab?.url && /^https?:\/\//i.test(tab.url)) {
          setUrl(tab.url);
          setTitle(tab.title || extractDomain(tab.url));
          setFavicon(tab.favIconUrl || getFaviconUrl(tab.url, 64));
          setImgError(false);
          setError('');
          return;
        }
      } catch {
        // Fallback below
      }
    }
    setUrl(window.location.href);
    setTitle(document.title || 'Current Page');
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;

    const validUrl = normalizeUrl(url);
    if (!validUrl) {
      setError('Enter a valid http(s) website URL.');
      return;
    }

    const finalTags = tagInput.trim()
      ? Array.from(new Set([...tags, tagInput.trim().replace(/,/g, '').slice(0, 28)]))
      : tags;

    const targetCatId = data.categories.some((c) => c.id === categoryId)
      ? categoryId
      : UNCATEGORIZED_ID;

    const maxOrder = data.bookmarks
      .filter((b) => b.categoryId === targetCatId && !b.isArchived)
      .reduce((m, b) => Math.max(m, b.sortOrder), -1);

    const now = Date.now();
    const bm: Bookmark = {
      id: generateId('bm'),
      title: sanitizeText(title || extractDomain(validUrl), 100) || extractDomain(validUrl),
      url: validUrl,
      domain: extractDomain(validUrl),
      description: sanitizeText(description, 240),
      favicon: favicon || getFaviconUrl(validUrl, 64),
      categoryId: targetCatId,
      tags: finalTags,
      isFavorite,
      isArchived: false,
      visitCount: 0,
      createdAt: now,
      updatedAt: now,
      lastVisitedAt: null,
      sortOrder: maxOrder + 1,
    };

    const next: BookmarklyData = {
      ...data,
      bookmarks: [...data.bookmarks, bm],
      lastUpdated: now,
    };

    try {
      await saveData(next);
      setData(next);
      setSavedSuccess(true);
      window.dispatchEvent(new Event('bookmarkly-local-sync'));
      onSaved?.();
    } catch {
      setError('Could not save bookmark to local storage.');
    }
  };

  const openDashboard = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs?.create && chrome.runtime?.getURL) {
      chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
    } else if (onClose) {
      onClose();
    } else {
      window.open('index.html', '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="w-[380px] max-w-full bg-[#F2F7F7] dark:bg-[#0C1514] text-[#17212B] dark:text-[#F0F6F5] p-4 rounded-2xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <BookmarklyLogo className="w-8 h-8 shrink-0" />
          <div>
            <h1 className="text-[15.5px] font-bold leading-tight">Nuvmark</h1>
            <p className="text-[11px] text-[#64748B] dark:text-[#92A8A3]">Quick Save Popup</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openDashboard}
            title="Open Nuvmark Dashboard"
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#13201E] border border-[#DCE6E3] dark:border-[#243B36] text-[12px] font-semibold text-[#087F68] dark:text-[#34D399] hover:bg-[#E9F6F2] inline-flex items-center gap-1"
          >
            <span>Dashboard</span>
            <ExternalLink className="w-3 h-3" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close popup preview"
              className="p-1.5 rounded-lg text-[#64748B] hover:bg-white dark:hover:bg-[#13201E]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {savedSuccess ? (
        <div className="rounded-2xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] p-6 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#DDF5EC] dark:bg-[#143730] text-[#087F68] dark:text-[#34D399] flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-[16px] font-bold">Saved to Nuvmark!</h2>
          <p className="mt-1 text-[12.5px] text-[#64748B] dark:text-[#92A8A3] truncate">
            {title || domain}
          </p>
          <div className="mt-4 flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => {
                setSavedSuccess(false);
                setDescription('');
                setTags([]);
              }}
              className="h-9 px-4 rounded-xl border border-[#DCE6E3] dark:border-[#243B36] text-[12.5px] font-semibold"
            >
              Save Another
            </button>
            <button
              type="button"
              onClick={openDashboard}
              className="h-9 px-4 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[12.5px] font-semibold"
            >
              Open Dashboard
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] p-4 space-y-3 shadow-sm"
        >
          {/* Current Page Prefill Button */}
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#E5ECEA] dark:border-[#223834]">
            <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#223834] flex items-center justify-center shrink-0 overflow-hidden">
              {builtInLogo ? (
                <div className="scale-[0.65] flex items-center justify-center">{builtInLogo}</div>
              ) : favicon && !imgError ? (
                <img
                  src={favicon}
                  alt="Page icon"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-5 h-5 object-contain"
                />
              ) : domain ? (
                <span className="text-[13px] font-bold text-[#087F68]">
                  {getFallbackInitial(title, domain)}
                </span>
              ) : (
                <Globe className="w-4 h-4 text-[#94A3B8]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-bold truncate">{title || domain || 'Active Tab'}</p>
              <p className="text-[11px] text-[#64748B] dark:text-[#92A8A3] truncate">
                {domain || 'Click to capture active tab'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseCurrentPage}
              className="px-2.5 py-1 rounded-lg bg-[#DDF5EC] dark:bg-[#143730] text-[#075B4D] dark:text-[#6EE7B7] text-[11px] font-bold whitespace-nowrap hover:bg-[#C6EFE0]"
            >
              Add Current Page
            </button>
          </div>

          {duplicate && (
            <div className="flex items-start gap-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-[11.5px] text-amber-800 dark:text-amber-200">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
              <span>Already saved as <strong>{duplicate.title}</strong>.</span>
            </div>
          )}

          <div>
            <label className="block text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1">
              URL
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError('');
              }}
              placeholder="https://example.com"
              className="w-full h-9 px-3 rounded-lg bg-[#F8FBFA] dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#243B36] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
            />
            {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Website title"
              className="w-full h-9 px-3 rounded-lg bg-[#F8FBFA] dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#243B36] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F8FBFA] dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#243B36] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1">
              Tags
            </label>
            <div className="min-h-[36px] flex flex-wrap items-center gap-1 px-2 py-1 rounded-lg bg-[#F8FBFA] dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#243B36]">
              {tags.map((t) => (
                <span
                  key={t}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${getTagStyle(
                    t
                  )}`}
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((item) => item !== t))}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    handleAddTag(tagInput);
                  }
                }}
                placeholder={tags.length === 0 ? 'Add tag & press Enter' : ''}
                className="flex-1 min-w-[80px] bg-transparent text-[12px] focus:outline-none"
              />
              {tagInput.trim() && (
                <button
                  type="button"
                  onClick={() => handleAddTag(tagInput)}
                  className="text-[#087F68]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <label className="flex items-center gap-2 text-[12.5px] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="w-4 h-4 accent-[#087F68]"
            />
            <Star
              className={`w-3.5 h-3.5 ${
                isFavorite ? 'text-[#F5B400] fill-[#F5B400]' : 'text-[#94A3B8]'
              }`}
            />
            <span>Add to Favorites</span>
          </label>

          <button
            type="submit"
            className="w-full h-10 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[13.5px] font-semibold shadow-sm shadow-[#087F68]/25 transition-colors"
          >
            Save Bookmark
          </button>
        </form>
      )}
    </div>
  );
}
