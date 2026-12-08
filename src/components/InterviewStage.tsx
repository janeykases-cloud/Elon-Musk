import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Loader2,
  Mic,
  RefreshCw,
  Send,
  ShieldCheck,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { STARTER_PROMPTS, TOPIC_CATEGORIES } from "../data/curriculum";
import type { AttachedImage, FontScale, InterviewMessage, TopicCategory } from "../types";

interface InterviewStageProps {
  messages: InterviewMessage[];
  fontScale: FontScale;
  isSending: boolean;
  chatError: string | null;
  canRetry: boolean;
  ttsLoadingId: string | null;
  ttsPlayingId: string | null;
  ttsProgress: number;
  ttsError: string | null;
  onSendMessage: (text: string, image?: AttachedImage | null) => Promise<void>;
  onRetryLast: () => void;
  onToggleSpeak: (messageId: string, text: string) => void;
  onDismissTtsError: () => void;
}

const BODY_TEXT_CLASS: Record<FontScale, string> = {
  standard: "text-[15.5px] leading-[1.75]",
  large: "text-[17.5px] leading-[1.8]",
  xlarge: "text-[19.5px] leading-[1.85]",
};

export function InterviewStage({
  messages,
  fontScale,
  isSending,
  chatError,
  canRetry,
  ttsLoadingId,
  ttsPlayingId,
  ttsProgress,
  ttsError,
  onSendMessage,
  onRetryLast,
  onToggleSpeak,
  onDismissTtsError,
}: InterviewStageProps) {
  const [selectedTopic, setSelectedTopic] = useState<"全部" | TopicCategory>("全部");
  const [showPrompts, setShowPrompts] = useState(true);
  const [draft, setDraft] = useState("");
  const [attachedImage, setAttachedImage] = useState<AttachedImage | null>(null);
  const [inputNotice, setInputNotice] = useState<string | null>(null);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isSending]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const visiblePrompts =
    selectedTopic === "全部"
      ? STARTER_PROMPTS.slice(0, 4)
      : STARTER_PROMPTS.filter((p) => p.category === selectedTopic);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSending || isTranscribing) return;
    const text = draft.trim();
    if (!text && !attachedImage) {
      setInputNotice("請先輸入問題，或是點選上方的提問靈感卡喔！");
      return;
    }

    setInputNotice(null);
    const currentImage = attachedImage;
    setDraft("");
    setAttachedImage(null);
    setShowPrompts(false);

    await onSendMessage(text, currentImage);
  };

  const handlePromptClick = async (question: string) => {
    if (isSending) return;
    setInputNotice(null);
    setShowPrompts(false);
    await onSendMessage(question, null);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setInputNotice("請選擇 JPG、PNG 或 WebP 格式的圖片檔案。");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setInputNotice("圖片檔案超過 5MB，請換一張小一點的圖片喔！");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
      if (base64) {
        setAttachedImage({
          dataUrl,
          base64,
          mimeType: file.type,
          fileName: file.name,
        });
        setInputNotice(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const stopRecordingAndTranscribe = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleToggleRecording = async () => {
    setInputNotice(null);
    if (isRecording) {
      stopRecordingAndTranscribe();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setInputNotice("目前的瀏覽器不支援麥克風錄音，請直接打字提問。");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        if (blob.size < 400) {
          setInputNotice("錄音時間太短了，請按住說出完整問題後再結束喔！");
          return;
        }

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = typeof reader.result === "string" ? reader.result : "";
              resolve(res.includes(",") ? res.split(",")[1] : "");
            };
            reader.onerror = () => reject(new Error("讀取錄音失敗"));
            reader.readAsDataURL(blob);
          });

          const response = await fetch("/api/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: recorder.mimeType || "audio/webm",
            }),
          });
          const data = (await response.json()) as { transcript?: string; error?: string };
          if (!response.ok || !data.transcript) {
            throw new Error(data.error || "無法辨識語音內容，請再試一次。");
          }

          setDraft((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript ?? ""));
          textareaRef.current?.focus();
        } catch (err) {
          setInputNotice(
            err instanceof Error ? err.message : "語音轉文字失敗，請再試一次或改用打字。"
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setRecordingSeconds(0);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((sec) => {
          if (sec >= 29) {
            stopRecordingAndTranscribe();
            return 30;
          }
          return sec + 1;
        });
      }, 1000);
    } catch {
      setInputNotice("無法開啟麥克風權限，請在瀏覽器允許麥克風，或直接輸入文字提問。");
    }
  };

  const bodyScaleClass = BODY_TEXT_CLASS[fontScale];

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#1E2E4D] bg-[#0D1526]">
      {/* Top Scaffolding Panel: Topic Prompt Ideas */}
      <div className="border-b border-[#1A2945] bg-[#0A1121] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">跨時空專訪室</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              國小歷史／社會領域 · 一問一答與語音朗讀互動
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPrompts((v) => !v)}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#243759] bg-[#111C33] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-200"
          >
            <span>{showPrompts ? "收合提問靈感" : "展開提問靈感"}</span>
            {showPrompts ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>

        {showPrompts && (
          <div className="mt-4 space-y-3">
            {/* Functional Segmented Filter Controls */}
            <div
              role="tablist"
              aria-label="探索主題分類"
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#070C18] p-1"
            >
              {(["全部", ...TOPIC_CATEGORIES] as const).map((cat) => {
                const active = selectedTopic === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTopic(cat)}
                    className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-sky-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:bg-[#111C33] hover:text-white"
                    }`}
                  >
                    {cat === "全部" ? "全部靈感" : cat}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {visiblePrompts.map((prompt) => (
                <button
                  key={prompt.id}
                  type="button"
                  disabled={isSending}
                  onClick={() => handlePromptClick(prompt.question)}
                  className="group flex flex-col items-start rounded-xl border border-[#1E2E4D] bg-[#101B31] px-4 py-3 text-left transition-colors hover:border-sky-400/60 hover:bg-[#142340] disabled:opacity-55"
                >
                  <span className="text-xs font-medium text-sky-300">{prompt.category}</span>
                  <span className="mt-1 text-sm font-medium leading-snug text-slate-100 group-hover:text-white">
                    {prompt.question}
                  </span>
                  <span className="mt-1 text-xs text-slate-400">{prompt.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* TTS Error Banner (Explicit text + icon, never hue-only) */}
      {ttsError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-500/10 px-5 py-3 text-sm text-amber-200"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span>{ttsError}</span>
          </div>
          <button
            type="button"
            onClick={onDismissTtsError}
            aria-label="關閉語音提示"
            className="rounded-md p-1 text-amber-200 hover:bg-amber-500/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Dialogue Timeline */}
      <div
        aria-live="polite"
        className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-7"
        style={{ minHeight: "380px", maxHeight: "calc(100vh - 340px)" }}
      >
        {messages.map((msg, index) => {
          const isMusk = msg.role === "musk";
          const isLatestMusk = isMusk && index === messages.length - 1;
          const isThisLoading = ttsLoadingId === msg.id;
          const isThisPlaying = ttsPlayingId === msg.id;

          return (
            <article
              key={msg.id}
              className={`flex flex-col ${isMusk ? "items-start" : "items-end"}`}
            >
              {/* Clean unboxed speaker metadata */}
              <div
                className={`mb-2 flex items-center gap-2 text-xs text-slate-400 ${
                  isMusk ? "justify-start" : "justify-end"
                }`}
              >
                <span className="font-semibold text-slate-200">
                  {isMusk ? "伊隆・馬斯克" : "小小記者（你）"}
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

              {/* Message Body */}
              <div
                className={`max-w-[92%] rounded-2xl px-5 py-4 sm:max-w-[84%] ${
                  isMusk
                    ? "border border-[#203357] bg-[#111D36] text-slate-100"
                    : "border border-sky-400/35 bg-sky-500/16 text-slate-50"
                }`}
              >
                {msg.imagePreviewUrl && (
                  <div className="mb-3 overflow-hidden rounded-xl border border-sky-400/30 bg-[#080E1E]">
                    <img
                      src={msg.imagePreviewUrl}
                      alt="學生上傳的課堂圖片或設計草圖"
                      referrerPolicy="no-referrer"
                      className="max-h-56 w-auto object-contain"
                    />
                  </div>
                )}

                <div className={`space-y-3 whitespace-pre-line ${bodyScaleClass}`}>
                  {msg.text}
                </div>

                {/* Voice Read-Aloud Action for Every Musk Response */}
                {isMusk && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#1D2F52] pt-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleSpeak(msg.id, msg.text)}
                      disabled={isThisLoading}
                      className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                        isThisPlaying
                          ? "border border-sky-400/70 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30"
                          : "border border-[#2A406B] bg-[#0B1325] text-sky-200 hover:border-sky-400/60 hover:bg-[#142342] disabled:opacity-60"
                      }`}
                    >
                      {isThisLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                          <span>產生語音中…</span>
                        </>
                      ) : isThisPlaying ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
                          <span>停止朗讀</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>語音朗讀</span>
                        </>
                      )}
                    </button>

                    {isThisPlaying && (
                      <div className="flex min-w-[140px] flex-1 items-center gap-2.5">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1D2F52]">
                          <div
                            className="h-full rounded-full bg-sky-400 transition-transform duration-150 origin-left"
                            style={{ transform: `scaleX(${Math.max(0.04, ttsProgress)})` }}
                          />
                        </div>
                        <span className="font-mono-tabular text-xs text-sky-300">
                          播放中 {Math.round(ttsProgress * 100)}%
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Follow-up Scaffolding Suggestions after the Latest Musk Reply */}
              {isLatestMusk &&
                !isSending &&
                msg.followUpSuggestions &&
                msg.followUpSuggestions.length > 0 && (
                  <div className="mt-3 flex max-w-[92%] flex-wrap items-center gap-2 sm:max-w-[84%]">
                    <span className="text-xs text-slate-400">你可以接著問：</span>
                    {msg.followUpSuggestions.map((suggestion, idx) => (
                      <button
                        key={`${msg.id}-sug-${idx}`}
                        type="button"
                        onClick={() => handlePromptClick(suggestion)}
                        className="min-h-[38px] rounded-xl border border-[#243759] bg-[#0A1224] px-3.5 py-2 text-left text-xs font-medium text-sky-200 transition-colors hover:border-sky-400/60 hover:bg-[#132240] sm:text-sm"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
            </article>
          );
        })}

        {/* Waiting for Musk Reply State */}
        {isSending && (
          <div className="flex flex-col items-start">
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-slate-200">伊隆・馬斯克</span>
              <span aria-hidden="true">·</span>
              <span>正在跨時空思考回覆…</span>
            </div>
            <div className="inline-flex items-center gap-3 rounded-2xl border border-[#203357] bg-[#111D36] px-5 py-4 text-sm text-sky-200">
              <Loader2 className="h-4 w-4 animate-spin text-sky-400 shrink-0" aria-hidden="true" />
              <span>正在從太空任務中心傳送回覆，請稍候一下…</span>
            </div>
          </div>
        )}

        {/* Gentle Retryable Error State */}
        {chatError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-4 text-sm text-amber-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{chatError}</span>
            </div>
            {canRetry && (
              <button
                type="button"
                onClick={onRetryLast}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/50 bg-amber-500/20 px-3.5 py-1.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/30"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>再試一次</span>
              </button>
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Multimodal Student Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#1A2945] bg-[#0A1121] px-4 py-4 sm:px-6"
      >
        {inputNotice && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 sm:text-sm">
            <span>{inputNotice}</span>
            <button
              type="button"
              onClick={() => setInputNotice(null)}
              aria-label="關閉提示"
              className="rounded p-1 hover:bg-amber-500/20"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {attachedImage && (
          <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-sky-400/35 bg-[#101C34] px-3.5 py-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={attachedImage.dataUrl}
                alt="待傳送的圖片預覽"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-lg object-cover shrink-0 border border-[#243759]"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">
                  {attachedImage.fileName}
                </p>
                <p className="text-xs text-slate-400">圖片僅用於本次提問分析，不會儲存或公開</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAttachedImage(null)}
              aria-label="移除附圖"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#243759] text-slate-300 hover:bg-[#192A4A] hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSending || isRecording}
              title="上傳火箭設計圖或課堂照片"
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#243759] bg-[#111C33] px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-sky-200 disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden lg:inline">附圖</span>
            </button>

            <button
              type="button"
              onClick={handleToggleRecording}
              disabled={isSending || isTranscribing}
              title={isRecording ? "停止錄音並轉成文字" : "用說的提問"}
              className={`inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${
                isRecording
                  ? "border-rose-400/70 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30"
                  : "border-[#243759] bg-[#111C33] text-slate-200 hover:border-sky-400/60 hover:text-sky-200"
              }`}
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>辨識中</span>
                </>
              ) : isRecording ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
                  <span className="font-mono-tabular">停止 {recordingSeconds}s</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden lg:inline">語音問</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-1 items-end gap-2.5">
            <label htmlFor="student-question-input" className="sr-only">
              輸入想問馬斯克的問題
            </label>
            <textarea
              id="student-question-input"
              ref={textareaRef}
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              placeholder="寫下你想問馬斯克的問題，例如：火星上要怎麼種菜？"
              disabled={isSending}
              className="min-h-[46px] max-h-32 flex-1 resize-none rounded-xl border border-[#243759] bg-[#070C18] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:text-[15px]"
            />

            <button
              type="submit"
              disabled={isSending || isTranscribing || (!draft.trim() && !attachedImage)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>送出提問</span>
            </button>
          </div>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
          <span>課堂隱私守護：學生上傳的圖片與語音僅供當次分析，不會儲存或公開。</span>
        </p>
      </form>
    </div>
  );
}
