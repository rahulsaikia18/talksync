import { useCallback, useEffect, useRef, useState } from 'react';
import { getLanguageBcp47 } from '../utils/languages';

/**
 * Sequential FIFO queue for playing translated AI audio without overlapping
 * or replaying duplicate segments.
 */
export const useTranslationAudioQueue = ({ aiAudioMuted = false }) => {
  const queueRef = useRef([]);
  const isPlayingRef = useRef(false);
  const currentAudioRef = useRef(null);
  const recentIdsRef = useRef(new Set());
  const mutedRef = useRef(aiAudioMuted);
  const [isSpeakingAi, setIsSpeakingAi] = useState(false);

  useEffect(() => {
    mutedRef.current = aiAudioMuted;
    if (aiAudioMuted) {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      window.speechSynthesis?.cancel();
      queueRef.current = [];
      isPlayingRef.current = false;
      setIsSpeakingAi(false);
    }
  }, [aiAudioMuted]);

  const playNext = useCallback(() => {
    if (isPlayingRef.current || mutedRef.current) return;
    const nextItem = queueRef.current.shift();
    if (!nextItem) {
      setIsSpeakingAi(false);
      return;
    }

    isPlayingRef.current = true;
    setIsSpeakingAi(true);

    const finish = () => {
      isPlayingRef.current = false;
      currentAudioRef.current = null;
      playNext();
    };

    if (nextItem.audioBase64 && nextItem.mimeType) {
      const audio = new Audio(`data:${nextItem.mimeType};base64,${nextItem.audioBase64}`);
      audio.playbackRate = nextItem.speed || 1.0;
      currentAudioRef.current = audio;
      audio.onended = finish;
      audio.onerror = finish;
      audio.play().catch(finish);
      return;
    }

    if (nextItem.useBrowserFallback && nextItem.translatedText && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(nextItem.translatedText);
      const bcp47 = getLanguageBcp47(nextItem.targetLanguage);
      utterance.lang = bcp47;
      utterance.rate = nextItem.speed || 1.0;

      const voices = window.speechSynthesis.getVoices?.() || [];
      const langPrefix = bcp47.split('-')[0];
      const matchingVoices = voices.filter((v) =>
        v.lang?.toLowerCase().startsWith(langPrefix.toLowerCase())
      );
      if (matchingVoices.length > 0) {
        const isMale = ['male', 'echo', 'onyx'].includes(nextItem.voice);
        const preferred = matchingVoices.find((v) =>
          isMale
            ? /male|david|mark|daniel|alex|rishi|hemant/i.test(v.name)
            : /female|samantha|zira|hazel|heera|kalpana|lekha|veena/i.test(v.name)
        );
        utterance.voice = preferred || matchingVoices[0];
      }

      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
      return;
    }

    finish();
  }, []);

  const enqueueAudio = useCallback(
    (item) => {
      if (mutedRef.current) return;
      if (item.id && recentIdsRef.current.has(item.id)) return;
      if (item.id) {
        recentIdsRef.current.add(item.id);
        if (recentIdsRef.current.size > 100) {
          const first = recentIdsRef.current.values().next().value;
          recentIdsRef.current.delete(first);
        }
      }
      queueRef.current.push(item);
      playNext();
    },
    [playNext]
  );

  const clearQueue = useCallback(() => {
    queueRef.current = [];
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    window.speechSynthesis?.cancel();
    isPlayingRef.current = false;
    setIsSpeakingAi(false);
  }, []);

  useEffect(() => {
    return () => clearQueue();
  }, [clearQueue]);

  return { enqueueAudio, clearQueue, isSpeakingAi };
};
