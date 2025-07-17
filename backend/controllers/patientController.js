// backend/controllers/patientController.js
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');

// View doctors with optional filters
exports.getDoctors = async (req, res) => {
  try {
    const { specialization, city } = req.query;

    let filter = {};
    if (specialization) filter.specialization = specialization;
    if (city) filter['location.address'] = { $regex: city, $options: 'i' };

    const doctors = await Doctor.find(filter).populate('user', 'name email phone');
    res.json(doctors);
  } catch (err) {
    console.error("❌ Error fetching doctors:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Book an appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, address } = req.body;
    const patientId = req.user.id;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.approved) {
      return res.status(403).json({ msg: 'Doctor not available for booking' });
    }

    const appointment = await Appointment.create({
      doctor: doctorId,
      patient: patientId,
      date,
      time,
      address,
      status: 'pending',
      paymentStatus: 'unpaid'
    });

    res.status(201).json({ msg: 'Appointment booked', appointment });
  } catch (err) {
    console.error("❌ Error booking appointment:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};


// Get my appointments
exports.getMyAppointments = async (req, res) => {
  try {
    const patientId = req.user.id;
    const appointments = await Appointment.find({ patient: patientId })
      .populate('doctor', 'specialization qualifications')
      .populate('doctor.user', 'name email phone');
    res.json(appointments);
  } catch (err) {
    console.error("❌ Error fetching appointments:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Cancel appointment
exports.cancelAppointment = async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const patientId = req.user.id;

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      patient: patientId
    });

    if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ msg: 'Appointment cancelled' });
  } catch (err) {
    console.error("❌ Error cancelling appointment:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Submit review
exports.submitReview = async (req, res) => {
  try {
    const { doctorId, rating, comment } = req.body;
    const patientId = req.user.id;

    const review = await Review.create({
      doctor: doctorId,
      patient: patientId,
      rating,
      comment
    });

    // Update doctor's average rating
    const reviews = await Review.find({ doctor: doctorId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await Doctor.findByIdAndUpdate(doctorId, {
      averageRating: avgRating,
      reviewCount: reviews.length
    });

    res.status(201).json({ msg: 'Review submitted', review });
  } catch (err) {
    console.error("❌ Error submitting review:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};
