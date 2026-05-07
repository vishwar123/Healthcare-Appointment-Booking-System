import { useEffect, useState } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const { data } = await API.get('/admin/doctors');
      setDoctors(data);
    } catch { /* */ }
  };

  const toggle = async (id, approved) => {
    try {
      await API.put(`/admin/doctors/${id}`, { isApproved: approved });
      toast.success(approved ? 'Doctor approved' : 'Doctor rejected');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="page">
      <h1 className="page-title">Manage Doctors</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Specialization</th>
              <th>Experience</th>
              <th>Fee</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map(doc => (
              <tr key={doc._id}>
                <td>{doc.userId?.name}</td>
                <td>{doc.userId?.email}</td>
                <td>{doc.specialization}</td>
                <td>{doc.experience} yrs</td>
                <td>₹{doc.fee}</td>
                <td><span className={`badge badge-${doc.isApproved ? 'confirmed' : 'pending'}`}>{doc.isApproved ? 'Approved' : 'Pending'}</span></td>
                <td className="actions">
                  {!doc.isApproved ? (
                    <button className="btn btn-sm btn-success" onClick={() => toggle(doc._id, true)}>Approve</button>
                  ) : (
                    <button className="btn btn-sm btn-danger" onClick={() => toggle(doc._id, false)}>Revoke</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
