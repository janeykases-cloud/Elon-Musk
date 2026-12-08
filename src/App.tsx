import { useCallback, useEffect, useMemo, useState } from "react";
import { ClassroomSettingsModal } from "./components/ClassroomSettingsModal";
import { ExportModal } from "./components/ExportModal";
import { InterviewNotesView } from "./components/InterviewNotesView";
import { InterviewStage } from "./components/InterviewStage";
import { MissionGuideView } from "./components/MissionGuideView";
import { MuskProfileSidebar } from "./components/MuskProfileSidebar";
import { ResetConfirmModal } from "./components/ResetConfirmModal";
import { TopBar } from "./components/TopBar";
import { INITIAL_GREETING_MESSAGE } from "./data/curriculum";
import { useSpeechPlayer } from "./hooks/useSpeechPlayer";
import type {
  ActiveView,
  AttachedImage,
  ClassroomSettings,
  InterviewMessage,
  TopicCategory,
} from "./types";

const SETTINGS_STORAGE_KEY = "time_travel_musk_classroom_settings_v1";

const DEFAULT_SETTINGS: ClassroomSettings = {
  fontScale: "standard",
  autoPlayVoice: false,
  playbackRate: 1.0,
  voiceName: "Charon",
};

function loadInitialSettings(): ClassroomSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ClassroomSettings>;
    return {
      fontScale:
        parsed.fontScale === "standard" ||
        parsed.fontScale === "large" ||
        parsed.fontScale === "xlarge"
          ? parsed.fontScale
          : DEFAULT_SETTINGS.fontScale,
      autoPlayVoice:
        typeof parsed.autoPlayVoice === "boolean"
          ? parsed.autoPlayVoice
          : DEFAULT_SETTINGS.autoPlayVoice,
      playbackRate:
        parsed.playbackRate === 0.85 ||
        parsed.playbackRate === 1.0 ||
        parsed.playbackRate === 1.15
          ? parsed.playbackRate
          : DEFAULT_SETTINGS.playbackRate,
      voiceName:
        parsed.voiceName === "Charon" || parsed.voiceName === "Fenrir"
          ? parsed.voiceName
          : DEFAULT_SETTINGS.voiceName,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function formatNowTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>("interview");
  const [messages, setMessages] = useState<InterviewMessage[]>([INITIAL_GREETING_MESSAGE]);
  const [settings, setSettings] = useState<ClassroomSettings>(() => loadInitialSettings());
  const [studentName, setStudentName] = useState("");
  const [reflection, setReflection] = useState("");

  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{
    text: string;
    image: AttachedImage | null;
  } | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [hasExported, setHasExported] = useState(false);

  const speech = useSpeechPlayer({
    voiceName: settings.voiceName,
    playbackRate: settings.playbackRate,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors in restricted iframe environments
    }
  }, [settings]);

  const handleUpdateSettings = useCallback((partial: Partial<ClassroomSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const studentQuestionCount = useMemo(
    () => messages.filter((m) => m.role === "student").length,
    [messages]
  );

  const exportText = useMemo(() => {
    const today = new Date().toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const headerLines = [
      "========================================",
      "名人跨時空對話 APP — 國小歷史／社會領域採訪成果",
      "受訪名人：伊隆・馬斯克（Elon Reeve Musk）",
      `採訪日期：${today}`,
      studentName.trim() ? `小小記者：${studentName.trim()}` : "",
      "========================================",
      "",
    ].filter(Boolean);

    const dialogueLines = messages
      .filter((m) => !m.isGreeting)
      .flatMap((m) => {
        const speaker = m.role === "musk" ? "【伊隆・馬斯克】" : "【小小記者提問】";
        const tag = m.topicCategory ? `（主題：${m.topicCategory}）` : "";
        return [`${speaker}${tag} ${m.timestamp}`, m.text, ""];
      });

    if (dialogueLines.length === 0) {
      dialogueLines.push("（本次尚未進行問答，歡迎開始向馬斯克提問！）", "");
    }

    if (reflection.trim()) {
      dialogueLines.push("----------------------------------------", "【我的採訪心得】", reflection.trim(), "");
    }

    return [...headerLines, ...dialogueLines].join("\n");
  }, [messages, reflection, studentName]);

  const sendToMusk = useCallback(
    async (
      text: string,
      image: AttachedImage | null = null,
      options?: { isRetry?: boolean }
    ) => {
      const cleanText = text.trim();
      if (!cleanText && !image) return;

      speech.stop();
      setChatError(null);
      setLastAttempt({ text: cleanText, image });
      setIsSending(true);

      const historyPayload = messages
        .filter((m) => !m.isGreeting)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      if (!options?.isRetry) {
        const studentMsg: InterviewMessage = {
          id: `student-${Date.now()}`,
          role: "student",
          text: cleanText || "（我上傳了一張圖畫想跟你分享！）",
          timestamp: formatNowTime(),
          imagePreviewUrl: image?.dataUrl,
        };
        setMessages((prev) => [...prev, studentMsg]);
      }

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: cleanText,
            history: historyPayload,
            image: image
              ? {
                  mimeType: image.mimeType,
                  data: image.base64,
                }
              : undefined,
          }),
        });

        const data = (await response.json()) as {
          reply?: string;
          topicCategory?: TopicCategory;
          followUpSuggestions?: string[];
          error?: string;
        };

        if (!response.ok || !data.reply) {
          throw new Error(data.error || "跨時空訊號暫時不穩定，請再試一次。");
        }

        const muskMsg: InterviewMessage = {
          id: `musk-${Date.now()}`,
          role: "musk",
          text: data.reply,
          timestamp: formatNowTime(),
          topicCategory: data.topicCategory ?? "夢想與理念",
          followUpSuggestions: Array.isArray(data.followUpSuggestions)
            ? data.followUpSuggestions
            : [],
        };

        setMessages((prev) => [...prev, muskMsg]);
        setLastAttempt(null);

        if (settings.autoPlayVoice) {
          void speech.toggleSpeak(muskMsg.id, muskMsg.text);
        }
      } catch (err) {
        setChatError(
          err instanceof Error
            ? err.message
            : "跨時空訊號暫時受到干擾，請點選「再試一次」重新連線。"
        );
      } finally {
        setIsSending(false);
      }
    },
    [messages, settings.autoPlayVoice, speech]
  );

  const handleRetryLast = useCallback(() => {
    if (!lastAttempt || isSending) return;
    void sendToMusk(lastAttempt.text, lastAttempt.image, { isRetry: true });
  }, [isSending, lastAttempt, sendToMusk]);

  const handleStartWithQuestion = useCallback(
    (question: string) => {
      setActiveView("interview");
      void sendToMusk(question, null);
    },
    [sendToMusk]
  );

  const handleCopyExport = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(exportText);
      setHasExported(true);
      return true;
    } catch {
      return false;
    }
  }, [exportText]);

  const handleDownloadExport = useCallback(() => {
    const blob = new Blob([exportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `名人跨時空對話_馬斯克_${dateStamp}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setHasExported(true);
  }, [exportText]);

  const handleConfirmReset = useCallback(() => {
    speech.clearCache();
    setMessages([INITIAL_GREETING_MESSAGE]);
    setReflection("");
    setChatError(null);
    setLastAttempt(null);
    setHasExported(false);
    setIsResetOpen(false);
    setActiveView("interview");
  }, [speech]);

  return (
    <div className="flex min-h-screen flex-col bg-[#060A14] text-slate-100">
      <TopBar
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeView === "interview" && (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <MuskProfileSidebar
              studentQuestionCount={studentQuestionCount}
              hasPlayedVoice={speech.hasPlayedOnce}
              hasExported={hasExported}
              isGreetingLoading={speech.loadingId === INITIAL_GREETING_MESSAGE.id}
              isGreetingPlaying={speech.playingId === INITIAL_GREETING_MESSAGE.id}
              onPlayGreeting={() =>
                void speech.toggleSpeak(
                  INITIAL_GREETING_MESSAGE.id,
                  INITIAL_GREETING_MESSAGE.text
                )
              }
              onOpenExport={() => setIsExportOpen(true)}
              onOpenReset={() => setIsResetOpen(true)}
            />

            <InterviewStage
              messages={messages}
              fontScale={settings.fontScale}
              isSending={isSending}
              chatError={chatError}
              canRetry={Boolean(lastAttempt)}
              ttsLoadingId={speech.loadingId}
              ttsPlayingId={speech.playingId}
              ttsProgress={speech.progress}
              ttsError={speech.errorMessage}
              onSendMessage={sendToMusk}
              onRetryLast={handleRetryLast}
              onToggleSpeak={(id, text) => void speech.toggleSpeak(id, text)}
              onDismissTtsError={speech.dismissError}
            />
          </div>
        )}

        {activeView === "guide" && (
          <MissionGuideView
            onStartWithQuestion={handleStartWithQuestion}
            onBackToInterview={() => setActiveView("interview")}
          />
        )}

        {activeView === "notes" && (
          <InterviewNotesView
            messages={messages}
            reflection={reflection}
            onChangeReflection={setReflection}
            onCopySummary={handleCopyExport}
            onDownloadSummary={handleDownloadExport}
            onBackToInterview={() => setActiveView("interview")}
            onOpenReset={() => setIsResetOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-[#142038] py-4 text-center text-xs text-slate-500">
        名人跨時空對話 APP · 國小歷史／社會領域教學互動工具
      </footer>

      <ClassroomSettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onClose={() => setIsSettingsOpen(false)}
      />

      <ExportModal
        isOpen={isExportOpen}
        studentName={studentName}
        onChangeStudentName={setStudentName}
        exportText={exportText}
        onCopy={handleCopyExport}
        onDownload={handleDownloadExport}
        onClose={() => setIsExportOpen(false)}
      />

      <ResetConfirmModal
        isOpen={isResetOpen}
        onConfirm={handleConfirmReset}
        onClose={() => setIsResetOpen(false)}
      />
    </div>
  );
}
