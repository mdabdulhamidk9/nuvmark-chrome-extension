import { PopupApp } from '../../popup/PopupApp';

interface PopupPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PopupPreviewModal({ isOpen, onClose }: PopupPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1D1A]/40 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="shadow-2xl rounded-2xl overflow-hidden animate-modal-in border border-[#E5ECEA] dark:border-[#203430]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Chrome Extension Popup Preview"
      >
        <PopupApp embedded onClose={onClose} />
      </div>
    </div>
  );
}
