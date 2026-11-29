export default function VoiceWaveform({ levels = [], active = false }) {
  const safeLevels =
    levels.length > 0 ? levels : Array.from({ length: 18 }, () => 0.14);

  return (
    <div
      className={`waveform-container ${active ? 'active' : 'idle'}`}
      aria-hidden="true"
    >
      {safeLevels.map((level, index) => {
        const heightPx = active
          ? Math.max(8, Math.round(level * 40))
          : 7 + (index % 3) * 3;
        return (
          <span
            key={index}
            className="waveform-bar"
            style={{ height: `${heightPx}px` }}
          />
        );
      })}
    </div>
  );
}
