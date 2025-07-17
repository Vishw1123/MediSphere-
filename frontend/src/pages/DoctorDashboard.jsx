import { useState, useEffect } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';

function DoctorDashboard() {
  const [formData, setFormData] = useState({
    specialization: '',
    qualifications: '',
    licenseDocs: [],
    degreeFile: null,
    location: { address: '', lat: '', lng: '' },
  });

  const [availability, setAvailability] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('/doctor/profile', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        if (res.data) {
          setFormData({
            specialization: res.data.specialization || '',
            qualifications: res.data.qualifications || '',
            licenseDocs: res.data.licenseDocs || [],
            degreeFile: null,
            location: res.data.location || { address: '', lat: '', lng: '' },
          });
          setAvailability(res.data.availability || []);
        }
      } catch {
        console.log('No existing profile.');
      }
    };

    const fetchAppointments = async () => {
      try {
        const res = await axios.get('/doctor/appointments', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setAppointments(res.data);
      } catch {
        console.log('Error fetching appointments');
      }
    };

    fetchProfile();
    fetchAppointments();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'degreeFile') {
      setFormData({ ...formData, degreeFile: files[0] });
    } else if (name === 'address' || name === 'lat' || name === 'lng') {
      setFormData({ ...formData, location: { ...formData.location, [name]: value } });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const data = new FormData();
      data.append('specialization', formData.specialization);
      data.append('qualifications', formData.qualifications);
      data.append('address', formData.location.address);
      data.append('lat', formData.location.lat);
      data.append('lng', formData.location.lng);
      if (formData.degreeFile) {
        data.append('degreeFile', formData.degreeFile);
      }

      const res = await axios.post('/doctor/profile', data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage(res.data.msg);
    } catch (err) {
      setError(err.response?.data?.msg || 'Something went wrong');
    }
  };

  const addAvailability = () => {
    setAvailability([...availability, { date: '', timeSlots: [] }]);
  };

  const updateAvailability = (index, field, value) => {
    const updated = [...availability];
    if (field === 'timeSlots') {
      updated[index][field] = value.split(',').map((t) => t.trim());
    } else {
      updated[index][field] = value;
    }
    setAvailability(updated);
  };

  const removeAvailability = (index) => {
    const updated = [...availability];
    updated.splice(index, 1);
    setAvailability(updated);
  };

  const handleAvailabilitySubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/doctor/availability', { availability }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      alert('Availability updated');
    } catch {
      alert('Error updating availability');
    }
  };

  return (
    <>
      <Navbar />
      <div className="px-6 py-10 bg-gray-100 min-h-screen">
        <h2 className="text-3xl font-extrabold text-gray-700 mb-6">Doctor Dashboard</h2>

        {/* Edit Profile Section */}
        <div className="bg-white p-6 rounded shadow mb-10">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Edit Profile</h3>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <input
              type="text"
              name="specialization"
              placeholder="Specialization"
              value={formData.specialization}
              onChange={handleChange}
              className="w-full p-3 border rounded focus:ring-2 focus:ring-violet-500"
              required
            />

            {/* Qualification + Upload in single row */}
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                name="qualifications"
                placeholder="Qualifications"
                value={formData.qualifications}
                onChange={handleChange}
                className="w-full p-3 border rounded focus:ring-2 focus:ring-violet-500"
                required
              />
              <div className="w-full">
                <input
                  type="file"
                  name="degreeFile"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleChange}
                  className="w-full p-3 border rounded focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-sm text-gray-500 mt-1">Upload degree certificate</p>
              </div>
            </div>

            <input
              type="text"
              name="address"
              placeholder="Clinic/Home Address"
              value={formData.location.address}
              onChange={handleChange}
              className="w-full p-3 border rounded focus:ring-2 focus:ring-violet-500"
              required
            />
            <div className="flex gap-4">
              <input
                type="text"
                name="lat"
                placeholder="Latitude"
                value={formData.location.lat}
                onChange={handleChange}
                className="w-full p-3 border rounded focus:ring-2 focus:ring-violet-500"
                required
              />
              <input
                type="text"
                name="lng"
                placeholder="Longitude"
                value={formData.location.lng}
                onChange={handleChange}
                className="w-full p-3 border rounded focus:ring-2 focus:ring-violet-500"
                required
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-5 py-2 rounded hover:bg-indigo-700"
            >
              Save Profile
            </button>
            {message && <p className="text-green-600 mt-2">{message}</p>}
            {error && <p className="text-red-500 mt-2">{error}</p>}
          </form>
        </div>

        {/* Availability Section */}
        <div className="bg-white p-6 rounded shadow mb-10">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Set Availability</h3>
          <form onSubmit={handleAvailabilitySubmit}>
            {availability.map((slot, index) => (
              <div key={index} className="flex flex-col md:flex-row items-center gap-4 mb-4">
                <input
                  type="date"
                  value={slot.date}
                  onChange={(e) => updateAvailability(index, 'date', e.target.value)}
                  required
                  className="p-2 border rounded w-full md:w-1/3"
                />
                <input
                  type="text"
                  value={slot.timeSlots.join(', ')}
                  placeholder="09:00-10:00, 11:00-12:00"
                  onChange={(e) => updateAvailability(index, 'timeSlots', e.target.value)}
                  required
                  className="p-2 border rounded w-full md:w-1/2"
                />
                <button
                  type="button"
                  onClick={() => removeAvailability(index)}
                  className="text-white bg-rose-500 px-4 py-1 rounded hover:bg-rose-600"
                >
                  Remove
                </button>
              </div>
            ))}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={addAvailability}
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                Add Slot
              </button>
              <button
                type="submit"
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                Submit Availability
              </button>
            </div>
          </form>
        </div>

        {/* Appointments Section */}
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Upcoming Appointments</h3>
          {appointments.length === 0 ? (
            <p className="text-gray-600">No appointments yet.</p>
          ) : (
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-sky-500 text-white">
                  <tr>
                    <th className="p-3 text-left">Date</th>
                    <th className="p-3 text-left">Time</th>
                    <th className="p-3 text-left">Patient</th>
                    <th className="p-3 text-left">Email</th>
                    <th className="p-3 text-left">Phone</th>
                    <th className="p-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <tr key={appt._id} className="border-b">
                      <td className="p-3">{appt.date}</td>
                      <td className="p-3">{appt.time}</td>
                      <td className="p-3">{appt.patient?.name || '-'}</td>
                      <td className="p-3">{appt.patient?.email || '-'}</td>
                      <td className="p-3">{appt.patient?.phone || '-'}</td>
                      <td className="p-3">{appt.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default DoctorDashboard;
