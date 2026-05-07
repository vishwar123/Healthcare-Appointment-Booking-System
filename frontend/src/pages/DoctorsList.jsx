import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { Search, Star, IndianRupee } from 'lucide-react';

export default function DoctorsList() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('');
  const navigate = useNavigate();

  useEffect(() => { load(); }, [search, spec]);

  const load = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (spec) params.specialization = spec;
      const { data } = await API.get('/doctors', { params });
      setDoctors(data);
    } catch { /* */ }
  };

  return (
    <div className="page">
      <h1 className="page-title">Find Doctors</h1>
      <div className="filters">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search by name..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <input placeholder="Filter by specialization..." value={spec} onChange={e => setSpec(e.target.value)} className="filter-input" />
      </div>

      <div className="doctors-grid">
        {doctors.length === 0 && <p className="empty">No doctors found.</p>}
        {doctors.map(doc => (
          <div key={doc._id} className="doctor-card">
            <div className="doctor-avatar">{doc.userId?.name?.[0]}</div>
            <h3>{doc.userId?.name}</h3>
            <p className="doctor-spec">{doc.specialization}</p>
            <div className="doctor-meta">
              <span><Star size={14} /> {doc.experience} yrs exp</span>
              <span><IndianRupee size={14} /> {doc.fee}</span>
            </div>
            {doc.bio && <p className="doctor-bio">{doc.bio}</p>}
            <button className="btn btn-primary btn-full" onClick={() => navigate(`/book/${doc._id}`)}>
              Book Appointment
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
