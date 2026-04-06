import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import Navbar from '../../components/Navbar';
import StatusTimeline from '../../components/StatusTimeline';

export default function ConsumerTracking() {
  const { orderId } = useParams();
  const socket = useSocket();
  const [order, setOrder] = useState(null);
  const [deliveryLocation, setDeliveryLocation] = useState({ lat: 13.6288, lng: 79.4192 });
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    fetch(`/api/orders`).then(r => r.json()).then(orders => {
      const o = orders.find(o => o.id === orderId);
      if (o) setOrder(o);
    });
  }, [orderId]);

  useEffect(() => {
    if (!socket) return;
    socket.on('location_update', (data) => {
      if (data.orderId === orderId) {
        setDeliveryLocation({ lat: data.lat, lng: data.lng });
      }
    });
    socket.on('delivery_update', (data) => {
      if (data.orderId === orderId) {
        setOrder(prev => prev ? { ...prev, deliveryStatus: data.deliveryStatus, status: data.status } : prev);
      }
    });
    return () => {
      socket.off('location_update');
      socket.off('delivery_update');
    };
  }, [socket, orderId]);

  // Demo simulation
  const startSimulation = () => {
    setSimulating(true);
    let step = 0;
    const farmerLat = 13.6288, farmerLng = 79.4192;
    const consumerLat = 13.6500, consumerLng = 79.4300;
    const totalSteps = 50;

    const interval = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      const lat = farmerLat + (consumerLat - farmerLat) * progress;
      const lng = farmerLng + (consumerLng - farmerLng) * progress;
      setDeliveryLocation({ lat, lng });

      if (socket) {
        socket.emit('location_update', { orderId, lat, lng });
      }

      if (step >= totalSteps) {
        clearInterval(interval);
        setSimulating(false);
      }
    }, 500);
  };

  if (!order) return (
    <div>
      <Navbar title="Live Tracking" />
      <div className="glass-card empty-state"><div className="empty-state-icon">🔍</div><p>Order not found</p></div>
    </div>
  );

  return (
    <div>
      <Navbar title="Live Tracking" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>
          📍 Tracking Order #{order.id}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          {/* Map */}
          <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
            <div className="map-container" style={{ height: '500px', background: 'linear-gradient(135deg, rgba(22,163,74,0.05), rgba(59,130,246,0.05))', position: 'relative' }}>
              {/* Simulated map background */}
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.1, fontSize: '200px' }}>🗺️</div>

              {/* Grid lines */}
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                {[...Array(10)].map((_, i) => (
                  <g key={i}>
                    <line x1={`${i * 10}%`} y1="0" x2={`${i * 10}%`} y2="100%" stroke="rgba(255,255,255,0.03)" />
                    <line x1="0" y1={`${i * 10}%`} x2="100%" y2={`${i * 10}%`} stroke="rgba(255,255,255,0.03)" />
                  </g>
                ))}
                {/* Route line */}
                <line x1="20%" y1="70%" x2="80%" y2="30%" stroke="rgba(22,163,74,0.3)" strokeWidth="2" strokeDasharray="8,4" />
              </svg>

              {/* Farmer marker */}
              <div className="map-marker" style={{ left: '18%', top: '66%', background: 'rgba(22,163,74,0.2)', border: '2px solid #22c55e' }}>🧑‍🌾</div>

              {/* Delivery partner marker (animated) */}
              <div className="map-marker" style={{
                left: `${20 + ((deliveryLocation.lat - 13.6288) / (13.65 - 13.6288)) * 60}%`,
                top: `${70 - ((deliveryLocation.lng - 79.4192) / (79.43 - 79.4192)) * 40}%`,
                background: 'rgba(245,158,11,0.2)', border: '2px solid #f59e0b',
                boxShadow: '0 0 20px rgba(245,158,11,0.4)',
              }}>🚚</div>

              {/* Consumer marker */}
              <div className="map-marker" style={{ left: '78%', top: '26%', background: 'rgba(59,130,246,0.2)', border: '2px solid #3b82f6' }}>🏠</div>
            </div>
          </div>

          {/* Tracking Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Delivery Status</h3>
              <StatusTimeline status={order.deliveryStatus || order.status} />
            </div>

            {order.deliveryPartnerId && (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Delivery Partner</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '40px' }}>🚚</span>
                  <div>
                    <div style={{ fontWeight: '700' }}>Partner Assigned</div>
                    <div style={{ fontSize: '13px', color: '#94a3b8' }}>Vehicle: {order.vehicleType}</div>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                  📞 Call Partner
                </button>
              </div>
            )}

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Order Details</h3>
              {order.items?.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span>{item.image} {item.name} x{item.quantity}</span>
                  <span style={{ color: '#22c55e' }}>₹{item.price * item.quantity}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: '700', fontSize: '16px' }}>
                <span>Total</span>
                <span style={{ color: '#22c55e' }}>₹{order.totalAmount}</span>
              </div>
            </div>

            <button className={`btn ${simulating ? 'btn-danger' : 'btn-warning'}`} style={{ justifyContent: 'center' }}
              onClick={startSimulation} disabled={simulating}>
              {simulating ? '🔴 Simulating...' : '▶️ Demo: Simulate Delivery'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
