import { useCallback, useEffect, useRef, useState } from 'react';

const BAR_COUNT = 18;
const IDLE_BARS = Array.from({ length: BAR_COUNT }, () => 0.14);

const SPEECH_ERROR_MESSAGES = {
  'not-allowed':
    'Microphone permission was denied. Please allow microphone access in your browser or type your command below.',
  'service-not-allowed':
    'Speech recognition service is blocked in this browser context. You can type your command below.',
  'no-speech': 'No speech was detected. Please try speaking again or type your command below.',
  'audio-capture':
    'No microphone was detected on this device. You can still type commands manually below.',
  network:
    'Browser speech service encountered a network issue. Use the manual text box below to continue.',
  aborted: '',
};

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

  const startAudioMeter = useCallback(async () => {
    // Optional Web Audio visualizer; falls back smoothly if AudioContext or getUserMedia is unavailable
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      const startTime = Date.now();
      const tickFallback = () => {
        const elapsed = (Date.now() - startTime) / 180;
        setAudioLevels(
          Array.from({ length: BAR_COUNT }, (_, idx) =>
            0.25 + 0.55 * Math.abs(Math.sin(elapsed + idx * 0.45))
          )
        );
        rafRef.current = requestAnimationFrame(tickFallback);
      };
      rafRef.current = requestAnimationFrame(tickFallback);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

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
          return Math.max(0.16, Math.min(1, bin / 180));
        });
        setAudioLevels(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // SpeechRecognition may still run or handle permission denial cleanly
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
    }
    stopAudioMeter();
    setIsListening(false);
  }, [stopAudioMeter]);

  const startListening = useCallback(() => {
    setError('');
    setInterimTranscript('');
    finalBufferRef.current = '';

    if (!SpeechRecognitionCtor) {
      setError(
        'Browser speech recognition is not supported in this browser. Please type your command in the text box below.'
      );
      return;
    }

    if (isListening) {
      stopListening();
      return;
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
        let interim = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += `${piece} `;
          } else {
            interim += piece;
          }
        }

        if (finalText.trim()) {
          finalBufferRef.current = `${finalBufferRef.current} ${finalText}`.trim();
          setTranscript(finalBufferRef.current);
          setInterimTranscript('');
        } else {
          setInterimTranscript(interim.trim());
        }
      };

      recognition.onerror = (event) => {
        const msg =
          SPEECH_ERROR_MESSAGES[event.error] ??
          `Speech recognition error (${event.error}). You can type your command below.`;
        if (msg) setError(msg);
        stopAudioMeter();
        setIsListening(false);
      };

      recognition.onend = () => {
        stopAudioMeter();
        setIsListening(false);
        setInterimTranscript('');
        const committed = finalBufferRef.current.trim();
        if (committed && onFinalResultRef.current) {
          onFinalResultRef.current(committed);
        }
      };

      recognition.start();
    } catch (err) {
      setError(err.message || 'Unable to start voice recognition. Please use the text input.');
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
