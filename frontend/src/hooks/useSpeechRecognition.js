import { useCallback, useEffect, useRef, useState } from 'react';

const BAR_COUNT = 22;
const IDLE_BARS = Array.from({ length: BAR_COUNT }, () => 0.16);

const SPEECH_ERROR_MESSAGES = {
  'not-allowed':
    'Microphone permission was denied. Allow mic access in your browser or use the keyboard option.',
  'service-not-allowed':
    'Speech recognition is blocked in this browser context. You can use the keyboard option.',
  'no-speech': 'No voice was detected. Tap the microphone button and speak clearly.',
  'audio-capture':
    'No microphone was detected on this device. Connect a microphone or use the keyboard option.',
  network:
    'Browser speech service hit a network issue. Try speaking again or open the keyboard option.',
  aborted: '',
};

/**
 * Browser speech recognition hook with real-time Web Audio spectrum metering
 * and fallback wave synthesis so spoken phrases process reliably on stop or pause.
 */
export function useSpeechRecognition({ language = 'en-IN', onFinalResult } = {}) {
  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionCtor);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState('');
  const [audioLevels, setAudioLevels] = useState(IDLE_BARS);

  const recognitionRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const onFinalResultRef = useRef(onFinalResult);
  const finalBufferRef = useRef('');
  const interimBufferRef = useRef('');
  const submittedRef = useRef(false);

  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
  }, [onFinalResult]);

  const stopAudioMeter = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevels(IDLE_BARS);
  }, []);

  const startSyntheticWave = useCallback(() => {
    const startTime = Date.now();
    const tickWave = () => {
      const elapsed = (Date.now() - startTime) / 160;
      setAudioLevels(
        Array.from({ length: BAR_COUNT }, (_, idx) => {
          const wave = Math.abs(Math.sin(elapsed + idx * 0.42));
          return Math.max(0.18, Math.min(0.95, 0.24 + 0.62 * wave));
        })
      );
      rafRef.current = requestAnimationFrame(tickWave);
    };
    rafRef.current = requestAnimationFrame(tickWave);
  }, []);

  const startAudioMeter = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      startSyntheticWave();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        startSyntheticWave();
        return;
      }

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        const bars = Array.from({ length: BAR_COUNT }, (_, idx) => {
          const bin = dataArray[idx % dataArray.length] || 0;
          return Math.max(0.18, Math.min(1, bin / 170));
        });
        setAudioLevels(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      startSyntheticWave();
    }
  }, [startSyntheticWave]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition has already stopped
      }
    }
    stopAudioMeter();
    setIsListening(false);
  }, [stopAudioMeter]);

  const startListening = useCallback(() => {
    setError('');
    setInterimTranscript('');
    finalBufferRef.current = '';
    interimBufferRef.current = '';
    submittedRef.current = false;

    if (!SpeechRecognitionCtor) {
      setError(
        'Browser speech recognition is not supported here. Use Chrome or Edge, or open the keyboard option.'
      );
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore stale instance abort errors
      }
      recognitionRef.current = null;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = language;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setIsListening(true);
        setError('');
        startAudioMeter();
      };

      recognition.onresult = (event) => {
        let finalText = '';
        let interim = '';

        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += `${piece} `;
          } else {
            interim += `${piece} `;
          }
        }

        finalBufferRef.current = finalText.replace(/\s+/g, ' ').trim();
        interimBufferRef.current = interim.replace(/\s+/g, ' ').trim();

        const liveText = [finalBufferRef.current, interimBufferRef.current]
          .filter(Boolean)
          .join(' ')
          .trim();

        setTranscript(finalBufferRef.current);
        setInterimTranscript(liveText);
      };

      recognition.onerror = (event) => {
        const msg =
          SPEECH_ERROR_MESSAGES[event.error] ??
          `Speech recognition error (${event.error}). Try speaking again or open the keyboard option.`;
        if (msg) setError(msg);
        stopAudioMeter();
        setIsListening(false);
      };

      recognition.onend = () => {
        stopAudioMeter();
        setIsListening(false);
        setInterimTranscript('');
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }

        const committed = [finalBufferRef.current, interimBufferRef.current]
          .filter(Boolean)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (committed && !submittedRef.current && onFinalResultRef.current) {
          submittedRef.current = true;
          setTranscript(committed);
          onFinalResultRef.current(committed);
        }
      };

      recognition.start();
    } catch (err) {
      setError(err.message || 'Unable to start voice recognition.');
      stopAudioMeter();
      setIsListening(false);
    }
  }, [SpeechRecognitionCtor, isListening, language, startAudioMeter, stopAudioMeter, stopListening]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      stopAudioMeter();
    };
  }, [stopAudioMeter]);

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    audioLevels,
    error,
    setTranscript,
    clearError: () => setError(''),
    startListening,
    stopListening,
  };
}
