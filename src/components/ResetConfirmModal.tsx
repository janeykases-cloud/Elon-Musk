import { useEffect } from "react";
import { RotateCcw, X } from "lucide-react";

interface ResetConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ResetConfirmModal({ isOpen, onConfirm, onClose }: ResetConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#243759] bg-[#0D1526] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1A2945] px-6 py-4">
          <h2 id="reset-modal-title" className="text-base font-bold text-white">
            確定要重新開始採訪嗎？
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="取消重新開始"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-300 hover:bg-[#162440] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5 text-sm leading-relaxed text-slate-300">
          這會清除目前的跨時空對話與課堂筆記，讓你展開一場全新的採訪。如果還想保留紀錄，建議先點選「匯出成果」保存喔！
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#1A2945] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-[#243759] bg-[#111C33] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#162440]"
          >
            先保留紀錄
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>確定重新開始</span>
          </button>
        </div>
      </div>
    </div>
  );
}
