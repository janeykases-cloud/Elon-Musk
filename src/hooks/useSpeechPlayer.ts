import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceOption } from "../types";

interface UseSpeechPlayerOptions {
  voiceName: VoiceOption;
  playbackRate: number;
}

export function useSpeechPlayer({ voiceName, playbackRate }: UseSpeechPlayerOptions) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasPlayedOnce, setHasPlayedOnce] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const activeRequestRef = useRef<number>(0);

  const stop = useCallback(() => {
    activeRequestRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setLoadingId(null);
    setPlayingId(null);
    setProgress(0);
  }, []);

  // Sync playbackRate immediately when user adjusts speed in settings
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      cacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      cacheRef.current.clear();
    };
  }, []);

  const clearCache = useCallback(() => {
    stop();
    cacheRef.current.forEach((url) => URL.revokeObjectURL(url));
    cacheRef.current.clear();
    setErrorMessage(null);
  }, [stop]);

  const playAudioUrl = useCallback(
    (messageId: string, objectUrl: string, requestId: number) => {
      if (activeRequestRef.current !== requestId) {
        return;
      }
      const audio = new Audio(objectUrl);
      audio.playbackRate = playbackRate;
      audioRef.current = audio;

      audio.ontimeupdate = () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          setProgress(Math.min(1, audio.currentTime / audio.duration));
        }
      };

      audio.onended = () => {
        setPlayingId(null);
        setProgress(0);
        audioRef.current = null;
      };

      audio.onerror = () => {
        setPlayingId(null);
        setLoadingId(null);
        setProgress(0);
        setErrorMessage("語音播放發生問題，請再點一次「語音朗讀」試試看。");
        audioRef.current = null;
      };

      setLoadingId(null);
      setPlayingId(messageId);
      setHasPlayedOnce(true);

      audio.play().catch(() => {
        setPlayingId(null);
        setErrorMessage("瀏覽器暫時阻擋了自動播放，請手動點擊「語音朗讀」按鈕。");
        audioRef.current = null;
      });
    },
    [playbackRate]
  );

  const toggleSpeak = useCallback(
    async (messageId: string, text: string) => {
      setErrorMessage(null);

      // Clicking the active message stops playback
      if (playingId === messageId || loadingId === messageId) {
        stop();
        return;
      }

      stop();
      const requestId = activeRequestRef.current;
      const cacheKey = `${messageId}::${voiceName}`;
      const cachedUrl = cacheRef.current.get(cacheKey);

      if (cachedUrl) {
        playAudioUrl(messageId, cachedUrl, requestId);
        return;
      }

      setLoadingId(messageId);

      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            voiceName,
            speechStyle:
              voiceName === "Fenrir"
                ? "Energetic, inspiring, friendly aerospace pioneer speaking clearly in Traditional Mandarin to elementary students."
                : "Warm, thoughtful, calm mentor speaking clearly in Traditional Mandarin to curious elementary school students.",
          }),
        });

        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };

        if (activeRequestRef.current !== requestId) {
          return;
        }

        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || "語音合成暫時失敗，請稍後再試。");
        }

        const binaryStr = window.atob(data.audioBase64);
        const len = binaryStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i += 1) {
          bytes[i] = binaryStr.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
        const objectUrl = URL.createObjectURL(blob);
        cacheRef.current.set(cacheKey, objectUrl);

        playAudioUrl(messageId, objectUrl, requestId);
      } catch (err) {
        if (activeRequestRef.current !== requestId) {
          return;
        }
        setLoadingId(null);
        setPlayingId(null);
        setErrorMessage(
          err instanceof Error ? err.message : "語音朗讀暫時無法連線，請再試一次。"
        );
      }
    },
    [loadingId, playAudioUrl, playingId, stop, voiceName]
  );

  return {
    loadingId,
    playingId,
    progress,
    errorMessage,
    hasPlayedOnce,
    toggleSpeak,
    stop,
    clearCache,
    dismissError: () => setErrorMessage(null),
  };
}
