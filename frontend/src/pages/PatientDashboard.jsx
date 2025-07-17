import { useEffect, useState } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

function PatientDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [filters, setFilters] = useState({ specialization: '', city: '' });
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentData, setAppointmentData] = useState({ date: '', time: '', address: '' });
  const [message, setMessage] = useState('');
  const [myAppointments, setMyAppointments] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewTarget, setReviewTarget] = useState(null);

  const fetchDoctors = async () => {
    try {
      const res = await axios.get('/patient/doctors', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: filters
      });
      setDoctors(res.data);
    } catch {
      console.log('Failed to fetch doctors');
    }
  };

  const fetchMyAppointments = async () => {
    try {
      const res = await axios.get('/patient/appointments', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setMyAppointments(res.data);
    } catch {
      console.log('Failed to fetch appointments');
    }
  };

  useEffect(() => {
    fetchDoctors();
    fetchMyAppointments();
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const openBooking = (doctor) => {
    setSelectedDoctor(doctor);
    setAppointmentData({ date: '', time: '', address: '' });
    setMessage('');
  };

  const submitBooking = async () => {
    try {
      await axios.post('/patient/appointments', {
        doctorId: selectedDoctor._id,
        ...appointmentData
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setMessage('Appointment booked!');
      setSelectedDoctor(null);
      fetchMyAppointments();
    } catch (err) {
      setMessage(err.response?.data?.msg || 'Booking failed');
    }
  };

  const cancelAppointment = async (id) => {
    try {
      await axios.delete(`/patient/appointments/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchMyAppointments();
    } catch {
      alert('Cancel failed');
    }
  };

  const submitReview = async () => {
    try {
      await axios.post('/patient/reviews', {
        doctorId: reviewTarget.doctor._id,
        rating,
        text: reviewText
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setReviewText('');
      setRating(5);
      setReviewTarget(null);
      alert('Review submitted!');
    } catch {
      alert('Review failed');
    }
  };

  return (
    <>
      <Navbar />
      <div className="px-6 py-10 bg-gray-100 min-h-screen">
        <h2 className="text-3xl font-extrabold text-gray-700 mb-6">Find a Doctor</h2>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <input
            type="text"
            name="specialization"
            placeholder="Specialization"
            value={filters.specialization}
            onChange={handleFilterChange}
            className="p-3 border rounded-md w-full md:w-1/3 focus:ring-2 focus:ring-violet-500"
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={filters.city}
            onChange={handleFilterChange}
            className="p-3 border rounded-md w-full md:w-1/3 focus:ring-2 focus:ring-violet-500"
          />
        </div>

        {doctors.length === 0 ? (
          <p className="text-gray-600">No doctors found.</p>
        ) : (
          <div className="overflow-auto">
            <table className="min-w-full bg-white rounded shadow text-sm">
              <thead className="bg-sky-500 text-white">
                <tr>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Specialization</th>
                  <th className="p-3 text-left">Qualifications</th>
                  <th className="p-3 text-left">Location</th>
                  <th className="p-3 text-left">Rating</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doc) => (
                  <tr key={doc._id} className="border-b">
                    <td className="p-3">{doc.user.name}</td>
                    <td className="p-3">{doc.specialization}</td>
                    <td className="p-3">{doc.qualifications}</td>
                    <td className="p-3">{doc.location?.address || '-'}</td>
                    <td className="p-3">{doc.averageRating.toFixed(1)} ⭐</td>
                    <td className="p-3">
                      <button
                        onClick={() => openBooking(doc)}
                        className="px-3 py-1 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition cursor-pointer"
                      >
                        Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedDoctor && (
          <div className="bg-white shadow-md rounded p-6 mt-8">
            <h3 className="text-xl font-bold mb-4 text-violet-700">
              Book Appointment with {selectedDoctor.user.name}
            </h3>

            <input
              type="date"
              value={appointmentData.date}
              onChange={(e) => setAppointmentData({ ...appointmentData, date: e.target.value })}
              className="w-full mb-4 p-3 border rounded focus:ring-2 focus:ring-violet-500"
            />
            <input
              type="text"
              placeholder="Time slot (e.g. 10:00-11:00)"
              value={appointmentData.time}
              onChange={(e) => setAppointmentData({ ...appointmentData, time: e.target.value })}
              className="w-full mb-4 p-3 border rounded focus:ring-2 focus:ring-violet-500"
            />
            <input
              type="text"
              placeholder="Your address"
              value={appointmentData.address}
              onChange={(e) => setAppointmentData({ ...appointmentData, address: e.target.value })}
              className="w-full mb-4 p-3 border rounded focus:ring-2 focus:ring-violet-500"
            />

            <div className="flex gap-4">
              <button
                onClick={submitBooking}
                className="px-5 py-2 bg-violet-600 text-white rounded hover:bg-violet-700"
              >
                Confirm
              </button>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="px-5 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
            {message && <p className="mt-4 text-indigo-600">{message}</p>}
          </div>
        )}

        <h2 className="text-3xl font-extrabold text-gray-700 mt-16 mb-6">Your Appointments</h2>

        {myAppointments.length === 0 ? (
          <p className="text-gray-600">No appointments yet.</p>
        ) : (
          <div className="overflow-auto">
            <table className="min-w-full bg-white rounded shadow text-sm">
              <thead className="bg-sky-500 text-white">
                <tr>
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Time</th>
                  <th className="p-3 text-left">Doctor</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {myAppointments.map((appt) => (
                  <tr key={appt._id} className="border-b">
                    <td className="p-3">{appt.date}</td>
                    <td className="p-3">{appt.time}</td>
                    <td className="p-3">{appt.doctor?.user?.name || '-'}</td>
                    <td className="p-3">{appt.status}</td>
                    <td className="p-3">
                      {appt.status === 'pending' && (
                        <button
                          onClick={() => cancelAppointment(appt._id)}
                          className="px-3 py-1 bg-rose-500 text-white rounded hover:bg-rose-600"
                        >
                          Cancel
                        </button>
                      )}
                      {appt.status === 'completed' && (
                        <button
                          onClick={() => setReviewTarget(appt)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                        >
                          Review
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reviewTarget && (
          <div className="bg-white shadow-md rounded p-6 mt-8">
            <h3 className="text-xl font-bold text-indigo-700 mb-4">
              Review for {reviewTarget.doctor?.user?.name}
            </h3>

            <label className="block mb-2">Rating (1–5)</label>
            <input
              type="number"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full mb-4 p-2 border rounded focus:ring-2 focus:ring-yellow-400"
            />

            <textarea
              rows="3"
              placeholder="Write your review..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full mb-4 p-3 border rounded focus:ring-2 focus:ring-yellow-400"
            />

            <div className="flex gap-4">
              <button
                onClick={submitReview}
                className="px-5 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
              >
                Submit
              </button>
              <button
                onClick={() => setReviewTarget(null)}
                className="px-5 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default PatientDashboard;
