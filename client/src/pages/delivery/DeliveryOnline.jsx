import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function DeliveryOnline() {
  const { user } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [myPos, setMyPos] = useState({ x: 50, y: 60 }); // Percentage positions
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [delivering, setDelivering] = useState(false);
  const animRef = useRef(null);

  useEffect(() => {
    fetch(`/api/orders?deliveryPartnerId=${user.id}`).then(r => r.json()).then(data => {
      setOrders(data.filter(o => o.deliveryStatus !== 'Delivered'));
    });
    const iv = setInterval(() => {
      fetch(`/api/orders?deliveryPartnerId=${user.id}`).then(r => r.json()).then(data => {
        setOrders(data.filter(o => o.deliveryStatus !== 'Delivered'));
      });
    }, 5000);
    return () => clearInterval(iv);
  }, [user.id]);

  // Simulate GPS movement
  const simulateDelivery = (order) => {
    if (delivering) return;
    setDelivering(true);
    setSelectedOrder(order);
    toast.success('Starting delivery navigation 🗺️');

    const consumerPos = { x: 75, y: 25 }; // Consumer target position
    const farmerPos = { x: 25, y: 75 }; // Farmer pickup position
    let step = 0;
    const totalSteps = 60;
    const startPos = { ...myPos };

    // First go to farmer, then to consumer
    animRef.current = setInterval(() => {
      step++;
      const progress = step / totalSteps;

      let targetX, targetY;
      if (progress <= 0.4) {
        // Going to farmer
        const p = progress / 0.4;
        targetX = startPos.x + (farmerPos.x - startPos.x) * p;
        targetY = startPos.y + (farmerPos.y - startPos.y) * p;
      } else {
        // Going to consumer
        const p = (progress - 0.4) / 0.6;
        targetX = farmerPos.x + (consumerPos.x - farmerPos.x) * p;
        targetY = farmerPos.y + (consumerPos.y - farmerPos.y) * p;
      }

      setMyPos({ x: targetX, y: targetY });

      // Emit location updates
      if (socket) {
        socket.emit('location_update', {
          orderId: order.id, lat: 13.6288 + (targetY * 0.001),
          lng: 79.4192 + (targetX * 0.001), partnerId: user.id,
        });
      }

      // Update delivery status at milestones
      if (step === Math.round(totalSteps * 0.4)) {
        fetch(`/api/orders/${order.id}/delivery`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deliveryStatus: 'Picked Up' }),
        });
        toast.success('📦 Order picked up from farmer!');
      }

      if (step === Math.round(totalSteps * 0.7)) {
        fetch(`/api/orders/${order.id}/delivery`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deliveryStatus: 'Out for Delivery' }),
        });
        toast('🚚 Out for delivery!');
      }

      if (step >= totalSteps) {
        clearInterval(animRef.current);
        fetch(`/api/orders/${order.id}/delivery`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deliveryStatus: 'Delivered' }),
        });
        toast.success('✅ Order delivered successfully!');
        setDelivering(false);
        setSelectedOrder(null);
        setMyPos({ x: 50, y: 60 });
      }
    }, 500);
  };

  useEffect(() => {
    return () => { if (animRef.current) clearInterval(animRef.current); };
  }, []);

  return (
    <div style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
      {/* Map Area */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, #1a2332 0%, #0f1923 100%)',
      }}>
        {/* Grid */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {[...Array(20)].map((_, i) => (
            <g key={i}>
              <line x1={`${i * 5}%`} y1="0" x2={`${i * 5}%`} y2="100%" stroke="rgba(255,255,255,0.02)" />
              <line x1="0" y1={`${i * 5}%`} x2="100%" y2={`${i * 5}%`} stroke="rgba(255,255,255,0.02)" />
            </g>
          ))}
          {/* Road lines */}
          <line x1="25%" y1="10%" x2="25%" y2="90%" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          <line x1="10%" y1="50%" x2="90%" y2="50%" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          <line x1="75%" y1="10%" x2="75%" y2="90%" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          <line x1="10%" y1="25%" x2="90%" y2="25%" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          {/* Delivery route line */}
          {selectedOrder && (
            <line x1={`${myPos.x}%`} y1={`${myPos.y}%`} x2="75%" y2="25%"
              stroke="rgba(34,197,94,0.4)" strokeWidth="2" strokeDasharray="6,4" />
          )}
        </svg>

        {/* Farmer marker */}
        <div style={{
          position: 'absolute', left: '25%', top: '75%', transform: 'translate(-50%, -50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
        }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '50%',
            background: 'rgba(34,197,94,0.15)', border: '2px solid #22c55e',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px',
          }}>🧑‍🌾</div>
          <span style={{ fontSize: '10px', color: '#22c55e', fontWeight: '700', background: 'rgba(0,0,0,0.6)', padding: '2px 8px', borderRadius: '4px' }}>Farmer</span>
        </div>

        {/* Consumer marker */}
        <div style={{
          position: 'absolute', left: '75%', top: '25%', transform: 'translate(-50%, -50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
        }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '50%',
            background: 'rgba(59,130,246,0.15)', border: '2px solid #3b82f6',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px',
          }}>🏠</div>
          <span style={{ fontSize: '10px', color: '#60a5fa', fontWeight: '700', background: 'rgba(0,0,0,0.6)', padding: '2px 8px', borderRadius: '4px' }}>Consumer</span>
        </div>

        {/* My position marker (animated) */}
        <div style={{
          position: 'absolute', left: `${myPos.x}%`, top: `${myPos.y}%`,
          transform: 'translate(-50%, -50%)', transition: 'all 0.5s ease',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', zIndex: 20,
        }}>
          <div style={{
            width: '50px', height: '50px', borderRadius: '50%',
            background: 'rgba(245,158,11,0.2)', border: '3px solid #f59e0b',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px',
            boxShadow: '0 0 30px rgba(245,158,11,0.4)',
            animation: delivering ? 'pulse-mic 2s ease-in-out infinite' : 'none',
          }}>{user?.avatar || '🚚'}</div>
          <span style={{ fontSize: '10px', color: '#fbbf24', fontWeight: '700', background: 'rgba(0,0,0,0.6)', padding: '2px 8px', borderRadius: '4px' }}>You</span>
        </div>
      </div>

      {/* Top Bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30,
        padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: 'linear-gradient(180deg, rgba(15,23,42,0.9) 0%, transparent 100%)',
      }}>
        <button onClick={() => navigate('/delivery')} style={{
          background: 'rgba(255,255,255,0.1)', border: 'none', color: '#f8fafc',
          padding: '10px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
        }}>
          ← Back
        </button>
        <div style={{
          padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '700',
          background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.3)',
        }}>
          🟢 Online
        </div>
      </div>

      {/* Bottom Order Card */}
      <div style={{
        position: 'absolute', bottom: '80px', left: '16px', right: '16px', zIndex: 30,
      }}>
        {orders.length === 0 ? (
          <div style={{
            background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px',
            padding: '24px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📍</div>
            <div style={{ fontWeight: '700', marginBottom: '4px' }}>Waiting for orders...</div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>New deliveries will appear here</div>
          </div>
        ) : (
          <div style={{
            background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(245,158,11,0.2)', borderRadius: '20px',
            padding: '20px', boxShadow: '0 -4px 30px rgba(0,0,0,0.4)',
          }}>
            {orders.map(order => (
              <div key={order.id} style={{ marginBottom: order !== orders[orders.length - 1] ? '12px' : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '15px' }}>Order #{order.id}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {order.items?.map(i => `${i.name} x${i.quantity}`).join(', ')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '800', color: '#22c55e' }}>₹{order.totalAmount}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{order.totalWeight}kg · {order.vehicleType}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => simulateDelivery(order)} disabled={delivering}
                    style={{
                      flex: 1, padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                      fontSize: '14px', fontWeight: '700', color: '#fff',
                      background: delivering ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #16a34a, #22c55e)',
                      boxShadow: delivering ? 'none' : '0 4px 15px rgba(22,163,74,0.3)',
                    }}>
                    {delivering ? '🔄 Delivering...' : '🚀 Start Delivery'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
