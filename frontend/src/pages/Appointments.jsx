import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const { data } = await API.get('/appointments/my');
      setAppointments(data);
    } catch { /* */ }
  };

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/appointments/${id}/status`, { status });
      toast.success(`Appointment ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const cancel = async (id) => {
    try {
      await API.delete(`/appointments/${id}`);
      toast.success('Appointment cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const statusClass = (s) => `badge badge-${s}`;

  return (
    <div className="page">
      <h1 className="page-title">{user.role === 'doctor' ? 'Patient Appointments' : 'My Appointments'}</h1>

      {appointments.length === 0 ? (
        <p className="empty">No appointments yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {user.role === 'doctor' ? <th>Patient</th> : <th>Doctor</th>}
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(apt => (
                <tr key={apt._id}>
                  <td>
                    {user.role === 'doctor'
                      ? apt.patientId?.name
                      : apt.doctorId?.userId?.name}
                  </td>
                  <td>{new Date(apt.date).toLocaleDateString()}</td>
                  <td>{apt.timeSlot}</td>
                  <td><span className={statusClass(apt.status)}>{apt.status}</span></td>
                  <td>{apt.reason || '—'}</td>
                  <td className="actions">
                    {user.role === 'doctor' && apt.status === 'pending' && (
                      <>
                        <button className="btn btn-sm btn-success" onClick={() => updateStatus(apt._id, 'confirmed')}>Confirm</button>
                        <button className="btn btn-sm btn-danger" onClick={() => updateStatus(apt._id, 'cancelled')}>Reject</button>
                      </>
                    )}
                    {user.role === 'patient' && apt.status !== 'cancelled' && (
                      <button className="btn btn-sm btn-danger" onClick={() => cancel(apt._id)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
