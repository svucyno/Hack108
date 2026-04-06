import { useNotifications } from '../../context/NotificationContext';

export default function DeliveryNotifications() {
  const { notifications, markAllRead } = useNotifications();

  return (
    <div style={{ padding: '20px' }} className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800' }}>🔔 Notifications</h2>
        {notifications.length > 0 && (
          <button onClick={markAllRead} style={{
            background: 'none', border: '1px solid rgba(255,255,255,0.1)',
            color: '#94a3b8', padding: '6px 14px', borderRadius: '8px',
            cursor: 'pointer', fontSize: '12px', fontWeight: '600',
          }}>
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <div style={{ fontSize: '56px', marginBottom: '16px' }}>🔕</div>
          <h3 style={{ fontWeight: '700', marginBottom: '8px', color: '#94a3b8' }}>No Notifications</h3>
          <p style={{ fontSize: '14px' }}>You'll receive alerts for new orders and updates here</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {notifications.map(n => (
            <div key={n.id} style={{
              background: n.read ? 'rgba(255,255,255,0.02)' : 'rgba(34,197,94,0.04)',
              border: `1px solid ${n.read ? 'rgba(255,255,255,0.04)' : 'rgba(34,197,94,0.15)'}`,
              borderRadius: '14px', padding: '16px',
              display: 'flex', gap: '14px', alignItems: 'flex-start',
              transition: 'all 0.2s',
            }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.05)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0,
              }}>
                {n.icon || '🔔'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', color: '#e2e8f0', lineHeight: '1.5' }}>{n.message}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>{n.time}</div>
              </div>
              {!n.read && (
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', flexShrink: 0, marginTop: '6px' }} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
