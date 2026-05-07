import { useEffect, useState } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const { data } = await API.get('/admin/users'); setUsers(data); } catch {}
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await API.delete(`/admin/users/${id}`); toast.success('User deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="page">
      <h1 className="page-title">Manage Users</h1>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td>
                <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                <td>{u.phone || '—'}</td>
                <td>{u.role !== 'admin' && <button className="btn btn-sm btn-danger" onClick={() => remove(u._id)}>Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
