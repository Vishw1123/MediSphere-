import { useEffect, useState } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

function AdminDashboard() {
  const [unapprovedDoctors, setUnapprovedDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState('');

  const headers = {
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ua, us, ds, ap, rv] = await Promise.all([
        axios.get('/admin/doctors/unapproved', { headers }),
        axios.get('/admin/users', { headers }),
        axios.get('/admin/doctors', { headers }),
        axios.get('/admin/appointments', { headers }),
        axios.get('/admin/reviews', { headers }),
      ]);

      setUnapprovedDoctors(ua.data);
      setUsers(us.data);
      setDoctors(ds.data);
      setAppointments(ap.data);
      setReviews(rv.data);
    } catch {
      setMessage('❌ Failed to fetch admin data');
    }
  };

  const approveDoctor = async (id) => {
    await axios.put(`/admin/doctors/approve/${id}`, {}, { headers });
    fetchData();
  };

  const rejectDoctor = async (id) => {
    await axios.delete(`/admin/doctors/reject/${id}`, { headers });
    fetchData();
  };

  const deleteUser = async (id) => {
    await axios.delete(`/admin/users/${id}`, { headers });
    fetchData();
  };

  const cancelAppointment = async (id) => {
    await axios.put(`/admin/appointments/cancel/${id}`, {}, { headers });
    fetchData();
  };

  const deleteReview = async (id) => {
    await axios.delete(`/admin/reviews/${id}`, { headers });
    fetchData();
  };

  return (
    <>
      <Navbar />
      <div className="px-6 py-10 bg-gray-100 min-h-screen">
        <h2 className="text-3xl font-bold text-gray-700 mb-6">Admin Dashboard</h2>
        {message && <p className="text-red-600 mb-4">{message}</p>}

        {/* Unapproved Doctors */}
        <section className="mb-10">
          <h3 className="text-xl font-semibold text-indigo-600 mb-2"> Unapproved Doctors</h3>
          {unapprovedDoctors.length === 0 ? (
            <p className="text-green-600">✅ No unapproved doctors</p>
          ) : (
            <div className="overflow-auto">
              <table className="min-w-full bg-white rounded shadow text-sm">
                <thead className="bg-violet-600 text-white">
                  <tr>
                    <th className="p-3 text-left">Name</th>
                    <th className="p-3 text-left">Email</th>
                    <th className="p-3 text-left">Specialization</th>
                    <th className="p-3 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {unapprovedDoctors.map((doc) => (
                    <tr key={doc._id} className="border-b">
                      <td className="p-3">{doc.user.name}</td>
                      <td className="p-3">{doc.user.email}</td>
                      <td className="p-3">{doc.specialization}</td>
                      <td className="p-3 flex gap-2">
                        <button onClick={() => approveDoctor(doc._id)} className="px-2 py-1 bg-indigo-500 text-white rounded hover:bg-indigo-600">Approve</button>
                        <button onClick={() => rejectDoctor(doc._id)} className="px-2 py-1 bg-rose-500 text-white rounded hover:bg-rose-600">Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* All Users */}
        <section className="mb-10">
          <h3 className="text-xl font-semibold text-gray-700 mb-2">👥 All Users</h3>
          <div className="overflow-auto">
            <table className="min-w-full bg-white rounded shadow text-sm">
              <thead className="bg-sky-500 text-white">
                <tr>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Role</th>
                  <th className="p-3 text-left">Delete</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b">
                    <td className="p-3">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.role}</td>
                    <td className="p-3">
                      <button onClick={() => deleteUser(u._id)} className="px-2 py-1 bg-rose-500 text-white rounded hover:bg-rose-600">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* All Doctors */}
        <section className="mb-10">
          <h3 className="text-xl font-semibold text-gray-700 mb-2">🩺 All Doctors</h3>
          <div className="overflow-auto">
            <table className="min-w-full bg-white rounded shadow text-sm">
              <thead className="bg-sky-500 text-white">
                <tr>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Specialization</th>
                  <th className="p-3 text-left">Approved</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d._id} className="border-b">
                    <td className="p-3">{d.user?.name}</td>
                    <td className="p-3">{d.user?.email}</td>
                    <td className="p-3">{d.specialization}</td>
                    <td className="p-3">{d.approved ? '✅' : '❌'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* All Appointments */}
        <section className="mb-10">
          <h3 className="text-xl font-semibold text-gray-700 mb-2">📅 All Appointments</h3>
          <div className="overflow-auto">
            <table className="min-w-full bg-white rounded shadow text-sm">
              <thead className="bg-sky-500 text-white">
                <tr>
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Time</th>
                  <th className="p-3 text-left">Doctor</th>
                  <th className="p-3 text-left">Patient</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Cancel</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt._id} className="border-b">
                    <td className="p-3">{appt.date}</td>
                    <td className="p-3">{appt.time}</td>
                    <td className="p-3">{appt.doctor?.user?.name}</td>
                    <td className="p-3">{appt.patient?.name}</td>
                    <td className="p-3">{appt.status}</td>
                    <td className="p-3">
                      {appt.status === 'pending' && (
                        <button onClick={() => cancelAppointment(appt._id)} className="px-2 py-1 bg-rose-500 text-white rounded hover:bg-rose-600">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* All Reviews */}
        <section>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">🌟 Reviews</h3>
          <div className="overflow-auto">
            <table className="min-w-full bg-white rounded shadow text-sm">
              <thead className="bg-sky-500 text-white">
                <tr>
                  <th className="p-3 text-left">Doctor</th>
                  <th className="p-3 text-left">Patient</th>
                  <th className="p-3 text-left">Rating</th>
                  <th className="p-3 text-left">Text</th>
                  <th className="p-3 text-left">Delete</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r._id} className="border-b">
                    <td className="p-3">{r.doctor?.user?.name}</td>
                    <td className="p-3">{r.patient?.name}</td>
                    <td className="p-3">{r.rating} ⭐</td>
                    <td className="p-3">{r.text}</td>
                    <td className="p-3">
                      <button onClick={() => deleteReview(r._id)} className="px-2 py-1 bg-rose-500 text-white rounded hover:bg-rose-600">🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}

export default AdminDashboard;
