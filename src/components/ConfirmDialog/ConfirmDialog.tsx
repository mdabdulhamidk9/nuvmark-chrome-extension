import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  isDestructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1D1A]/40 backdrop-blur-[3px]"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-[400px] rounded-[24px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] shadow-2xl p-6 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isDestructive
                  ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                  : 'bg-[#E6F5F0] dark:bg-[#143730] text-[#087F68] dark:text-[#34D399]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3
              id="confirm-dialog-title"
              className="text-[16.5px] font-bold text-[#17212B] dark:text-[#F0F6F5]"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="p-1 rounded-lg text-[#64748B] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[13.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed mb-5">
          {description}
        </p>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-4 rounded-xl border border-[#DCE6E3] dark:border-[#253D38] text-[13.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F2F7F7] dark:hover:bg-[#1C2F2B]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className={`h-10 px-5 rounded-xl text-white text-[13.5px] font-semibold shadow-sm ${
              isDestructive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#087F68] hover:bg-[#075B4D]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
