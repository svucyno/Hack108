import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

export default function FarmerProducts() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);

  const loadProducts = () => {
    fetch(`/api/products?farmerId=${user.id}`).then(r => r.json()).then(setProducts);
  };

  useEffect(() => { loadProducts(); }, [user.id]);

  const deleteProduct = async (id) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    toast.success('Product deleted');
    loadProducts();
  };

  return (
    <div>
      <Navbar title="My Products" />
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Product Catalog</h2>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>{products.length} products listed</p>
          </div>
          <Link to="/farmer/add-product" className="btn btn-primary">➕ Add Product</Link>
        </div>

        {products.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-state-icon">🌾</div>
            <h3>No products yet</h3>
            <p style={{ color: '#64748b', marginTop: '8px' }}>Start by adding your first product</p>
            <Link to="/farmer/add-product" className="btn btn-primary" style={{ marginTop: '16px' }}>Add Product</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {products.map(p => (
              <div key={p.id} className="product-card">
                <div className="product-image">{p.image}</div>
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h3 style={{ fontWeight: '700', fontSize: '16px' }}>{p.name}</h3>
                    <span className="badge badge-success">⭐ {p.rating?.toFixed(1) || 'N/A'}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', fontSize: '13px', color: '#94a3b8' }}>
                    <span>📦 {p.stock} {p.unit}</span>
                    <span>📍 {p.location}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ padding: '8px 12px', background: 'rgba(22,163,74,0.1)', borderRadius: '8px', flex: 1, textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Your Price</div>
                      <div style={{ fontWeight: '700', color: '#22c55e' }}>₹{p.price}/{p.unit}</div>
                    </div>
                    <div style={{ padding: '8px 12px', background: 'rgba(59,130,246,0.1)', borderRadius: '8px', flex: 1, textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Market</div>
                      <div style={{ fontWeight: '700', color: '#60a5fa' }}>₹{p.marketPrice}/{p.unit}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={() => deleteProduct(p.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
