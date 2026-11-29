export default function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <div className="empty-state">
      {Icon && (
        <div className="empty-icon-circle">
          <Icon size={24} />
        </div>
      )}
      <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{title}</h3>
      <p style={{ fontSize: '0.9rem', maxWidth: 420, margin: '0 auto 16px' }}>{description}</p>
      {action}
    </div>
  );
}
