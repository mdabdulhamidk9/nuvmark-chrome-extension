import React, { useEffect, useState } from 'react';
import { AlertTriangle, Globe, Plus, Sparkles, Star, X } from 'lucide-react';
import type { BookmarkInput } from '../../hooks/useBookmarklyStore';
import { detectUrlMetadata } from '../../services/metadataService';
import { getFallbackInitial } from '../../services/faviconService';
import type { Bookmark, Category } from '../../types';
import { getBuiltInBrandLogo, getTagStyle } from '../../utils/icons';
import { extractDomain, normalizeUrl } from '../../utils/url';

interface BookmarkModalProps {
  isOpen: boolean;
  editingBookmark?: Bookmark | null;
  defaultCategoryId: string;
  categories: Category[];
  onClose: () => void;
  onSave: (input: BookmarkInput, editingId?: string) => Promise<boolean>;
  checkDuplicate: (url: string, excludeId?: string) => Bookmark | undefined;
}

export function BookmarkModal({
  isOpen,
  editingBookmark,
  defaultCategoryId,
  categories,
  onClose,
  onSave,
  checkDuplicate,
}: BookmarkModalProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [favicon, setFavicon] = useState('');
  const [error, setError] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingBookmark) {
      setUrl(editingBookmark.url);
      setTitle(editingBookmark.title);
      setDescription(editingBookmark.description);
      setCategoryId(editingBookmark.categoryId);
      setTags([...editingBookmark.tags]);
      setIsFavorite(editingBookmark.isFavorite);
      setFavicon(editingBookmark.favicon);
    } else {
      setUrl('');
      setTitle('');
      setDescription('');
      setCategoryId(defaultCategoryId);
      setTags([]);
      setIsFavorite(false);
      setFavicon('');
    }
    setTagInput('');
    setError('');
    setImgError(false);
  }, [isOpen, editingBookmark, defaultCategoryId]);

  if (!isOpen) return null;

  const normalizedPreview = normalizeUrl(url);
  const previewDomain = normalizedPreview ? extractDomain(normalizedPreview) : '';
  const duplicate = normalizedPreview
    ? checkDuplicate(normalizedPreview, editingBookmark?.id)
    : undefined;
  const builtInLogo = previewDomain ? getBuiltInBrandLogo(previewDomain) : null;

  const handleDetectMetadata = async (rawUrl: string) => {
    const normalized = normalizeUrl(rawUrl);
    if (!normalized) return;
    setDetecting(true);
    try {
      const meta = await detectUrlMetadata(normalized);
      if (meta) {
        if (!title.trim()) setTitle(meta.title);
        if (!description.trim() && meta.description) setDescription(meta.description);
        setFavicon(meta.favicon);
        setImgError(false);
        if (tags.length === 0 && meta.suggestedTag) {
          setTags([meta.suggestedTag]);
        }
      }
    } finally {
      setDetecting(false);
    }
  };

  const handleAddTag = (raw: string) => {
    const clean = raw.replace(/,/g, '').trim().slice(0, 28);
    if (!clean) return;
    if (tags.length >= 8) return;
    if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(tagInput);
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUrl(url);
    if (!normalized) {
      setError('Please enter a valid website URL (e.g., https://github.com).');
      return;
    }

    const pendingTag = tagInput.trim();
    const finalTags = pendingTag
      ? Array.from(new Set([...tags, pendingTag.replace(/,/g, '').slice(0, 28)]))
      : tags;

    setSubmitting(true);
    setError('');
    try {
      const ok = await onSave(
        {
          url: normalized,
          title: title.trim() || extractDomain(normalized),
          description: description.trim(),
          categoryId,
          tags: finalTags,
          isFavorite,
          favicon,
        },
        editingBookmark?.id
      );
      if (ok) {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1D1A]/40 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[500px] rounded-[24px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] shadow-2xl shadow-[#0C1D1A]/20 overflow-hidden animate-modal-in max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookmark-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF2F1] dark:border-[#1E312E]">
          <div>
            <h2
              id="bookmark-modal-title"
              className="text-[18px] font-bold text-[#17212B] dark:text-[#F0F6F5]"
            >
              {editingBookmark ? 'Edit Bookmark' : 'Add Bookmark'}
            </h2>
            <p className="text-[12.5px] text-[#64748B] dark:text-[#92A8A3]">
              {editingBookmark
                ? 'Update details, category, or tags.'
                : 'Save a website to your organized dashboard.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-[#64748B] hover:text-[#17212B] dark:hover:text-[#F0F6F5] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {/* Live Preview Banner when valid URL */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#E5ECEA] dark:border-[#223834]">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#223834] flex items-center justify-center shrink-0 overflow-hidden">
              {builtInLogo ? (
                <div className="scale-75 flex items-center justify-center">{builtInLogo}</div>
              ) : favicon && !imgError ? (
                <img
                  src={favicon}
                  alt="Favicon preview"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-6 h-6 object-contain"
                />
              ) : previewDomain ? (
                <span className="font-bold text-[15px] text-[#087F68] dark:text-[#34D399]">
                  {getFallbackInitial(title, previewDomain)}
                </span>
              ) : (
                <Globe className="w-5 h-5 text-[#94A3B8]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-bold text-[#17212B] dark:text-[#F0F6F5] truncate">
                {title || previewDomain || 'Website preview'}
              </p>
              <p className="text-[12px] text-[#64748B] dark:text-[#92A8A3] truncate">
                {previewDomain || 'Enter a URL to automatically detect details'}
              </p>
            </div>
            {normalizedPreview && (
              <button
                type="button"
                onClick={() => handleDetectMetadata(url)}
                disabled={detecting}
                className="px-2.5 py-1.5 rounded-xl text-[12px] font-semibold bg-white dark:bg-[#13201E] border border-[#DDE7E4] dark:border-[#26403B] text-[#087F68] dark:text-[#34D399] hover:bg-[#E9F6F2] dark:hover:bg-[#1B3A33] inline-flex items-center gap-1 shrink-0 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{detecting ? 'Detecting...' : 'Auto-fill'}</span>
              </button>
            )}
          </div>

          {/* URL Field */}
          <div>
            <label
              htmlFor="bm-url"
              className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Website URL <span className="text-red-500">*</span>
            </label>
            <input
              id="bm-url"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError('');
              }}
              onBlur={() => {
                if (url.trim() && !editingBookmark) {
                  handleDetectMetadata(url);
                }
              }}
              placeholder="https://example.com"
              autoFocus
              required
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#253D38] text-[14px] text-[#17212B] dark:text-[#F0F6F5] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
            />
            {error && <p className="mt-1.5 text-[12px] text-red-600 dark:text-red-400">{error}</p>}
            {duplicate && (
              <div className="mt-2 flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-[12px] text-amber-800 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  This URL is already saved as <strong>{duplicate.title}</strong>
                  {duplicate.isArchived ? ' (in Archived)' : ''}. You can still save a copy if needed.
                </span>
              </div>
            )}
          </div>

          {/* Title Field */}
          <div>
            <label
              htmlFor="bm-title"
              className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Website Title
            </label>
            <input
              id="bm-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., GitHub"
              maxLength={100}
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#253D38] text-[14px] text-[#17212B] dark:text-[#F0F6F5] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="bm-desc"
              className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="bm-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief note about this website..."
              maxLength={240}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#253D38] text-[14px] text-[#17212B] dark:text-[#F0F6F5] placeholder-[#94A3B8] resize-none focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
            />
          </div>

          {/* Category + Favorite Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label
                htmlFor="bm-cat"
                className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
              >
                Category
              </label>
              <select
                id="bm-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#253D38] text-[14px] text-[#17212B] dark:text-[#F0F6F5] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="h-11 px-3.5 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] bg-[#F8FBFA] dark:bg-[#172724] flex items-center gap-2.5 cursor-pointer hover:border-[#087F68]/50 transition-colors select-none">
              <input
                type="checkbox"
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
                className="w-4 h-4 rounded accent-[#087F68]"
              />
              <Star
                className={`w-4 h-4 ${
                  isFavorite ? 'text-[#F5B400] fill-[#F5B400]' : 'text-[#94A3B8]'
                }`}
              />
              <span className="text-[13.5px] font-medium text-[#17212B] dark:text-[#F0F6F5]">
                Mark as Favorite
              </span>
            </label>
          </div>

          {/* Tags Input */}
          <div>
            <label
              htmlFor="bm-tags"
              className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Tags <span className="font-normal text-[#94A3B8]">(press Enter to add)</span>
            </label>
            <div className="min-h-[44px] flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#253D38] focus-within:ring-2 focus-within:ring-[#087F68]/30 focus-within:border-[#087F68]">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[12px] font-semibold ${getTagStyle(
                    tag
                  )}`}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    aria-label={`Remove tag ${tag}`}
                    className="hover:opacity-70"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                id="bm-tags"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder={tags.length === 0 ? 'Code, Docs, Tools...' : ''}
                className="flex-1 min-w-[100px] bg-transparent text-[13.5px] text-[#17212B] dark:text-[#F0F6F5] placeholder-[#94A3B8] focus:outline-none py-0.5"
              />
              {tagInput.trim() && (
                <button
                  type="button"
                  onClick={() => handleAddTag(tagInput)}
                  aria-label="Add tag"
                  className="p-1 rounded-md text-[#087F68] hover:bg-[#E9F6F2] dark:hover:bg-[#173A32]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] text-[14px] font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-11 px-6 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[14px] font-semibold shadow-sm shadow-[#087F68]/25 transition-all disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : editingBookmark
                ? 'Save Changes'
                : 'Save Bookmark'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
