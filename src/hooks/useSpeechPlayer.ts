import { useCallback, useEffect, useRef, useState } from "react";
import { classroomSpeechId } from "../data/classroomReplies";

export function useSpeechPlayer({ playbackRate }: { playbackRate: number }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const active = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    const audio = active.current;
    active.current = null;
    audio?.pause();
    setLoadingId(null);
    setPlayingId(null);
    setProgress(0);
  }, []);

  useEffect(() => {
    if (active.current) active.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => () => {
    active.current?.pause();
    active.current = null;
  }, []);

  const clearCache = useCallback(() => {
    stop();
    setErrorMessage(null);
    setHasPlayedOnce(false);
  }, [stop]);

  const toggleSpeak = useCallback(async (messageId: string, text: string) => {
    const wasActive = playingId === messageId || loadingId === messageId;
    stop();
    setErrorMessage(null);
    if (wasActive) return;

    const clip = classroomSpeechId(text);
    if (!clip) {
      setErrorMessage("這則回覆沒有朗讀音檔，可以閱讀畫面上的文字。");
      return;
    }

    const audio = new Audio(`${import.meta.env.BASE_URL}voice/${clip}.mp3`);
    audio.playbackRate = playbackRate;
    active.current = audio;
    setLoadingId(messageId);

    audio.onplaying = () => {
      if (active.current !== audio) return;
      setLoadingId(null);
      setPlayingId(messageId);
      setHasPlayedOnce(true);
    };
    audio.ontimeupdate = () => {
      if (active.current === audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        setProgress(audio.currentTime / audio.duration);
      }
    };
    audio.onended = () => {
      if (active.current === audio) stop();
    };
    audio.onerror = () => {
      if (active.current !== audio) return;
      stop();
      setErrorMessage("朗讀暫時載入失敗，請再試一次。");
    };
    try {
      await audio.play();
    } catch {
      if (active.current !== audio) return;
      stop();
      setErrorMessage("請再按一下朗讀按鈕，讓瀏覽器播放音檔。");
    }
  }, [loadingId, playbackRate, playingId, stop]);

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
