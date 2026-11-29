import { Volume2, VolumeX, RotateCcw } from 'lucide-react';

export default function SpokenResponseBanner({
  text,
  isSpeaking,
  speechSupported,
  onReplay,
  onStop,
}) {
  if (!text) return null;

  return (
    <div className="spoken-banner" role="status" aria-live="polite">
      <div className="spoken-banner-left">
        <div className="spoken-icon" aria-hidden="true">
          <Volume2 size={18} />
        </div>
        <div>
          <div
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: '#4338ca',
              marginBottom: 4,
            }}
          >
            {isSpeaking ? 'Speaking Response...' : 'Assistant Response'}
          </div>
          <p style={{ fontSize: '0.96rem', fontWeight: 500, color: '#0f172a' }}>
            {text}
          </p>
          {!speechSupported && (
            <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4 }}>
              Browser speech synthesis is unavailable on this browser; text response displayed above.
            </p>
          )}
        </div>
      </div>

      {speechSupported && (
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {isSpeaking ? (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onStop}>
              <VolumeX size={15} />
              Stop
            </button>
          ) : (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onReplay}>
              <RotateCcw size={15} />
              Speak Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
