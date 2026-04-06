import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import StatusTimeline from '../../components/StatusTimeline';
import toast from 'react-hot-toast';

export default function FarmerOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  const loadOrders = () => {
    fetch(`/api/orders?farmerId=${user.id}`).then(r => r.json()).then(setOrders);
  };

  useEffect(() => { loadOrders(); }, [user.id]);

  const updateStatus = async (orderId, status) => {
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    toast.success(`Order ${status.toLowerCase()}`);
    loadOrders();
  };

  return (
    <div>
      <Navbar title="Orders" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Incoming Orders</h2>

        {orders.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-state-icon">📦</div>
            <h3>No orders yet</h3>
            <p style={{ color: '#64748b' }}>Orders will appear here when consumers place them</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map(order => (
              <div key={order.id} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontWeight: '700', fontSize: '16px' }}>Order #{order.id}</h3>
                    <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                      {new Date(order.createdAt).toLocaleDateString()} · {order.location}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className={`badge ${order.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                      💳 {order.paymentStatus}
                    </span>
                    <span className={`badge ${order.status === 'Completed' ? 'badge-success' : order.status === 'Pending' ? 'badge-warning' : 'badge-info'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  {order.items?.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '24px' }}>{item.image}</span>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: '600' }}>{item.name}</span>
                        <span style={{ color: '#94a3b8', marginLeft: '8px' }}>x{item.quantity}</span>
                      </div>
                      <span style={{ fontWeight: '700', color: '#22c55e' }}>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginBottom: '16px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '14px' }}>Total: <strong style={{ color: '#f8fafc' }}>₹{order.totalAmount}</strong></span>
                  <span style={{ color: '#94a3b8', fontSize: '14px' }}>Weight: <strong style={{ color: '#f8fafc' }}>{order.totalWeight}kg</strong></span>
                  <span style={{ color: '#94a3b8', fontSize: '14px' }}>Vehicle: <strong style={{ color: '#fbbf24' }}>{order.vehicleType || '—'}</strong></span>
                </div>

                <StatusTimeline status={order.deliveryStatus || order.status} />

                {order.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                    <button className="btn btn-primary" onClick={() => updateStatus(order.id, 'Accepted')}>✅ Accept Order</button>
                    <button className="btn btn-danger" onClick={() => updateStatus(order.id, 'Rejected')}>❌ Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
