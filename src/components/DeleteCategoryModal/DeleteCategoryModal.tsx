import React, { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { DeleteCategoryStrategy } from '../../services/categoryService';
import type { Category } from '../../types';

interface DeleteCategoryModalProps {
  category: Category | null;
  bookmarkCount: number;
  otherCategories: Category[];
  onClose: () => void;
  onConfirm: (categoryId: string, strategy: DeleteCategoryStrategy) => void;
}

export function DeleteCategoryModal({
  category,
  bookmarkCount,
  otherCategories,
  onClose,
  onConfirm,
}: DeleteCategoryModalProps) {
  const [choice, setChoice] = useState<'move' | 'uncategorized' | 'delete-bookmarks'>('uncategorized');
  const [targetCatId, setTargetCatId] = useState('');

  useEffect(() => {
    if (!category) return;
    const firstNonSystem = otherCategories.find((c) => !c.isSystem);
    if (firstNonSystem) {
      setTargetCatId(firstNonSystem.id);
      setChoice('move');
    } else {
      setTargetCatId('');
      setChoice('uncategorized');
    }
  }, [category, otherCategories]);

  if (!category) return null;

  const selectableCats = otherCategories.filter((c) => !c.isSystem);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bookmarkCount === 0 || choice === 'uncategorized') {
      onConfirm(category.id, { action: 'uncategorized' });
    } else if (choice === 'move' && targetCatId) {
      onConfirm(category.id, { action: 'move', targetCategoryId: targetCatId });
    } else {
      onConfirm(category.id, { action: 'delete-bookmarks' });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1D1A]/40 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-[24px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="del-cat-title"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF2F1] dark:border-[#1E312E]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2
              id="del-cat-title"
              className="text-[17px] font-bold text-[#17212B] dark:text-[#F0F6F5]"
            >
              Delete &ldquo;{category.name}&rdquo;?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {bookmarkCount === 0 ? (
            <p className="text-[14px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              This category has no bookmarks. Are you sure you want to remove it?
            </p>
          ) : (
            <>
              <p className="text-[13.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                This category contains <strong>{bookmarkCount}</strong>{' '}
                {bookmarkCount === 1 ? 'bookmark' : 'bookmarks'}. Choose what should happen to them:
              </p>

              <div className="space-y-2.5">
                {selectableCats.length > 0 && (
                  <label className="block p-3 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] cursor-pointer hover:border-[#087F68]/50 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="del-strategy"
                        checked={choice === 'move'}
                        onChange={() => setChoice('move')}
                        className="accent-[#087F68]"
                      />
                      <span className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                        Move to another category
                      </span>
                    </div>
                    {choice === 'move' && (
                      <select
                        value={targetCatId}
                        onChange={(e) => setTargetCatId(e.target.value)}
                        className="mt-2.5 w-full h-10 px-3 rounded-lg bg-[#F4F8F7] dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#253D38] text-[13.5px] text-[#17212B] dark:text-[#F0F6F5] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30"
                      >
                        {selectableCats.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </label>
                )}

                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] cursor-pointer hover:border-[#087F68]/50 transition-colors">
                  <input
                    type="radio"
                    name="del-strategy"
                    checked={choice === 'uncategorized'}
                    onChange={() => setChoice('uncategorized')}
                    className="accent-[#087F68]"
                  />
                  <span className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                    Move to Uncategorized
                  </span>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] cursor-pointer hover:border-red-300 dark:hover:border-red-800 transition-colors">
                  <input
                    type="radio"
                    name="del-strategy"
                    checked={choice === 'delete-bookmarks'}
                    onChange={() => setChoice('delete-bookmarks')}
                    className="accent-red-600"
                  />
                  <span className="text-[13.5px] font-semibold text-red-600 dark:text-red-400">
                    Delete bookmarks as well
                  </span>
                </label>
              </div>
            </>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] text-[13.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[13.5px] font-semibold shadow-sm"
            >
              Delete Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
