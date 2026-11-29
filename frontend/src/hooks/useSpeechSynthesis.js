import { useCallback, useEffect, useState } from 'react';

export function useSpeechSynthesis() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [lastSpokenText, setLastSpokenText] = useState('');

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text, language = 'en-IN') => {
      if (!text) return false;
      setLastSpokenText(text);

      if (!isSupported) {
        return false;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = language;
        utterance.rate = 0.98;
        utterance.pitch = 1;

        const langPrefix = language.split('-')[0].toLowerCase();
        const exactVoice = voices.find((v) => v.lang.toLowerCase() === language.toLowerCase());
        const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        const englishVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en'));

        if (exactVoice) {
          utterance.voice = exactVoice;
        } else if (prefixVoice) {
          utterance.voice = prefixVoice;
        } else if (englishVoice) {
          utterance.voice = englishVoice;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        setIsSpeaking(false);
        return false;
      }
    },
    [isSupported, voices]
  );

  return {
    isSupported,
    isSpeaking,
    lastSpokenText,
    speak,
    stop,
  };
}
