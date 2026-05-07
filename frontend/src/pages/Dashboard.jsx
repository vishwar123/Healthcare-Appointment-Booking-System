import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { Calendar, Users, Stethoscope, Clock } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="stat-card" style={{ borderColor: color }}>
      <div className="stat-icon" style={{ background: color + '22', color }}><Icon size={22} /></div>
      <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ appointments: 0, doctors: 0, users: 0, pending: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      if (user.role === 'admin') {
        const [docs, users, appts] = await Promise.all([
          API.get('/admin/doctors'), API.get('/admin/users'), API.get('/admin/appointments')
        ]);
        setStats({
          doctors: docs.data.length,
          users: users.data.length,
          appointments: appts.data.length,
          pending: docs.data.filter(d => !d.isApproved).length
        });
      } else {
        const { data } = await API.get('/appointments/my');
        setStats({
          appointments: data.length,
          pending: data.filter(a => a.status === 'pending').length,
          confirmed: data.filter(a => a.status === 'confirmed').length,
          cancelled: data.filter(a => a.status === 'cancelled').length
        });
      }
    } catch { /* silent */ }
  };

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Welcome back, {user.name}!</p>

      <div className="stats-grid">
        {user.role === 'admin' ? (
          <>
            <StatCard icon={Stethoscope} label="Total Doctors" value={stats.doctors} color="#14b8a6" />
            <StatCard icon={Users} label="Total Users" value={stats.users} color="#8b5cf6" />
            <StatCard icon={Calendar} label="Total Appointments" value={stats.appointments} color="#f59e0b" />
            <StatCard icon={Clock} label="Pending Approvals" value={stats.pending} color="#ef4444" />
          </>
        ) : (
          <>
            <StatCard icon={Calendar} label="Total Appointments" value={stats.appointments} color="#14b8a6" />
            <StatCard icon={Clock} label="Pending" value={stats.pending} color="#f59e0b" />
            <StatCard icon={Calendar} label="Confirmed" value={stats.confirmed || 0} color="#22c55e" />
            <StatCard icon={Calendar} label="Cancelled" value={stats.cancelled || 0} color="#ef4444" />
          </>
        )}
      </div>
    </div>
  );
}
