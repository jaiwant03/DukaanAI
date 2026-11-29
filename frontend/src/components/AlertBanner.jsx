import { AlertCircle, X } from 'lucide-react';

export default function AlertBanner({ tone = 'danger', message, onDismiss }) {
  if (!message) return null;

  return (
    <div className={`alert-banner alert-${tone}`} role="alert">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onDismiss}
          style={{ padding: 4 }}
          aria-label="Dismiss message"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
