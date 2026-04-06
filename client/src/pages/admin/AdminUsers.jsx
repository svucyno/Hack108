import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all');

  const loadUsers = () => fetch('/api/users').then(r => r.json()).then(setUsers);
  useEffect(() => { loadUsers(); }, []);

  const toggleBlock = async (id) => {
    await fetch(`/api/users/${id}/block`, { method: 'PUT' });
    toast.success('User status updated');
    loadUsers();
  };

  const filtered = filter === 'all' ? users : users.filter(u => u.role === filter);

  return (
    <div>
      <Navbar title="Manage Users" />
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '800' }}>All Users</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['all', 'farmer', 'consumer', 'delivery', 'admin'].map(f => (
              <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>{f}</button>
            ))}
          </div>
        </div>

        <div className="glass-card table-container">
          <table>
            <thead><tr><th>User</th><th>Role</th><th>Phone</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>{u.avatar}</span>
                      <div>
                        <div style={{ fontWeight: '600', color: '#f8fafc' }}>{u.name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={`badge ${u.role === 'farmer' ? 'badge-success' : u.role === 'consumer' ? 'badge-info' : u.role === 'delivery' ? 'badge-warning' : 'badge-purple'}`} style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                  <td>{u.phone}</td>
                  <td style={{ textTransform: 'capitalize' }}>{u.location || '—'}</td>
                  <td>
                    {u.blocked ? <span className="badge badge-danger">Blocked</span> : <span className="badge badge-success">Active</span>}
                    {u.role === 'farmer' && (u.verified ? <span className="badge badge-info" style={{ marginLeft: '6px' }}>Verified</span> : <span className="badge badge-warning" style={{ marginLeft: '6px' }}>Unverified</span>)}
                  </td>
                  <td>
                    <button className={`btn btn-sm ${u.blocked ? 'btn-primary' : 'btn-danger'}`} onClick={() => toggleBlock(u.id)}>
                      {u.blocked ? 'Unblock' : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
