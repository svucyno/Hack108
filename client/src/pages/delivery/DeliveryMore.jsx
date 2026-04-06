import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function DeliveryMore() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const menuItems = [
    { label: 'My Profile', icon: '👤', desc: 'View and edit your profile', action: () => toast('Profile page coming soon!') },
    { label: 'Vehicle Details', icon: '🚗', desc: `${user?.vehicleType || 'Vehicle'} registered`, action: () => toast('Vehicle details coming soon!') },
    { label: 'Documents', icon: '📄', desc: 'License, RC, Insurance', action: () => toast('Documents page coming soon!') },
    { label: 'Bank Account', icon: '🏦', desc: 'Payment withdrawal settings', action: () => toast('Bank settings coming soon!') },
    { label: 'Delivery History', icon: '📦', desc: 'All past deliveries', action: () => navigate('/delivery/orders') },
    { label: 'Support & Help', icon: '💬', desc: 'Get help with issues', action: () => toast('Support page coming soon!') },
    { label: 'Settings', icon: '⚙️', desc: 'App preferences', action: () => toast('Settings coming soon!') },
    { label: 'Rate the App', icon: '⭐', desc: 'Share your feedback', action: () => toast('Thanks for your feedback! ⭐') },
  ];

  return (
    <div style={{ padding: '20px' }} className="fade-in">
      <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>⚙️ More</h2>

      {/* Profile Card */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(251,191,36,0.05))',
        border: '1px solid rgba(245,158,11,0.2)', borderRadius: '20px',
        padding: '24px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px',
      }}>
        <div style={{
          width: '64px', height: '64px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px',
        }}>
          {user?.avatar || '🚚'}
        </div>
        <div>
          <div style={{ fontSize: '18px', fontWeight: '800' }}>{user?.name}</div>
          <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>📞 {user?.phone}</div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <span className="badge badge-warning" style={{ textTransform: 'capitalize' }}>{user?.vehicleType || 'Vehicle'}</span>
            <span className="badge badge-success">Verified</span>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        {menuItems.map(item => (
          <div key={item.label} onClick={item.action} style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '14px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px',
            cursor: 'pointer', transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
          >
            <div style={{
              width: '42px', height: '42px', borderRadius: '12px',
              background: 'rgba(255,255,255,0.05)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: '20px',
            }}>
              {item.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: '600', fontSize: '14px' }}>{item.label}</div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{item.desc}</div>
            </div>
            <span style={{ color: '#64748b', fontSize: '18px' }}>›</span>
          </div>
        ))}
      </div>

      {/* Logout Button */}
      <button onClick={handleLogout} style={{
        width: '100%', padding: '16px', borderRadius: '14px',
        border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.06)',
        color: '#f87171', cursor: 'pointer', fontSize: '15px', fontWeight: '700',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        transition: 'all 0.2s',
      }}>
        🚪 Logout
      </button>

      <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', color: '#475569' }}>
        FarmConnect Partner v1.0 · Made with 💚
      </div>
    </div>
  );
}
