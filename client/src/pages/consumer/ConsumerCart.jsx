import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

export default function ConsumerCart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('farmconnect_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [paying, setPaying] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paymentStep, setPaymentStep] = useState('select'); // select | processing | success
  const [upiId, setUpiId] = useState('success@razorpay');

  useEffect(() => {
    localStorage.setItem('farmconnect_cart', JSON.stringify(cart));
  }, [cart]);

  const updateQty = (productId, delta) => {
    setCart(prev => prev.map(c => c.productId === productId ? { ...c, quantity: Math.max(1, c.quantity + delta) } : c));
  };

  const removeItem = (productId) => {
    setCart(prev => prev.filter(c => c.productId !== productId));
    toast.success('Item removed');
  };

  const total = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const totalWeight = cart.reduce((s, c) => s + (c.weight || 1) * c.quantity, 0);

  const openPayment = () => {
    if (cart.length === 0) return toast.error('Cart is empty');
    setShowPaymentModal(true);
    setPaymentStep('select');
    setPaymentMethod('upi');
  };

  const processPayment = async () => {
    setPaymentStep('processing');

    // Group by farmer
    const farmerGroups = {};
    cart.forEach(item => {
      if (!farmerGroups[item.farmerId]) farmerGroups[item.farmerId] = [];
      farmerGroups[item.farmerId].push(item);
    });

    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    try {
      // Create backend order
      const payRes = await fetch('/api/create-order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      });
      await payRes.json();

      // Create orders for each farmer
      for (const [farmerId, items] of Object.entries(farmerGroups)) {
        const orderTotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
        const orderRes = await fetch('/api/orders', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            consumerId: user.id, farmerId, items, totalAmount: orderTotal,
            location: user.location || items[0]?.location || 'tirupati',
          }),
        });
        const order = await orderRes.json();

        // Verify payment
        await fetch('/api/verify-payment', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: 'rzp_demo_' + Date.now(),
            razorpay_payment_id: 'pay_demo_' + Date.now(),
            razorpay_signature: 'sig_demo',
            orderId: order.id,
          }),
        });
      }

      setPaymentStep('success');

      // Auto-redirect after success animation
      setTimeout(() => {
        setCart([]);
        localStorage.removeItem('farmconnect_cart');
        setShowPaymentModal(false);
        toast.success('Payment successful! Order placed! 🎉');
        navigate('/consumer/orders');
      }, 2000);

    } catch (err) {
      toast.error('Payment failed. Please try again.');
      setPaymentStep('select');
    }
  };

  const paymentMethods = [
    { id: 'upi', label: 'UPI', icon: '📱', desc: 'Pay using any UPI app' },
    { id: 'card', label: 'Card', icon: '💳', desc: 'Credit/Debit Card' },
    { id: 'netbanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
  ];

  return (
    <div>
      <Navbar title="My Cart" />
      <div className="fade-in">
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>Shopping Cart</h2>

        {cart.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-state-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p style={{ color: '#64748b', marginTop: '8px' }}>Browse products and add items to your cart</p>
            <a href="/consumer/products" className="btn btn-primary" style={{ marginTop: '16px' }}>Browse Products</a>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {cart.map(item => (
                  <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    <span style={{ fontSize: '40px' }}>{item.image}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '700', fontSize: '15px' }}>{item.name}</div>
                      <div style={{ fontSize: '13px', color: '#94a3b8' }}>₹{item.price}/{item.unit}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => updateQty(item.productId, -1)}>−</button>
                      <span style={{ fontWeight: '700', fontSize: '16px', minWidth: '24px', textAlign: 'center' }}>{item.quantity}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => updateQty(item.productId, 1)}>+</button>
                    </div>
                    <div style={{ fontWeight: '700', color: '#22c55e', fontSize: '16px', minWidth: '70px', textAlign: 'right' }}>
                      ₹{item.price * item.quantity}
                    </div>
                    <button onClick={() => removeItem(item.productId)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '18px' }}>✕</button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="glass-card" style={{ padding: '24px', position: 'sticky', top: '90px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px' }}>Order Summary</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '14px' }}>
                    <span>Items ({cart.length})</span>
                    <span>₹{total}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '14px' }}>
                    <span>Total Weight</span>
                    <span>{totalWeight} kg</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '14px' }}>
                    <span>Delivery</span>
                    <span style={{ color: '#22c55e' }}>Free</span>
                  </div>
                  <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '18px' }}>
                    <span>Total</span>
                    <span style={{ color: '#22c55e' }}>₹{total}</span>
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '16px' }} onClick={openPayment} disabled={paying}>
                  {paying ? '⏳ Processing...' : '💳 Pay Now'}
                </button>
                <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '12px', color: '#64748b' }}>
                  🔒 Secured by Razorpay
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ====== Payment Modal ====== */}
      {showPaymentModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)',
        }} onClick={() => paymentStep === 'select' && setShowPaymentModal(false)}>
          <div style={{
            background: 'linear-gradient(145deg, #1a2332, #0f1923)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px',
            width: '100%', maxWidth: '440px', overflow: 'hidden',
            boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
            animation: 'slideUp 0.3s ease',
          }} onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div style={{
              padding: '24px', background: 'linear-gradient(135deg, rgba(22,163,74,0.15), rgba(34,197,94,0.05))',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #16a34a, #22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🌿</div>
                <div>
                  <div style={{ fontWeight: '800', fontSize: '16px', color: '#f8fafc' }}>FarmConnect</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Secure Payment</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '800', fontSize: '22px', color: '#22c55e' }}>₹{total}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Incl. all taxes</div>
              </div>
            </div>

            {/* Payment Steps */}
            <div style={{ padding: '24px' }}>
              {paymentStep === 'select' && (
                <>
                  {/* Method Selection */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#94a3b8', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Payment Method
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {paymentMethods.map(m => (
                        <div key={m.id}
                          onClick={() => setPaymentMethod(m.id)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px',
                            borderRadius: '14px', cursor: 'pointer', transition: 'all 0.2s',
                            background: paymentMethod === m.id ? 'rgba(22,163,74,0.12)' : 'rgba(255,255,255,0.03)',
                            border: `2px solid ${paymentMethod === m.id ? 'rgba(22,163,74,0.5)' : 'rgba(255,255,255,0.06)'}`,
                          }}>
                          <span style={{ fontSize: '24px' }}>{m.icon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: '600', fontSize: '14px', color: '#f8fafc' }}>{m.label}</div>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>{m.desc}</div>
                          </div>
                          <div style={{
                            width: '20px', height: '20px', borderRadius: '50%',
                            border: `2px solid ${paymentMethod === m.id ? '#22c55e' : 'rgba(255,255,255,0.2)'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {paymentMethod === m.id && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e' }} />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment Details Form */}
                  {paymentMethod === 'upi' && (
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>UPI ID</label>
                      <input className="input" value={upiId} onChange={e => setUpiId(e.target.value)}
                        placeholder="yourname@upi" style={{ background: 'rgba(255,255,255,0.05)' }} />
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>✅ Test UPI: success@razorpay</div>
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>Card Number</label>
                      <input className="input" defaultValue="4111 1111 1111 1111" placeholder="1234 5678 9012 3456" style={{ marginBottom: '12px', background: 'rgba(255,255,255,0.05)' }} />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '4px' }}>Expiry</label>
                          <input className="input" defaultValue="12/28" placeholder="MM/YY" style={{ background: 'rgba(255,255,255,0.05)' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '4px' }}>CVV</label>
                          <input className="input" defaultValue="123" placeholder="123" type="password" style={{ background: 'rgba(255,255,255,0.05)' }} />
                        </div>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>✅ Test Card: 4111 1111 1111 1111</div>
                    </div>
                  )}

                  {paymentMethod === 'netbanking' && (
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>Select Bank</label>
                      <select className="input" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <option value="sbi">State Bank of India</option>
                        <option value="hdfc">HDFC Bank</option>
                        <option value="icici">ICICI Bank</option>
                        <option value="axis">Axis Bank</option>
                        <option value="kotak">Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  )}

                  {/* Order Items Summary */}
                  <div style={{ padding: '14px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: '600' }}>ORDER ITEMS</div>
                    {cart.map(item => (
                      <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '13px' }}>
                        <span style={{ color: '#94a3b8' }}>{item.image} {item.name} × {item.quantity}</span>
                        <span style={{ color: '#f8fafc', fontWeight: '600' }}>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Pay Button */}
                  <button className="btn btn-primary" style={{
                    width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px',
                    borderRadius: '14px', fontWeight: '800',
                  }} onClick={processPayment}>
                    🔒 Pay ₹{total}
                  </button>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '16px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Powered by</span>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#3b82f6' }}>Razorpay</span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>|</span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>🔒 256-bit SSL</span>
                  </div>
                </>
              )}

              {paymentStep === 'processing' && (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{
                    width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 20px',
                    border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#22c55e',
                    animation: 'spin 1s linear infinite',
                  }} />
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  <h3 style={{ fontWeight: '700', fontSize: '18px', marginBottom: '8px' }}>Processing Payment</h3>
                  <p style={{ color: '#94a3b8', fontSize: '14px' }}>Please wait while we confirm your payment...</p>
                  <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(245,158,11,0.1)', borderRadius: '12px', fontSize: '13px', color: '#fbbf24' }}>
                    ⚠️ Do not close this window
                  </div>
                </div>
              )}

              {paymentStep === 'success' && (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{
                    width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 20px',
                    background: 'linear-gradient(135deg, rgba(22,163,74,0.2), rgba(34,197,94,0.1))',
                    border: '2px solid #22c55e', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '40px',
                    animation: 'fadeIn 0.5s ease',
                  }}>
                    ✅
                  </div>
                  <h3 style={{ fontWeight: '800', fontSize: '20px', marginBottom: '8px', color: '#22c55e' }}>Payment Successful!</h3>
                  <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>₹{total} paid via {paymentMethods.find(m => m.id === paymentMethod)?.label}</p>
                  <p style={{ color: '#64748b', fontSize: '13px' }}>Redirecting to orders...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
