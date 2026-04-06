import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

export default function ConsumerProducts() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('all');
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('farmconnect_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(setProducts);
  }, []);

  useEffect(() => {
    localStorage.setItem('farmconnect_cart', JSON.stringify(cart));
  }, [cart]);

  const categories = ['all', ...new Set(products.map(p => p.category))];
  const filtered = category === 'all' ? products : products.filter(p => p.category === category);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(c => c.productId === product.id);
      if (existing) {
        return prev.map(c => c.productId === product.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, image: product.image, farmerId: product.farmerId, quantity: 1, unit: product.unit, weight: product.weight, location: product.location }];
    });
    toast.success(`${product.name} added to cart!`);
  };

  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  return (
    <div>
      <Navbar title="Browse Products" />
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Fresh Products</h2>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>{filtered.length} products available</p>
          </div>
          {cartCount > 0 && (
            <a href="/consumer/cart" className="btn btn-primary">🛒 Cart ({cartCount})</a>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textTransform: 'capitalize' }}>
              {c}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          {filtered.map(p => (
            <div key={p.id} className="product-card">
              <div className="product-image">{p.image}</div>
              <div style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={{ fontWeight: '700', fontSize: '16px' }}>{p.name}</h3>
                  <span className="badge badge-success">⭐ {p.rating?.toFixed(1)}</span>
                </div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '12px' }}>
                  📍 {p.location} · {p.stock} {p.unit} available
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ padding: '6px 10px', background: 'rgba(22,163,74,0.1)', borderRadius: '8px', flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>Farm Price</div>
                    <div style={{ fontWeight: '800', color: '#22c55e', fontSize: '16px' }}>₹{p.price}</div>
                  </div>
                  <div style={{ padding: '6px 10px', background: 'rgba(59,130,246,0.1)', borderRadius: '8px', flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>Market</div>
                    <div style={{ fontWeight: '700', color: '#60a5fa', fontSize: '16px', textDecoration: 'line-through' }}>₹{p.marketPrice}</div>
                  </div>
                </div>

                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '12px', padding: '6px 10px', background: 'rgba(139,92,246,0.08)', borderRadius: '8px', textAlign: 'center' }}>
                  💡 Price based on {p.location} market
                </div>

                <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => addToCart(p)}>
                  🛒 Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
