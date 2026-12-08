import { useEffect } from "react";
import { ShieldCheck, Volume2, X } from "lucide-react";
import type { ClassroomSettings, FontScale, VoiceOption } from "../types";

interface ClassroomSettingsModalProps {
  isOpen: boolean;
  settings: ClassroomSettings;
  onUpdateSettings: (next: Partial<ClassroomSettings>) => void;
  onClose: () => void;
}

const FONT_SCALE_OPTIONS: Array<{ value: FontScale; label: string }> = [
  { value: "standard", label: "標準字體" },
  { value: "large", label: "放大字體" },
  { value: "xlarge", label: "特大字體" },
];

const SPEED_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0.85, label: "0.85x 慢速學習" },
  { value: 1.0, label: "1.0x 標準語速" },
  { value: 1.15, label: "1.15x 流暢語速" },
];

const VOICE_OPTIONS: Array<{ value: VoiceOption; label: string; desc: string }> = [
  { value: "Charon", label: "沉穩導師聲線", desc: "溫和清晰，適合國小課堂朗讀" },
  { value: "Fenrir", label: "熱血探索聲線", desc: "充滿活力，適合太空冒險情境" },
];

export function ClassroomSettingsModal({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
}: ClassroomSettingsModalProps) {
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
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#243759] bg-[#0D1526] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1A2945] px-6 py-4">
          <h2 id="settings-modal-title" className="text-lg font-bold text-white">
            課堂與無障礙設定
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉設定視窗"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-[#162440] hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-6 overflow-y-auto px-6 py-5">
          {/* UDL Font Size */}
          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-slate-100">閱讀字體大小（UDL 無障礙調整）</p>
            <div className="grid grid-cols-3 gap-2">
              {FONT_SCALE_OPTIONS.map((opt) => {
                const active = settings.fontScale === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ fontScale: opt.value })}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "border-sky-400 bg-sky-500/20 text-sky-100"
                        : "border-[#243759] bg-[#111C33] text-slate-300 hover:border-sky-400/50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Auto-Play */}
          <div className="flex items-center justify-between gap-4 border-t border-[#1A2945] pt-5">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Volume2 className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                <span>回覆完成時自動語音朗讀</span>
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                開啟後，馬斯克每次回覆完成會自動播放語音，營造採訪臨場感。
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoPlayVoice}
              onClick={() => onUpdateSettings({ autoPlayVoice: !settings.autoPlayVoice })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                settings.autoPlayVoice
                  ? "border-sky-400 bg-sky-500"
                  : "border-[#2A406B] bg-[#070C18]"
              }`}
            >
              <span className="sr-only">切換自動語音朗讀</span>
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                  settings.autoPlayVoice ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Speech Playback Speed */}
          <div className="space-y-2.5 border-t border-[#1A2945] pt-5">
            <p className="text-sm font-semibold text-slate-100">語音播放速度</p>
            <div className="grid grid-cols-3 gap-2">
              {SPEED_OPTIONS.map((opt) => {
                const active = settings.playbackRate === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ playbackRate: opt.value })}
                    className={`min-h-[42px] rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                      active
                        ? "border-sky-400 bg-sky-500/20 text-sky-100"
                        : "border-[#243759] bg-[#111C33] text-slate-300 hover:border-sky-400/50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Style */}
          <div className="space-y-2.5 border-t border-[#1A2945] pt-5">
            <p className="text-sm font-semibold text-slate-100">馬斯克語音風格</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {VOICE_OPTIONS.map((opt) => {
                const active = settings.voiceName === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ voiceName: opt.value })}
                    className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                      active
                        ? "border-sky-400 bg-sky-500/20"
                        : "border-[#243759] bg-[#111C33] hover:border-sky-400/50"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-100">{opt.label}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Server-Managed AI & Privacy Info */}
          <div className="rounded-xl border border-[#1E2E4D] bg-[#091020] p-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <div className="space-y-1 text-xs leading-relaxed text-slate-300">
                <p className="font-semibold text-slate-100">安全連線與課堂隱私保護</p>
                <p>
                  本 APP 的 Gemini 對話與語音朗讀服務已由後端系統環境安全自動連線，課堂中不需學生手動輸入金鑰。所有學生上傳的圖片與錄音僅用於當次分析，不會公開或留存。
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#1A2945] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
          >
            完成設定
          </button>
        </div>
      </div>
    </div>
  );
}
