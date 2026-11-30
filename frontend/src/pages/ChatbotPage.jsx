import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Keyboard,
  Loader2,
  Mic,
  MicOff,
  Package,
  Receipt,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { formatINR, formatShortTime } from '../utils/formatters';
import VoiceWaveform from '../components/VoiceWaveform';
import TransactionPreviewCard from '../components/TransactionPreviewCard';
import AlertBanner from '../components/AlertBanner';

const SUGGESTED_PROMPTS = [
  {
    label: "Record today's sales",
    subtitle: 'Log multi-item customer bills via voice or text',
    icon: Mic,
    tone: 'blue',
    mode: 'guide',
  },
  {
    label: 'Check my inventory',
    subtitle: 'Inspect live units remaining across SKUs',
    icon: Package,
    tone: 'sky',
    mode: 'send',
    command: 'Check my inventory',
  },
  {
    label: 'Show my total sales',
    subtitle: 'View confirmed bills & revenue for today',
    icon: Receipt,
    tone: 'indigo',
    mode: 'send',
    command: 'What are my total sales today?',
  },
  {
    label: 'Calculate my profit',
    subtitle: 'Real gross profit after product purchase cost',
    icon: TrendingUp,
    tone: 'emerald',
    mode: 'send',
    command: 'How much gross profit did I make today?',
  },
  {
    label: 'Which products need restocking?',
    subtitle: 'Find staples at or below reorder threshold',
    icon: AlertTriangle,
    tone: 'amber',
    mode: 'send',
    command: 'Which products need restocking?',
  },
];

const QUICK_SALE_SAMPLE = 'I sold 5 packets of rice and 3 litres of cooking oil.';

