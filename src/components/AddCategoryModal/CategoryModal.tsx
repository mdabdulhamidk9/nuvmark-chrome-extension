import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Category, CategoryIconId } from '../../types';
import {
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICON_OPTIONS,
  renderCategoryIcon,
} from '../../utils/icons';

interface CategoryModalProps {
  isOpen: boolean;
  editingCategory?: Category | null;
  onClose: () => void;
  onSave: (name: string, icon: CategoryIconId, color: string, editingId?: string) => void;
}

export function CategoryModal({
  isOpen,
  editingCategory,
  onClose,
  onSave,
}: CategoryModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<CategoryIconId>('folder');
  const [color, setColor] = useState('#087F68');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingCategory) {
      setName(editingCategory.name);
      setIcon(editingCategory.icon);
      setColor(editingCategory.color);
    } else {
      setName('');
      setIcon('folder');
      setColor('#087F68');
    }
    setError('');
  }, [isOpen, editingCategory]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a category name.');
      return;
    }
    onSave(name.trim(), icon, color, editingCategory?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1D1A]/40 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-[24px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] shadow-2xl overflow-hidden animate-modal-in max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF2F1] dark:border-[#1E312E]">
          <h2
            id="category-modal-title"
            className="text-[18px] font-bold text-[#17212B] dark:text-[#F0F6F5]"
          >
            {editingCategory ? 'Edit Category' : 'Add Category'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Live Preview */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#E5ECEA] dark:border-[#223834]">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#223834] flex items-center justify-center">
              {renderCategoryIcon(icon, 'w-5 h-5', color)}
            </div>
            <div>
              <p className="text-[14.5px] font-bold text-[#17212B] dark:text-[#F0F6F5]">
                {name.trim() || 'Category Preview'}
              </p>
              <p className="text-[12px] text-[#64748B] dark:text-[#92A8A3]">
                Sidebar & section appearance
              </p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="cat-name"
              className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Category Name <span className="text-red-500">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Research, News, Tools..."
              maxLength={48}
              autoFocus
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#253D38] text-[14px] text-[#17212B] dark:text-[#F0F6F5] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
            />
            {error && <p className="mt-1.5 text-[12px] text-red-600 dark:text-red-400">{error}</p>}
          </div>

          {/* Icon Selection */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-2">
              Category Icon
            </label>
            <div className="grid grid-cols-6 gap-2">
              {CATEGORY_ICON_OPTIONS.map((opt) => {
                const active = icon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setIcon(opt.id)}
                    title={opt.label}
                    aria-label={`Select ${opt.label} icon`}
                    aria-pressed={active}
                    className={`h-10 rounded-xl border flex items-center justify-center transition-all ${
                      active
                        ? 'bg-[#E6F5F0] dark:bg-[#143730] border-[#087F68] ring-2 ring-[#087F68]/20'
                        : 'bg-white dark:bg-[#0F1B19] border-[#E5ECEA] dark:border-[#223834] hover:border-[#087F68]/40'
                    }`}
                  >
                    {renderCategoryIcon(opt.id, 'w-[18px] h-[18px]', active ? color : undefined)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-2">
              Category Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {CATEGORY_COLOR_OPTIONS.map((swatch) => {
                const active = color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => setColor(swatch.hex)}
                    title={swatch.name}
                    aria-label={`Select ${swatch.name} color`}
                    aria-pressed={active}
                    style={{ backgroundColor: swatch.hex }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform ${
                      active ? 'scale-110 ring-2 ring-offset-2 ring-[#087F68] dark:ring-offset-[#13201E]' : 'hover:scale-105'
                    }`}
                  >
                    {active && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] text-[14px] font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-[#087F68] hover:bg-[#075B4D] text-white text-[14px] font-semibold shadow-sm shadow-[#087F68]/25"
            >
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
