import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalEarnings: 0, totalOrders: 0, completedOrders: 0, pendingOrders: 0 });
  const [products, setProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetch(`/api/analytics/farmer/${user.id}`).then(r => r.json()).then(setStats);
    fetch(`/api/products?farmerId=${user.id}`).then(r => r.json()).then(setProducts);
    fetch(`/api/orders?farmerId=${user.id}`).then(r => r.json()).then(d => setRecentOrders(d.slice(0, 5)));
  }, [user.id]);

  const statCards = [
    { label: 'Total Earnings', value: `₹${stats.totalEarnings}`, icon: '💰', color: '#22c55e' },
    { label: 'Total Orders', value: stats.totalOrders, icon: '📦', color: '#3b82f6' },
    { label: 'Completed', value: stats.completedOrders, icon: '✅', color: '#8b5cf6' },
    { label: 'Pending', value: stats.pendingOrders, icon: '⏳', color: '#f59e0b' },
  ];

  return (
    <div>
      <Navbar title="Farmer Dashboard" />
      <div className="fade-in">
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px' }}>
            Welcome back, {user.name}! 👋
          </h2>
          <p style={{ color: '#94a3b8' }}>Here's your farm overview for today</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {statCards.map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-value" style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}dd)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {s.value}
                  </div>
                  <div className="stat-label">{s.label}</div>
                </div>
                <span style={{ fontSize: '32px' }}>{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>My Products</h3>
              <Link to="/farmer/add-product" className="btn btn-primary btn-sm">+ Add New</Link>
            </div>
            {products.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">🌾</div><p>No products yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {products.slice(0, 4).map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    <span style={{ fontSize: '32px' }}>{p.image}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '14px' }}>{p.name}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>{p.stock} {p.unit} in stock</div>
                    </div>
                    <div style={{ fontWeight: '700', color: '#22c55e' }}>₹{p.price}/{p.unit}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Recent Orders</h3>
              <Link to="/farmer/orders" style={{ color: '#22c55e', fontSize: '13px', textDecoration: 'none' }}>View All →</Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">📦</div><p>No orders yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recentOrders.map(o => (
                  <div key={o.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '14px' }}>Order #{o.id}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>{o.items?.length || 0} items · ₹{o.totalAmount}</div>
                    </div>
                    <span className={`badge ${o.status === 'Completed' ? 'badge-success' : o.status === 'Pending' ? 'badge-warning' : 'badge-info'}`}>
                      {o.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
