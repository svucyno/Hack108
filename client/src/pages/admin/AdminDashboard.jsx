import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
    fetch('/api/orders').then(r => r.json()).then(setOrders);
  }, []);

  const farmers = users.filter(u => u.role === 'farmer');
  const consumers = users.filter(u => u.role === 'consumer');
  const deliveryPartners = users.filter(u => u.role === 'delivery');
  const pendingVerification = farmers.filter(f => !f.verified);
  const totalRevenue = orders.filter(o => o.paymentStatus === 'Paid').reduce((s, o) => s + o.totalAmount, 0);
  const activeOrders = orders.filter(o => o.status !== 'Completed' && o.status !== 'Rejected');

  const stats = [
    { label: 'Total Revenue', value: `₹${totalRevenue}`, icon: '💰', color: '#22c55e' },
    { label: 'Total Orders', value: orders.length, icon: '📦', color: '#3b82f6' },
    { label: 'Active Orders', value: activeOrders.length, icon: '🔄', color: '#f59e0b' },
    { label: 'Total Users', value: users.length, icon: '👥', color: '#8b5cf6' },
    { label: 'Farmers', value: farmers.length, icon: '🧑‍🌾', color: '#22c55e' },
    { label: 'Consumers', value: consumers.length, icon: '🛒', color: '#3b82f6' },
    { label: 'Delivery Partners', value: deliveryPartners.length, icon: '🚚', color: '#f59e0b' },
    { label: 'Pending Verification', value: pendingVerification.length, icon: '⏳', color: '#ef4444' },
  ];

  return (
    <div>
      <Navbar title="Admin Dashboard" />
      <div className="fade-in">
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px' }}>Platform Overview</h2>
          <p style={{ color: '#94a3b8' }}>Manage and monitor FarmConnect</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {stats.slice(0, 4).map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-value" style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}dd)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
                <span style={{ fontSize: '32px' }}>{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {stats.slice(4).map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-value" style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}dd)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', fontSize: '28px' }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
                <span style={{ fontSize: '28px' }}>{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Recent Orders</h3>
          <div className="table-container">
            <table>
              <thead><tr><th>ID</th><th>Consumer</th><th>Farmer</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {orders.slice(0, 10).map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: '600' }}>#{o.id}</td>
                    <td>{o.consumerId}</td>
                    <td>{o.farmerId}</td>
                    <td style={{ fontWeight: '700', color: '#22c55e' }}>₹{o.totalAmount}</td>
                    <td><span className={`badge ${o.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{o.paymentStatus}</span></td>
                    <td><span className={`badge ${o.status === 'Completed' ? 'badge-success' : o.status === 'Pending' ? 'badge-warning' : 'badge-info'}`}>{o.status}</span></td>
                    <td style={{ fontSize: '13px', color: '#94a3b8' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
