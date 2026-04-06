import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import Navbar from '../../components/Navbar';
import StatusTimeline from '../../components/StatusTimeline';
import toast from 'react-hot-toast';

const statusFlow = ['Assigned', 'Picked Up', 'Out for Delivery', 'Delivered'];

export default function DeliveryOrders() {
  const { user } = useAuth();
  const socket = useSocket();
  const [orders, setOrders] = useState([]);
  const [sharing, setSharing] = useState({});

  const loadOrders = useCallback(() => {
    fetch(`/api/orders?deliveryPartnerId=${user.id}`).then(r => r.json()).then(setOrders);
  }, [user.id]);

  useEffect(() => { loadOrders(); const iv = setInterval(loadOrders, 5000); return () => clearInterval(iv); }, [loadOrders]);

  const updateDeliveryStatus = async (orderId, status) => {
    await fetch(`/api/orders/${orderId}/delivery`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deliveryStatus: status }),
    });
    toast.success(`Status updated: ${status}`);
    loadOrders();
  };

  const getNextStatus = (currentStatus) => {
    const idx = statusFlow.indexOf(currentStatus);
    return idx < statusFlow.length - 1 ? statusFlow[idx + 1] : null;
  };

  const toggleLocationSharing = (orderId) => {
    if (sharing[orderId]) {
      // Stop sharing
      clearInterval(sharing[orderId]);
      setSharing(prev => { const n = { ...prev }; delete n[orderId]; return n; });
      toast.success('Stopped sharing location');
    } else {
      // Start simulated location sharing
      let step = 0;
      const interval = setInterval(() => {
        step++;
        const lat = 13.6288 + (step * 0.0005);
        const lng = 79.4192 + (step * 0.0003);
        if (socket) {
          socket.emit('location_update', { orderId, lat, lng, partnerId: user.id });
        }
        if (step >= 100) {
          clearInterval(interval);
          setSharing(prev => { const n = { ...prev }; delete n[orderId]; return n; });
        }
      }, 2000);
      setSharing(prev => ({ ...prev, [orderId]: interval }));
      toast.success('Sharing live location 📍');
    }
  };

  return (
    <div>
      <Navbar title="My Deliveries" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Assigned Deliveries</h2>

        {orders.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-state-icon">🚚</div>
            <h3>No deliveries assigned</h3>
            <p style={{ color: '#64748b', marginTop: '8px' }}>New deliveries will appear when orders are placed</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map(order => {
              const nextStatus = getNextStatus(order.deliveryStatus);
              return (
                <div key={order.id} className="glass-card" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontWeight: '700', fontSize: '16px' }}>Order #{order.id}</h3>
                      <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                        {order.farmerId} → {order.consumerId} · {order.location}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span className={`badge ${order.deliveryStatus === 'Delivered' ? 'badge-success' : 'badge-warning'}`}>
                        {order.deliveryStatus}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '24px', marginBottom: '16px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    {order.items?.map((item, i) => (
                      <span key={i} style={{ fontSize: '14px' }}>{item.image} {item.name} x{item.quantity}</span>
                    ))}
                    <span style={{ marginLeft: 'auto', fontWeight: '700', color: '#22c55e' }}>₹{order.totalAmount}</span>
                    <span style={{ color: '#94a3b8' }}>⚖️ {order.totalWeight}kg</span>
                  </div>

                  <StatusTimeline status={order.deliveryStatus} />

                  <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                    {nextStatus && (
                      <button className="btn btn-primary" onClick={() => updateDeliveryStatus(order.id, nextStatus)}>
                        📦 Mark as: {nextStatus}
                      </button>
                    )}
                    {order.deliveryStatus !== 'Delivered' && (
                      <button
                        className={`btn ${sharing[order.id] ? 'btn-danger' : 'btn-warning'}`}
                        onClick={() => toggleLocationSharing(order.id)}
                      >
                        {sharing[order.id] ? '⏹ Stop Sharing' : '📍 Share Location'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
