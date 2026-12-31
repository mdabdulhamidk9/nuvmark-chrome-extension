import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-[60] flex flex-col gap-2 pointer-events-none max-w-[92vw] sm:max-w-sm"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-lg text-[13.5px] font-medium animate-toast-in ${
            toast.type === 'error'
              ? 'bg-red-50 dark:bg-[#2E1518] border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-200'
              : toast.type === 'info'
              ? 'bg-white dark:bg-[#162623] border-[#DCE6E3] dark:border-[#243B36] text-[#17212B] dark:text-[#F0F6F5]'
              : 'bg-[#075B4D] dark:bg-[#0E6A58] border-[#064E42] text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 shrink-0 text-[#087F68] dark:text-[#34D399]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#A7F3D0]" />
          )}
          <span className="flex-1 truncate">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="p-0.5 rounded-md opacity-70 hover:opacity-100 transition-opacity"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
