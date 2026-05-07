import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function AdminAppointments() {
  const [appts, setAppts] = useState([]);
  useEffect(() => {
    API.get('/admin/appointments').then(r => setAppts(r.data)).catch(() => {});
  }, []);

  return (
    <div className="page">
      <h1 className="page-title">All Appointments</h1>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Reason</th></tr></thead>
          <tbody>
            {appts.map(a => (
              <tr key={a._id}>
                <td>{a.patientId?.name}</td>
                <td>{a.doctorId?.userId?.name}</td>
                <td>{new Date(a.date).toLocaleDateString()}</td>
                <td>{a.timeSlot}</td>
                <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                <td>{a.reason || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