function makeLocalId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function ChatbotPage() {
  const navigate = useNavigate();
  const {
    business,
    overview,
    activeConversationId,
    setActiveConversationId,
    refreshConversations,
    language,
    setLanguage,
    autoSpeak,
    setAutoSpeak,
    refreshAll,
    showToast,
  } = useStore();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isConfirmingId, setIsConfirmingId] = useState(null);
  const [loadingThread, setLoadingThread] = useState(false);
  const [composerError, setComposerError] = useState('');

  const messagesEndRef = useRef(null);
  const activeConvRef = useRef(activeConversationId);
  const messagesRef = useRef(messages);

  useEffect(() => {
    activeConvRef.current = activeConversationId;
  }, [activeConversationId]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const {
    isSupported: ttsSupported,
    isSpeaking,
    speak,
    stop: stopSpeaking,
  } = useSpeechSynthesis();

  const speakIfEnabled = useCallback(
    (text) => {
      if (autoSpeak && text) {
        speak(text, language);
      }
    },
    [autoSpeak, language, speak]
  );

  // Load selected conversation from MongoDB
  useEffect(() => {
    let cancelled = false;

    async function loadThread() {
      if (!activeConversationId) {
        setMessages([]);
        return;
      }
      setLoadingThread(true);
      try {
        const res = await api.getConversation(activeConversationId);
        if (!cancelled) {
          setMessages(res.data?.messages || []);
        }
      } catch {
        if (!cancelled) {
          setMessages([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingThread(false);
        }
      }
    }

    loadThread();
    return () => {
      cancelled = true;
    };
  }, [activeConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const ensureConversationExists = useCallback(async () => {
    if (activeConvRef.current) return activeConvRef.current;
    const created = await api.createConversation('New Conversation');
    const newId = created.data._id;
    activeConvRef.current = newId;
    setActiveConversationId(newId);
    return newId;
  }, [setActiveConversationId]);

  const persistMessages = useCallback(
    async (convId, newMsgs) => {
      const res = await api.appendConversationMessages(convId, newMsgs);
      setMessages(res.data?.messages || []);
      await refreshConversations();
      return res.data;
    },
    [refreshConversations]
  );

  const findLatestPendingPreviewMessage = () => {
    const current = messagesRef.current;
    for (let i = current.length - 1; i >= 0; i -= 1) {
      if (current[i].type === 'sale_preview' && current[i].previewData) {
        return current[i];
      }
    }
    return null;
  };

  const handleConfirmSale = useCallback(
    async (msg) => {
      if (!msg?.previewData || isConfirmingId) return;
      const preview = msg.previewData;
      setIsConfirmingId(msg.id);
      setComposerError('');

      try {
        const response = await api.confirmSale({
          items: preview.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          idempotencyKey: preview.idempotencyKey,
          spokenCommand: preview.spokenCommand,
          inputSource: preview.inputSource,
        });

        const spokenResponse = response.data?.spokenResponse || 'Sale recorded successfully.';
        const saleObj = response.data?.sale;
        const convId = await ensureConversationExists();

        await api.updateConversationMessage(convId, msg.id, {
          type: 'sale_confirmed',
          saleData: saleObj,
        });

        const confirmBubble = {
          id: makeLocalId(),
          role: 'assistant',
          content: spokenResponse,
          type: 'sale_confirmed',
          saleData: saleObj,
          timestamp: new Date().toISOString(),
        };

        await persistMessages(convId, [confirmBubble]);
        speakIfEnabled(spokenResponse);
        showToast('Sale confirmed and inventory updated.');
        await refreshAll({ silent: true });
      } catch (err) {
        setComposerError(err.message || 'Unable to confirm transaction.');
      } finally {
        setIsConfirmingId(null);
      }
    },
    [ensureConversationExists, isConfirmingId, persistMessages, refreshAll, showToast, speakIfEnabled]
  );

  const handleCancelSale = useCallback(
    async (msg) => {
      if (!msg?.previewData) return;
      try {
        const convId = await ensureConversationExists();
        await api.updateConversationMessage(convId, msg.id, {
          type: 'sale_cancelled',
        });

        const cancelText = 'Transaction cancelled. Your inventory and sales records were not modified.';
        const cancelBubble = {
          id: makeLocalId(),
          role: 'assistant',
          content: cancelText,
          type: 'sale_cancelled',
          timestamp: new Date().toISOString(),
        };
        await persistMessages(convId, [cancelBubble]);
        speakIfEnabled(cancelText);
      } catch (err) {
        setComposerError(err.message || 'Failed to cancel transaction.');
      }
    },
    [ensureConversationExists, persistMessages, speakIfEnabled]
  );

  const handleUpdatePreviewItems = useCallback(
    async (msg, updatedItems) => {
      const preview = msg.previewData;
      const res = await api.previewSale({
        items: updatedItems,
        spokenCommand: preview.spokenCommand,
        inputSource: preview.inputSource,
      });

      const convId = await ensureConversationExists();
      const updated = await api.updateConversationMessage(convId, msg.id, {
        previewData: res.data,
      });
      setMessages(updated.data?.messages || []);
    },
    [ensureConversationExists]
  );

  const sendCommandToAssistant = useCallback(
    async (rawText, source = 'text') => {
      const trimmed = String(rawText || '').trim();
      if (!trimmed) {
        setComposerError('Please speak or type a command first.');
        return;
      }

      stopSpeaking();
      setComposerError('');
      setInputText('');

      const userMsg = {
        id: makeLocalId(),
        role: 'user',
        content: trimmed,
        type: 'text',
        inputSource: source,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      try {
        const convId = await ensureConversationExists();
        const res = await api.sendAssistantCommand({
          command: trimmed,
          inputSource: source,
        });

        if (res.type === 'CONTROL') {
          const pendingMsg = findLatestPendingPreviewMessage();
          if (res.intent === 'CONFIRM_SALE' && pendingMsg) {
            await persistMessages(convId, [userMsg]);
            setIsTyping(false);
            await handleConfirmSale(pendingMsg);
            return;
          }
          if (res.intent === 'CANCEL_SALE' && pendingMsg) {
            await persistMessages(convId, [userMsg]);
            setIsTyping(false);
            await handleCancelSale(pendingMsg);
            return;
          }

          const ctrlReply = {
            id: makeLocalId(),
            role: 'assistant',
            content: pendingMsg
              ? 'Please click Confirm Sale or Cancel on the pending transaction summary above.'
              : 'There is no pending transaction to confirm or cancel right now.',
            type: 'text',
            timestamp: new Date().toISOString(),
          };
          await persistMessages(convId, [userMsg, ctrlReply]);
          speakIfEnabled(ctrlReply.content);
          return;
        }

        if (res.type === 'SALE_PREVIEW') {
          const preview = res.data;
          const summaryMsg = `I understood your sale totaling ${formatINR(
            preview.totalRevenue
          )} (expected gross profit ${formatINR(preview.grossProfit)}). Please review and confirm below before I update inventory.`;

          const assistantMsg = {
            id: makeLocalId(),
            role: 'assistant',
            content: summaryMsg,
            type: 'sale_preview',
            previewData: preview,
            timestamp: new Date().toISOString(),
          };
          await persistMessages(convId, [userMsg, assistantMsg]);
          speakIfEnabled(
            `Sale preview ready for ${preview.totalRevenue} rupees. Would you like me to record this sale?`
          );
          return;
        }

        if (res.type === 'QUESTION_ANSWER') {
          const answerText = res.data?.spokenResponse || res.data?.answer || '';
          const assistantMsg = {
            id: makeLocalId(),
            role: 'assistant',
            content: answerText,
            type: 'question_answer',
            questionData: res.data,
            timestamp: new Date().toISOString(),
          };
          await persistMessages(convId, [userMsg, assistantMsg]);
          speakIfEnabled(answerText);
          return;
        }
      } catch (err) {
        try {
          const convId = await ensureConversationExists();
          const errMsg = {
            id: makeLocalId(),
            role: 'assistant',
            content: err.message || 'Unable to process that request.',
            type: 'error',
            timestamp: new Date().toISOString(),
          };
          await persistMessages(convId, [userMsg, errMsg]);
          speakIfEnabled(errMsg.content);
        } catch {
          setComposerError(err.message || 'Failed to communicate with DukaanAI.');
        }
      } finally {
        setIsTyping(false);
      }
    },
    [
      ensureConversationExists,
      handleCancelSale,
      handleConfirmSale,
      persistMessages,
      speakIfEnabled,
      stopSpeaking,
    ]
  );

  const handleSuggestedPrompt = async (prompt) => {
    if (prompt.mode === 'guide') {
      const convId = await ensureConversationExists();
      const userMsg = {
        id: makeLocalId(),
        role: 'user',
        content: prompt.label,
        type: 'text',
        timestamp: new Date().toISOString(),
      };
      const guideMsg = {
        id: makeLocalId(),
        role: 'assistant',
        content:
          'Sure! Click the microphone or type what you sold — for example: "I sold 5 packets of rice and 3 litres of cooking oil."',
        type: 'text',
        timestamp: new Date().toISOString(),
      };
      await persistMessages(convId, [userMsg, guideMsg]);
      setInputText(QUICK_SALE_SAMPLE);
      speakIfEnabled('Sure! Tell me what you sold, for example 5 packets of rice and 3 litres of cooking oil.');
      return;
    }

    sendCommandToAssistant(prompt.command, 'text');
  };

  const handleClearConversation = async () => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }
    try {
      await api.clearConversation(activeConversationId);
      setMessages([]);
      await refreshConversations();
      showToast('Conversation cleared.');
    } catch (err) {
      setComposerError(err.message || 'Unable to clear conversation.');
    }
  };

  const {
    isSupported: speechSupported,
    isListening,
    interimTranscript,
    audioLevels,
    error: speechError,
    clearError: clearSpeechError,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    language,
    onFinalResult: (spoken) => {
      sendCommandToAssistant(spoken, 'voice');
    },
  });

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendCommandToAssistant(inputText, 'text');
  };

  const today = overview?.today || { revenue: 0, transactionCount: 0, grossProfit: 0 };

  return (
    <div className="chat-layout">
      {/* Slim Top Bar */}
      <div className="chat-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a' }}>
            {business?.shopName || 'DukaanAI Store'}
          </strong>
          {business?.isDemo && <span className="badge badge-blue">Demo Store</span>}
          <button
            type="button"
            className="chat-live-overview-pill tabular-nums"
            onClick={() => navigate('/app/insights')}
            title="View Business Insights"
          >
            <span className="live-pulse-dot" />
            <span>
              Today: {formatINR(today.revenue)} · {today.transactionCount}{' '}
              {today.transactionCount === 1 ? 'sale' : 'sales'} ·{' '}
              <span style={{ color: '#059669' }}>Profit {formatINR(today.grossProfit)}</span>
            </span>
            <ArrowRight size={13} color="#2563eb" />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <select
            className="lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Voice recognition language"
          >
            <option value="en-IN">English (IN)</option>
            <option value="hi-IN">Hindi (हिन्दी)</option>
            <option value="ta-IN">Tamil (தமிழ்)</option>
          </select>

          <button
            type="button"
            className={`chat-voice-pill ${autoSpeak ? 'enabled' : ''}`}
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak(!autoSpeak);
            }}
          >
            {autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="hide-mobile">{autoSpeak ? 'Voice On' : 'Voice Off'}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleClearConversation}
              title="Clear current conversation"
            >
              <Trash2 size={14} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Chat Message Stream */}
      <div className="chat-messages-scroll">
        {loadingThread ? (
          <div className="empty-state">Loading conversation history...</div>
        ) : messages.length === 0 ? (
          <div className="chat-welcome-hero">
            <div className="chat-welcome-badge">
              <Sparkles size={26} />
            </div>
            <h1 style={{ fontSize: '1.95rem', fontWeight: 850, letterSpacing: '-0.03em', marginBottom: 8 }}>
              Hello! Welcome to DukaanAI.
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: 540, margin: '0 auto' }}>
              Your voice-first retail assistant for{' '}
              <strong style={{ color: '#0f172a' }}>{business?.shopName || 'your store'}</strong> is
              ready. Pick an option below or speak a transaction.
            </p>

            <div className="suggested-prompts-grid">
              {SUGGESTED_PROMPTS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    className="lux-prompt-card"
                    onClick={() => handleSuggestedPrompt(item)}
                  >
                    <div className="lux-prompt-left">
                      <span className={`lux-prompt-icon ${item.tone}`} aria-hidden="true">
                        <Icon size={18} />
                      </span>
                      <div>
                        <div className="lux-prompt-title">{item.label}</div>
                        <div className="lux-prompt-sub">{item.subtitle}</div>
                      </div>
                    </div>
                    <ArrowRight size={16} className="lux-prompt-arrow" />
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 22 }}>
              <button
                type="button"
                className="lux-sample-chip"
                onClick={() => sendCommandToAssistant(QUICK_SALE_SAMPLE, 'text')}
              >
                <Sparkles size={14} color="#4f46e5" />
                <span>Try sample transaction: &ldquo;{QUICK_SALE_SAMPLE}&rdquo;</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="chat-thread-container">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isPreview = msg.type === 'sale_preview' && msg.previewData;
              return (
                <div key={msg.id} className={`msg-row ${isUser ? 'user' : 'assistant'}`}>
                  {!isUser && <div className="chat-avatar assistant">AI</div>}

                  <div
                    className="msg-bubble-wrap"
                    style={isPreview ? { maxWidth: '94%', width: '100%' } : undefined}
                  >
                    <div
                      className={`msg-bubble ${isUser ? 'user' : 'assistant'}`}
                      style={
                        msg.type === 'error'
                          ? { borderColor: '#fecaca', background: '#fef2f2', color: '#991b1b' }
                          : undefined
                      }
                    >
                      {msg.type === 'sale_confirmed' && (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            color: '#059669',
                            fontWeight: 700,
                            fontSize: '0.84rem',
                            marginBottom: 6,
                          }}
                        >
                          <CheckCircle2 size={15} />
                          Confirmed &amp; Recorded in MongoDB
                        </div>
                      )}
                      {msg.type === 'sale_cancelled' && (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            color: '#64748b',
                            fontWeight: 700,
                            fontSize: '0.84rem',
                            marginBottom: 6,
                          }}
                        >
                          <XCircle size={15} />
                          Transaction Cancelled
                        </div>
                      )}
                      <div>{msg.content}</div>

                      {isPreview && (
                        <TransactionPreviewCard
                          preview={msg.previewData}
                          isSubmitting={isConfirmingId === msg.id}
                          onConfirm={() => handleConfirmSale(msg)}
                          onUpdatePreview={(items) => handleUpdatePreviewItems(msg, items)}
                          onCancel={() => handleCancelSale(msg)}
                        />
                      )}
                    </div>

                    <div className="msg-meta">
                      <span>{formatShortTime(msg.timestamp)}</span>
                      {isUser && msg.inputSource === 'voice' && <span>· Voice</span>}
                      {!isUser && ttsSupported && msg.content && (
                        <button
                          type="button"
                          onClick={() => (isSpeaking ? stopSpeaking() : speak(msg.content, language))}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#2563eb',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <RotateCcw size={11} />
                          {isSpeaking ? 'Stop' : 'Speak'}
                        </button>
                      )}
                    </div>
                  </div>

                  {isUser && <div className="chat-avatar user">You</div>}
                </div>
              );
            })}

            {isTyping && (
              <div className="msg-row assistant">
                <div className="chat-avatar assistant">AI</div>
                <div className="msg-bubble assistant">
                  <div className="typing-dots" aria-label="DukaanAI is typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Sticky Voice & Text Composer */}
      <div className="chat-composer-dock">
        <div className="chat-composer-inner">
          {isListening && (
            <div className="chat-listening-strip">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <VoiceWaveform levels={audioLevels} active />
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#1e40af' }}>
                  {interimTranscript
                    ? `"${interimTranscript}"`
                    : 'Listening... Speak your sale or question'}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={stopListening}
              >
                Stop
              </button>
            </div>
          )}

          <AlertBanner tone="warning" message={speechError} onDismiss={clearSpeechError} />
          <AlertBanner
            tone="danger"
            message={composerError}
            onDismiss={() => setComposerError('')}
          />

          {messages.length > 0 && (
            <div className="chat-quick-bar" aria-label="Quick assistant actions">
              {SUGGESTED_PROMPTS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    className="chat-quick-pill"
                    disabled={isTyping}
                    onClick={() => handleSuggestedPrompt(item)}
                  >
                    <Icon size={13} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <form className="chat-input-bar" onSubmit={handleFormSubmit}>
            <input
              type="text"
              className="chat-text-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                speechSupported
                  ? 'Message DukaanAI or tap the mic to speak (e.g. "I sold 5 packets of rice")...'
                  : 'Type a sale or business question (e.g. "I sold 5 packets of rice")...'
              }
              aria-label="Message DukaanAI"
              disabled={isTyping}
            />

            <button
              type="button"
              className={`composer-mic-btn ${isListening ? 'listening' : ''}`}
              onClick={isListening ? stopListening : startListening}
              disabled={isTyping}
              title={isListening ? 'Stop voice recognition' : 'Speak voice command'}
              aria-label={isListening ? 'Stop voice recognition' : 'Start voice recognition'}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <button
              type="submit"
              className="btn btn-primary btn-sm composer-send-btn"
              disabled={isTyping || !inputText.trim()}
              aria-label="Send command"
            >
              <Send size={15} />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
