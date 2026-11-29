import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import VoiceWaveform from './VoiceWaveform';
import TransactionPreviewCard from './TransactionPreviewCard';
import SpokenResponseBanner from './SpokenResponseBanner';
import AlertBanner from './AlertBanner';

const DEMO_CHIPS = [
  'I sold 5 packets of rice and 3 litres of cooking oil.',
  'I sold 2 kg of sugar and 4 milk packets.',
  'What are my total sales today?',
  'How much rice stock is remaining?',
  'Which products need restocking?',
];

export default function VoiceAssistantStudio({ expanded = false }) {
  const { language, setLanguage, autoSpeak, setAutoSpeak, refreshAll, showToast } = useStore();

  const [manualInput, setManualInput] = useState('');
  const [stage, setStage] = useState('idle'); // idle | processing | preview | confirming | answered
  const [preview, setPreview] = useState(null);
  const [spokenText, setSpokenText] = useState('');
  const [commandError, setCommandError] = useState('');
  const [lastTranscript, setLastTranscript] = useState('');

  const previewRef = useRef(null);
  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  const {
    isSupported: ttsSupported,
    isSpeaking,
    speak,
    stop: stopSpeaking,
  } = useSpeechSynthesis();

  const speakIfEnabled = useCallback(
    (text) => {
      setSpokenText(text);
      if (autoSpeak && text) {
        speak(text, language);
      }
    },
    [autoSpeak, language, speak]
  );

  const handleConfirmSale = useCallback(async () => {
    const activePreview = previewRef.current;
    if (!activePreview || stage === 'confirming') return;

    setStage('confirming');
    setCommandError('');

    try {
      const response = await api.confirmSale({
        items: activePreview.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        idempotencyKey: activePreview.idempotencyKey,
        spokenCommand: activePreview.spokenCommand,
        inputSource: activePreview.inputSource,
      });

      const confirmationMessage = response.data?.spokenResponse || 'Sale recorded successfully.';
      setPreview(null);
      setStage('answered');
      speakIfEnabled(confirmationMessage);
      showToast('Sale confirmed and inventory updated.', 'success');
      await refreshAll({ silent: true });
    } catch (err) {
      setCommandError(err.message || 'Unable to confirm transaction.');
      setStage(previewRef.current ? 'preview' : 'idle');
    }
  }, [refreshAll, showToast, speakIfEnabled, stage]);

  const handleCancelPreview = useCallback(() => {
    setPreview(null);
    setStage('idle');
    setCommandError('');
    speakIfEnabled('Transaction cancelled. Inventory was not changed.');
  }, [speakIfEnabled]);

  const executeCommand = useCallback(
    async (rawText, source = 'text') => {
      const trimmed = String(rawText || '').trim();
      if (!trimmed) {
        setCommandError('Please speak or enter a sales command or question.');
        return;
      }

      stopSpeaking();
      setLastTranscript(trimmed);
      setCommandError('');
      setStage('processing');

      try {
        const res = await api.sendAssistantCommand({
          command: trimmed,
          inputSource: source,
        });

        if (res.type === 'CONTROL') {
          if (res.intent === 'CONFIRM_SALE' && previewRef.current) {
            await handleConfirmSale();
            return;
          }
          if (res.intent === 'CANCEL_SALE' && previewRef.current) {
            handleCancelPreview();
            return;
          }
          setStage(previewRef.current ? 'preview' : 'idle');
          setCommandError(
            previewRef.current
              ? 'Say "confirm" to save the sale or "cancel" to discard it.'
              : 'There is no pending sale to confirm or cancel.'
          );
          return;
        }

        if (res.type === 'SALE_PREVIEW') {
          setPreview(res.data);
          setStage('preview');
          const promptMsg = `Sale preview ready for ${res.data.totalRevenue} rupees. Would you like me to record this sale?`;
          speakIfEnabled(promptMsg);
          return;
        }

        if (res.type === 'QUESTION_ANSWER') {
          setPreview(null);
          setStage('answered');
          const answer = res.data?.spokenResponse || res.data?.answer || '';
          speakIfEnabled(answer);
          return;
        }

        setStage('idle');
      } catch (err) {
        setStage(previewRef.current ? 'preview' : 'idle');
        setCommandError(err.message || 'Could not process that command.');
      }
    },
    [handleCancelPreview, handleConfirmSale, speakIfEnabled, stopSpeaking]
  );

  const {
    isSupported: speechSupported,
    isListening,
    transcript,
    interimTranscript,
    audioLevels,
    error: speechError,
    clearError: clearSpeechError,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    language,
    onFinalResult: (spoken) => {
      executeCommand(spoken, 'voice');
    },
  });

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualInput.trim()) {
      setCommandError('Please enter a command before submitting.');
      return;
    }
    executeCommand(manualInput, 'text');
  };

  const handleUpdatePreviewItems = async (updatedItems) => {
    if (!preview) return;
    const res = await api.previewSale({
      items: updatedItems,
      spokenCommand: preview.spokenCommand,
      inputSource: preview.inputSource,
    });
    setPreview(res.data);
  };

  const statusLabel = (() => {
    if (isListening) return 'Listening... Speak your sale or question';
    if (stage === 'processing') return 'Understanding command and fetching live prices...';
    if (stage === 'confirming') return 'Saving transaction & updating inventory...';
    if (stage === 'preview') return 'Transaction preview ready — confirm to save';
    if (isSpeaking) return 'Speaking response...';
    return speechSupported
      ? 'Tap the microphone to speak or type below'
      : 'Speech recognition unavailable in this browser — type your command below';
  })();

  const displayedTranscript = interimTranscript || transcript || lastTranscript;

  return (
    <section className="card voice-studio-card" aria-label="Voice Assistant Workspace">
      <div className="voice-studio-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span className="badge badge-violet">
              <Sparkles size={13} />
              Voice-First Workflow
            </span>
            <span className="badge badge-blue">Speak &rarr; Confirm &rarr; Update</span>
          </div>
          <h2 style={{ fontSize: expanded ? '1.35rem' : '1.2rem', fontWeight: 800 }}>
            DukaanAI Voice Assistant
          </h2>
        </div>

        <div className="voice-studio-controls">
          <label htmlFor="voice-lang-select" className="sr-only" style={{ display: 'none' }}>
            Voice language
          </label>
          <select
            id="voice-lang-select"
            className="lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select voice language"
          >
            <option value="en-IN">English (India)</option>
            <option value="hi-IN">Hindi (हिन्दी)</option>
            <option value="ta-IN">Tamil (தமிழ்)</option>
          </select>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak(!autoSpeak);
            }}
            title={autoSpeak ? 'Mute spoken replies' : 'Enable spoken replies'}
          >
            {autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {autoSpeak ? 'Voice Reply On' : 'Voice Reply Off'}
          </button>
        </div>
      </div>

      <div className="voice-center-stage">
        <div className={`mic-button-wrap ${isListening ? 'listening' : ''}`}>
          <span className="mic-pulse-ring" aria-hidden="true" />
          <button
            type="button"
            className={`mic-btn ${isListening ? 'listening' : ''}`}
            onClick={isListening ? stopListening : startListening}
            disabled={stage === 'processing' || stage === 'confirming'}
            aria-label={isListening ? 'Stop listening' : 'Start voice command'}
          >
            {isListening ? <MicOff size={34} /> : <Mic size={36} />}
          </button>
        </div>

        <VoiceWaveform levels={audioLevels} active={isListening || isSpeaking} />

        <div className="voice-status-text">{statusLabel}</div>

        {displayedTranscript && (
          <div className="transcript-box">
            <div className="transcript-label">
              {interimTranscript ? 'Listening Transcript (Live)' : 'Recognized Command'}
            </div>
            <div className="transcript-content">&ldquo;{displayedTranscript}&rdquo;</div>
          </div>
        )}
      </div>

      <form className="manual-command-form" onSubmit={handleManualSubmit}>
        <input
          type="text"
          className="input"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          placeholder='Type or speak: "I sold 5 packets of rice and 3 litres of cooking oil."'
          aria-label="Manual voice command text fallback"
          disabled={stage === 'processing' || stage === 'confirming'}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={stage === 'processing' || stage === 'confirming'}
        >
          <Send size={16} />
          {stage === 'processing' ? 'Processing...' : 'Process Command'}
        </button>
      </form>

      <div className="quick-prompts-row">
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>
          Try sample:
        </span>
        {DEMO_CHIPS.map((sample) => (
          <button
            key={sample}
            type="button"
            className="quick-prompt-chip"
            onClick={() => {
              setManualInput(sample);
              executeCommand(sample, 'text');
            }}
          >
            {sample}
          </button>
        ))}
      </div>

      <AlertBanner tone="warning" message={speechError} onDismiss={clearSpeechError} />
      <AlertBanner
        tone="danger"
        message={commandError}
        onDismiss={() => setCommandError('')}
      />

      <TransactionPreviewCard
        preview={preview}
        isSubmitting={stage === 'confirming'}
        onConfirm={handleConfirmSale}
        onUpdatePreview={handleUpdatePreviewItems}
        onCancel={handleCancelPreview}
      />

      <SpokenResponseBanner
        text={spokenText}
        isSpeaking={isSpeaking}
        speechSupported={ttsSupported}
        onReplay={() => speak(spokenText, language)}
        onStop={stopSpeaking}
      />
    </section>
  );
}
