import { useNotifications } from '../context/NotificationContext';
import { useState } from 'react';

export default function Navbar({ title }) {
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <div className="navbar">
      <h1 style={{ fontSize: '20px', fontWeight: '700' }}>{title}</h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ position: 'relative' }}>
          <div
            className="notification-bell"
            onClick={() => { setShowDropdown(!showDropdown); if (!showDropdown) markAllRead(); }}
          >
            🔔
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </div>

          {showDropdown && (
            <div style={{
              position: 'absolute', right: 0, top: '40px', width: '340px',
              background: 'rgba(15, 23, 42, 0.98)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px',
              maxHeight: '400px', overflowY: 'auto', zIndex: 100,
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            }}>
              <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)', fontWeight: '700', fontSize: '14px' }}>
                Notifications
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                  No notifications yet
                </div>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <div key={n.id} style={{
                    padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)',
                    display: 'flex', gap: '12px', alignItems: 'flex-start',
                    background: n.read ? 'transparent' : 'rgba(22, 163, 74, 0.05)',
                  }}>
                    <span style={{ fontSize: '20px' }}>{n.icon}</span>
                    <div>
                      <div style={{ fontSize: '13px', color: '#e2e8f0' }}>{n.message}</div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{n.time}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
