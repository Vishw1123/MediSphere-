// backend/controllers/doctorController.js
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// Create or update doctor profile
exports.createOrUpdateProfile = async (req, res) => {
  try {
    const { specialization, qualifications, licenseDocs, location } = req.body;
    const userId = req.user.id;  // Assume you've attached user from auth middleware

    let doctor = await Doctor.findOne({ user: userId });
    if (doctor) {
      // Update existing
      doctor.specialization = specialization;
      doctor.qualifications = qualifications;
      doctor.licenseDocs = licenseDocs;
      doctor.location = location;
      await doctor.save();
    } else {
      // Create new
      doctor = new Doctor({
        user: userId,
        specialization,
        qualifications,
        licenseDocs,
        location
      });
      await doctor.save();
    }

    res.json({ msg: 'Doctor profile saved', doctor });
  } catch (err) {
    console.error("❌ Error saving doctor profile:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Set availability
exports.setAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    const userId = req.user.id;

    const doctor = await Doctor.findOne({ user: userId });
    if (!doctor) return res.status(404).json({ msg: 'Doctor profile not found' });

    doctor.availability = availability;
    await doctor.save();

    res.json({ msg: 'Availability updated', availability: doctor.availability });
  } catch (err) {
    console.error("❌ Error setting availability:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Get appointments for doctor
exports.getAppointments = async (req, res) => {
  try {
    const userId = req.user.id;
    const doctor = await Doctor.findOne({ user: userId });
    if (!doctor) return res.status(404).json({ msg: 'Doctor profile not found' });

    const appointments = await Appointment.find({ doctor: doctor._id })
      .populate('patient', 'name email phone');

    res.json(appointments);
  } catch (err) {
    console.error("❌ Error fetching appointments:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id }).populate('user', 'name email');
    if (!doctor) return res.status(404).json({ msg: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    console.error("❌ Error fetching profile:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};
