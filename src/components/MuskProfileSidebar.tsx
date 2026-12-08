import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Download,
  Loader2,
  Rocket,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { INITIAL_GREETING_MESSAGE, MUSK_PORTRAIT_URL, UDL_CLASSROOM_STEPS } from "../data/curriculum";

interface MuskProfileSidebarProps {
  studentQuestionCount: number;
  hasPlayedVoice: boolean;
  hasExported: boolean;
  isGreetingLoading: boolean;
  isGreetingPlaying: boolean;
  onPlayGreeting: () => void;
  onOpenExport: () => void;
  onOpenReset: () => void;
}

export function MuskProfileSidebar({
  studentQuestionCount,
  hasPlayedVoice,
  hasExported,
  isGreetingLoading,
  isGreetingPlaying,
  onPlayGreeting,
  onOpenExport,
  onOpenReset,
}: MuskProfileSidebarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const stepDone = [
    true,
    studentQuestionCount >= 1,
    studentQuestionCount >= 1 && hasPlayedVoice,
    hasExported,
  ];

  return (
    <aside className="flex w-full flex-col gap-5 lg:w-[392px] xl:w-[424px] shrink-0">
      {/* Celebrity Cosmic Showcase Card */}
      <section className="overflow-hidden rounded-2xl border border-[#1E2E4D] bg-[#0D1526]">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#060A14]">
          {!imgFailed ? (
            <img
              src={MUSK_PORTRAIT_URL}
              alt="伊隆・馬斯克與火箭、火星、土星及地球地平線的太空背景畫面"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0F1E3A] via-[#0B1325] to-[#070B16] p-6 text-center">
              <Rocket className="h-10 w-10 text-sky-400" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-300">太空任務觀察站</p>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0D1526] to-transparent"
          />
        </div>

        <div className="space-y-4 p-5 pt-3">
          <div>
            <p className="text-xs font-medium text-sky-300">受訪名人檔案</p>
            <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white">
                伊隆・馬斯克
              </h1>
              <p className="font-display text-xs text-slate-300">Elon Reeve Musk</p>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
              <span>太空探索</span>
              <span aria-hidden="true">·</span>
              <span>永續能源</span>
              <span aria-hidden="true">·</span>
              <span>第一性原理</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-300">
            SpaceX 與 Tesla 創辦人，致力以可回收火箭、星艦與潔淨能源改善人類科技進步。歡迎向我提問！
          </p>

          <button
            type="button"
            onClick={onPlayGreeting}
            disabled={isGreetingLoading}
            className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
              isGreetingPlaying
                ? "border border-sky-400/60 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30"
                : "bg-sky-500 text-slate-950 hover:bg-sky-400 disabled:opacity-60"
            }`}
          >
            {isGreetingLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                <span>正在準備馬斯克語音…</span>
              </>
            ) : isGreetingPlaying ? (
              <>
                <Square className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
                <span>停止播放開場白</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>聆聽馬斯克的開場白</span>
              </>
            )}
          </button>
          <span className="sr-only">{INITIAL_GREETING_MESSAGE.text}</span>
        </div>
      </section>

      {/* UDL 4-Step Guided Checklist */}
      <section className="rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-100">採訪任務步驟</h2>
          <span className="font-mono-tabular text-xs text-slate-400">
            已完成 {stepDone.filter(Boolean).length}/4
          </span>
        </div>

        <ol className="mt-4 space-y-3.5">
          {UDL_CLASSROOM_STEPS.map((item, idx) => {
            const done = stepDone[idx];
            return (
              <li key={item.step} className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs text-sky-300/90">{item.step}.</span>
                    <span
                      className={`text-sm font-medium ${
                        done ? "text-slate-100" : "text-slate-300"
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#1A2945] pt-4">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/35 bg-sky-500/12 px-3 py-2 text-sm font-medium text-sky-200 transition-colors hover:bg-sky-500/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>匯出成果</span>
          </button>

          <button
            type="button"
            onClick={onOpenReset}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#243759] bg-[#111C33] px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-[#162440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>重新開始</span>
          </button>
        </div>
      </section>
    </aside>
  );
}
