import { HelpCircle, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import VoiceAssistantStudio from '../components/VoiceAssistantStudio';

const VOICE_EXAMPLES = [
  {
    category: 'Record a Sale',
    items: [
      'I sold 5 packets of rice and 3 litres of cooking oil.',
      'Sold 2 kg of sugar and 4 milk packets.',
      '3 tea powder and 1 wheat flour.',
    ],
  },
  {
    category: 'Ask Business Questions',
    items: [
      'What are my total sales today?',
      'How much gross profit did I make today?',
      'How much rice stock is remaining?',
      'Which product sold the most?',
      'Which products need restocking?',
      'Show my recent transactions.',
    ],
  },
];

export default function VoiceAssistantPage() {
  const { products } = useStore();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Voice Assistant</h1>
          <p className="page-subtitle">
            Record multi-item sales or query live store metrics hands-free.
          </p>
        </div>
      </div>

      <VoiceAssistantStudio expanded />

      <div className="two-col-grid">
        <section className="card section-card">
          <div className="section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <HelpCircle size={18} color="#2563eb" />
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Supported Voice Commands</h2>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            {VOICE_EXAMPLES.map((group) => (
              <div key={group.category}>
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#64748b',
                    marginBottom: 8,
                  }}
                >
                  {group.category}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
                  {group.items.map((line) => (
                    <li key={line} style={{ fontSize: '0.92rem', color: '#334155' }}>
                      &ldquo;{line}&rdquo;
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="card section-card">
          <div className="section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Package size={18} color="#6d28d9" />
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Available Products & Rates</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Selling Price</th>
                  <th>Available Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod._id}>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{prod.productName}</td>
                    <td className="tabular-nums">{formatINR(prod.sellingPrice)}</td>
                    <td className="tabular-nums">
                      {prod.availableStock} {prod.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
