import { useEffect, useState } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function DoctorProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ specialization: '', experience: '', fee: '', bio: '' });

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const { data } = await API.get('/auth/profile');
      if (data.doctorProfile) {
        setProfile(data.doctorProfile);
        setForm({
          specialization: data.doctorProfile.specialization || '',
          experience: data.doctorProfile.experience || '',
          fee: data.doctorProfile.fee || '',
          bio: data.doctorProfile.bio || ''
        });
      }
    } catch { /* */ }
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      await API.put('/doctors/profile', form);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (!profile) return <div className="page"><p>Loading profile...</p></div>;

  return (
    <div className="page">
      <h1 className="page-title">My Profile</h1>
      <div className="card">
        <div className="approval-status">
          Status: <span className={`badge badge-${profile.isApproved ? 'confirmed' : 'pending'}`}>
            {profile.isApproved ? 'Approved' : 'Pending Approval'}
          </span>
        </div>
        <form onSubmit={save}>
          <div className="form-group">
            <label>Specialization</label>
            <input value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Experience (years)</label>
              <input type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Consultation Fee (₹)</label>
              <input type="number" value={form.fee} onChange={e => setForm({ ...form, fee: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={4} placeholder="Tell patients about yourself..." />
          </div>
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
