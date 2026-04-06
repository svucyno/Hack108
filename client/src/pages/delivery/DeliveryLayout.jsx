import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import VoiceAssistant from '../../components/VoiceAssistant';

const bottomTabs = [
  { to: '/delivery', label: 'Home', icon: '🏠', end: true },
  { to: '/delivery/earnings', label: 'Earnings', icon: '💰' },
  { to: '/delivery/shifts', label: 'My Shifts', icon: '📅' },
  { to: '/delivery/notifications', label: 'Alerts', icon: '🔔' },
  { to: '/delivery/more', label: 'More', icon: '⋯' },
];

export default function DeliveryLayout() {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();

  // Full-screen mode for online/map view
  const isOnline = location.pathname === '/delivery/online';

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg, #0f172a 0%, #1a1a2e 100%)' }}>
      {/* Top Header (hidden in online mode) */}
      {!isOnline && (
        <div style={{
          padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)', position: 'sticky', top: 0, zIndex: 40,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '28px' }}>{user.avatar || '🚚'}</div>
            <div>
              <div style={{ fontWeight: '700', fontSize: '15px' }}>{user.name}</div>
              <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'capitalize' }}>
                {user.vehicleType || 'Delivery'} Partner
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700',
              background: user.isOnline ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
              color: user.isOnline ? '#4ade80' : '#f87171',
              border: `1px solid ${user.isOnline ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
            }}>
              {user.isOnline ? '● Online' : '○ Offline'}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div style={{ flex: 1, paddingBottom: isOnline ? 0 : '80px', overflow: 'auto' }}>
        <Outlet />
      </div>

      {/* Bottom Navigation Bar */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(15,23,42,0.98)', backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', justifyContent: 'space-around', padding: '8px 0 12px',
        boxShadow: '0 -4px 30px rgba(0,0,0,0.3)',
      }}>
        {bottomTabs.map(tab => (
          <NavLink key={tab.to} to={tab.to} end={tab.end}
            style={({ isActive }) => ({
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
              textDecoration: 'none', padding: '6px 16px', borderRadius: '12px',
              transition: 'all 0.2s', position: 'relative',
              color: isActive ? '#22c55e' : '#64748b',
              background: isActive ? 'rgba(34,197,94,0.08)' : 'transparent',
            })}
          >
            <span style={{ fontSize: '22px', position: 'relative' }}>
              {tab.icon}
              {tab.label === 'Alerts' && unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-4px', right: '-8px', width: '16px', height: '16px',
                  background: '#ef4444', borderRadius: '50%', fontSize: '10px', fontWeight: '800',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                }}>{unreadCount}</span>
              )}
            </span>
            <span style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.3px' }}>{tab.label}</span>
          </NavLink>
        ))}
      </div>
      <VoiceAssistant role="delivery" />
    </div>
  );
}
