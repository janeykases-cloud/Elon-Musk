import { useEffect, useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";

interface ExportModalProps {
  isOpen: boolean;
  studentName: string;
  onChangeStudentName: (name: string) => void;
  exportText: string;
  onCopy: () => Promise<boolean>;
  onDownload: () => void;
  onClose: () => void;
}

export function ExportModal({
  isOpen,
  studentName,
  onChangeStudentName,
  exportText,
  onCopy,
  onDownload,
  onClose,
}: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    const ok = await onCopy();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#243759] bg-[#0D1526] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1A2945] px-6 py-4">
          <h2 id="export-modal-title" className="text-lg font-bold text-white">
            匯出／複製採訪成果
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉匯出視窗"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-[#162440] hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="export-student-name" className="block text-sm font-medium text-slate-200">
              小小記者姓名／班級（選填，僅寫入匯出檔案，不上傳網路）
            </label>
            <input
              id="export-student-name"
              type="text"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              placeholder="例如：五年甲班 王小明"
              className="mt-2 w-full rounded-xl border border-[#243759] bg-[#070C18] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400">成果預覽</p>
            <pre className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#1E2E4D] bg-[#070C18] p-4 font-sans text-xs leading-relaxed text-slate-200 sm:text-sm">
              {exportText}
            </pre>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#1A2945] px-6 py-4">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-sm font-medium text-sky-200 transition-colors hover:bg-sky-500/25"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>已複製到剪貼簿</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>一鍵複製內容</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownload}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>下載學習單 (.txt)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
