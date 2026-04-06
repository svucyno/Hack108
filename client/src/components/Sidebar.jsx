import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const sidebarConfig = {
  farmer: {
    title: 'Farmer Panel',
    icon: '🧑‍🌾',
    links: [
      { to: '/farmer', label: 'Dashboard', icon: '📊', end: true },
      { to: '/farmer/products', label: 'My Products', icon: '🌾' },
      { to: '/farmer/add-product', label: 'Add Product', icon: '➕' },
      { to: '/farmer/orders', label: 'Orders', icon: '📦' },
      { to: '/farmer/analytics', label: 'Earnings', icon: '💰' },
      { to: '/farmer/reviews', label: 'Reviews', icon: '⭐' },
    ],
  },
  consumer: {
    title: 'Consumer',
    icon: '🛒',
    links: [
      { to: '/consumer', label: 'Dashboard', icon: '🏠', end: true },
      { to: '/consumer/products', label: 'Browse Products', icon: '🥬' },
      { to: '/consumer/cart', label: 'My Cart', icon: '🛒' },
      { to: '/consumer/orders', label: 'My Orders', icon: '📦' },
    ],
  },
  admin: {
    title: 'Admin Panel',
    icon: '👨‍💼',
    links: [
      { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
      { to: '/admin/users', label: 'Manage Users', icon: '👥' },
      { to: '/admin/verify', label: 'Verify Farmers', icon: '✅' },
      { to: '/admin/orders', label: 'All Orders', icon: '📦' },
      { to: '/admin/analytics', label: 'Price Analytics', icon: '📈' },
      { to: '/admin/complaints', label: 'Complaints', icon: '📝' },
    ],
  },
  delivery: {
    title: 'Delivery Partner',
    icon: '🚚',
    links: [
      { to: '/delivery', label: 'Dashboard', icon: '📊', end: true },
      { to: '/delivery/orders', label: 'My Deliveries', icon: '📦' },
    ],
  },
};

export default function Sidebar({ role }) {
  const { user, logout } = useAuth();
  const config = sidebarConfig[role];

  return (
    <div className="sidebar">
      <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{ fontSize: '28px' }}>🌿</div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: '800', background: 'linear-gradient(135deg, #22c55e, #16a34a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              FarmConnect
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>{config.title}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '28px' }}>{user?.avatar}</div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '600' }}>{user?.name}</div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>{user?.phone}</div>
          </div>
        </div>
      </div>

      <nav style={{ padding: '16px 12px', flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {config.links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span style={{ fontSize: '18px' }}>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button
          onClick={() => { logout(); window.location.href = '/'; }}
          className="sidebar-link"
          style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}
        >
          <span style={{ fontSize: '18px' }}>🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
}
