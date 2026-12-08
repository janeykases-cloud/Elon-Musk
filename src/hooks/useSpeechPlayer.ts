import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceOption } from "../types";

interface UseSpeechPlayerOptions {
  voiceName: VoiceOption;
  playbackRate: number;
}

export function useSpeechPlayer({ voiceName, playbackRate }: UseSpeechPlayerOptions) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const active = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    if (active.current) {
      active.current = null;
      window.speechSynthesis.cancel();
    }
    setPlayingId(null);
    setProgress(0);
  }, []);

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => {
      if (active.current) {
        active.current = null;
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const clearCache = useCallback(() => {
    stop();
    setErrorMessage(null);
    setHasPlayedOnce(false);
  }, [stop]);

  const toggleSpeak = useCallback((messageId: string, text: string) => {
    const wasPlaying = playingId === messageId;
    stop();
    setErrorMessage(null);
    if (wasPlaying) return;

    const synthesis = window.speechSynthesis;
    const voices = synthesis?.getVoices().filter((voice) => voice.localService) ?? [];
    const voice = voices.find((item) => /^zh[-_]tw$/i.test(item.lang))
      ?? voices.find((item) => /^zh\b/i.test(item.lang));
    if (!voice) {
      setErrorMessage("這部裝置目前沒有可用的離線中文語音。你可以先閱讀文字，或請老師協助啟用系統中文語音。");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = playbackRate;
    utterance.pitch = voiceName === "Fenrir" ? 1.14 : 0.95;
    active.current = utterance;
    setPlayingId(messageId);
    utterance.onstart = () => {
      if (active.current === utterance) setHasPlayedOnce(true);
    };
    utterance.onboundary = ({ charIndex }) => {
      if (active.current === utterance) setProgress(charIndex / text.length);
    };
    utterance.onend = () => {
      if (active.current === utterance) stop();
    };
    utterance.onerror = () => {
      if (active.current !== utterance) return;
      stop();
      setErrorMessage("裝置無法開始朗讀。請再點一次「語音朗讀」，或使用畫面上的文字。");
    };
    synthesis.speak(utterance);
  }, [playbackRate, playingId, stop, voiceName]);

  return {
    loadingId: null,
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
