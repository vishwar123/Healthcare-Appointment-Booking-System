import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';

const timeSlots = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM'];

export default function BookAppointment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get(`/doctors/${id}`).then(r => setDoctor(r.data)).catch(() => toast.error('Doctor not found'));
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/appointments/book', { doctorId: id, date, timeSlot, reason });
      toast.success('Appointment booked!');
      navigate('/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) return <div className="page"><p>Loading...</p></div>;

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate('/doctors')}><ArrowLeft size={18} /> Back</button>
      <h1 className="page-title">Book Appointment</h1>

      <div className="book-layout">
        <div className="doctor-detail-card">
          <div className="doctor-avatar large">{doctor.userId?.name?.[0]}</div>
          <h2>{doctor.userId?.name}</h2>
          <p className="doctor-spec">{doctor.specialization}</p>
          <p>{doctor.experience} years experience • ₹{doctor.fee} fee</p>
          {doctor.bio && <p className="doctor-bio">{doctor.bio}</p>}
        </div>

        <form className="book-form" onSubmit={handleBook}>
          <div className="form-group">
            <label><Calendar size={16} /> Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
          </div>
          <div className="form-group">
            <label><Clock size={16} /> Time Slot</label>
            <div className="time-slots">
              {timeSlots.map(slot => (
                <button type="button" key={slot} className={`slot ${timeSlot === slot ? 'active' : ''}`} onClick={() => setTimeSlot(slot)}>
                  {slot}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Reason (optional)</label>
            <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Describe your symptoms..." rows={3} />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading || !timeSlot}>
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
