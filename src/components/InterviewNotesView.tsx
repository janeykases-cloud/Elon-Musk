import { useState } from "react";
import { ArrowRight, Check, Copy, Download, RotateCcw } from "lucide-react";
import { TOPIC_CATEGORIES } from "../data/curriculum";
import type { InterviewMessage } from "../types";

interface InterviewNotesViewProps {
  messages: InterviewMessage[];
  reflection: string;
  onChangeReflection: (value: string) => void;
  onCopySummary: () => Promise<boolean>;
  onDownloadSummary: () => void;
  onBackToInterview: () => void;
  onOpenReset: () => void;
}

export function InterviewNotesView({
  messages,
  reflection,
  onChangeReflection,
  onCopySummary,
  onDownloadSummary,
  onBackToInterview,
  onOpenReset,
}: InterviewNotesViewProps) {
  const [copied, setCopied] = useState(false);

  const studentMessages = messages.filter((m) => m.role === "student");
  const coveredTopics = new Set(
    messages
      .filter((m) => m.role === "musk" && !m.isGreeting && m.topicCategory)
      .map((m) => m.topicCategory)
  );

  const handleCopy = async () => {
    const ok = await onCopySummary();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">採訪成果與學習筆記</h1>
          <p className="mt-1 text-sm text-slate-400">
            整理你與馬斯克的跨時空對話，寫下你的心得並匯出繳交給老師或與同學分享。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-sm font-medium text-sky-200 transition-colors hover:bg-sky-500/25"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>已複製全部成果</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>複製文字成果</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownloadSummary}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>下載學習單 (.txt)</span>
          </button>

          <button
            type="button"
            onClick={onOpenReset}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#243759] bg-[#111C33] px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>重新開始</span>
          </button>
        </div>
      </div>

      {/* Real Session Metrics Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-5">
          <p className="text-xs text-slate-400">已提出採訪問題</p>
          <p className="font-mono-tabular mt-2 text-3xl font-bold text-white">
            {studentMessages.length}
            <span className="ml-1.5 text-sm font-normal text-slate-400">題</span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-5">
          <p className="text-xs text-slate-400">已探索核心主題</p>
          <p className="font-mono-tabular mt-2 text-3xl font-bold text-sky-300">
            {coveredTopics.size}
            <span className="ml-1.5 text-sm font-normal text-slate-400">
              / {TOPIC_CATEGORIES.length} 項
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-5">
          <p className="text-xs text-slate-400">涵蓋主題清單</p>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
            {coveredTopics.size > 0
              ? Array.from(coveredTopics).join(" · ")
              : "尚未開始提問，回專訪室問第一個問題吧！"}
          </p>
        </div>
      </section>

      {/* Student Reflection Box */}
      <section className="rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-6">
        <label htmlFor="student-reflection-note" className="block text-base font-semibold text-white">
          小小記者的採訪心得（選填，匯出時會一併附在學習單裡）
        </label>
        <p className="mt-1 text-xs text-slate-400">
          例如：這場採訪裡，馬斯克哪一句話讓你印象最深刻？你長大後想發明什麼幫助地球或探索太空？
        </p>
        <textarea
          id="student-reflection-note"
          rows={4}
          value={reflection}
          onChange={(e) => onChangeReflection(e.target.value)}
          placeholder="寫下你的課堂觀察與想法…"
          className="mt-3 w-full rounded-xl border border-[#243759] bg-[#070C18] px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
      </section>

      {/* Full Q&A Transcript */}
      <section className="rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#1A2945] pb-4">
          <h2 className="text-base font-semibold text-white">完整跨時空對話紀錄</h2>
          <button
            type="button"
            onClick={onBackToInterview}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-300 hover:text-sky-200"
          >
            <span>繼續採訪</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {studentMessages.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-300">目前還沒有採訪對話紀錄喔！</p>
            <p className="mt-1 text-xs text-slate-400">
              回到「跨時空採訪」，點選提問靈感卡或輸入你的問題，紀錄就會自動整理在這裡。
            </p>
            <button
              type="button"
              onClick={onBackToInterview}
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
            >
              <span>開始第一題採訪</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#1A2945]">
            {messages
              .filter((m) => !m.isGreeting)
              .map((msg) => (
                <div key={msg.id} className="py-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-slate-200">
                      {msg.role === "musk" ? "伊隆・馬斯克" : "小小記者（你）"}
                    </span>
                    {msg.topicCategory && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-300">{msg.topicCategory}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{msg.timestamp}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                    {msg.text}
                  </p>
                </div>
              ))}
          </div>
        )}
      </section>
    </div>
  );
}
