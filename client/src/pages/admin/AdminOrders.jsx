import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import StatusTimeline from '../../components/StatusTimeline';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('/api/orders').then(r => r.json()).then(setOrders);
    const iv = setInterval(() => fetch('/api/orders').then(r => r.json()).then(setOrders), 5000);
    return () => clearInterval(iv);
  }, []);

  return (
    <div>
      <Navbar title="All Orders" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Platform Orders ({orders.length})</h2>

        {orders.length === 0 ? (
          <div className="glass-card empty-state"><div className="empty-state-icon">📦</div><p>No orders on the platform yet</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map(order => (
              <div key={order.id} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontWeight: '700' }}>Order #{order.id}</h3>
                    <p style={{ fontSize: '13px', color: '#94a3b8' }}>Consumer: {order.consumerId} → Farmer: {order.farmerId}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span className={`badge ${order.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>💳 {order.paymentStatus}</span>
                    <span className={`badge ${order.status === 'Completed' ? 'badge-success' : 'badge-info'}`}>{order.status}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '24px', fontSize: '14px', color: '#94a3b8', marginBottom: '12px' }}>
                  <span>💰 ₹{order.totalAmount}</span>
                  <span>⚖️ {order.totalWeight}kg</span>
                  <span>🚚 {order.vehicleType || '—'}</span>
                  <span>📅 {new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <StatusTimeline status={order.deliveryStatus || order.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
