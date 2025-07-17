// backend/controllers/adminController.js
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const sendEmail = require('../utils/sendEmail');


// List unapproved doctors
exports.getUnapprovedDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ approved: false })
      .populate('user', 'name email phone');
    res.json(doctors);
  } catch (err) {
    console.error("❌ Error fetching unapproved doctors:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Approve a doctor
exports.approveDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ msg: 'Doctor not found' });

    doctor.approved = true;
    await doctor.save();

    res.json({ msg: 'Doctor approved' });
  } catch (err) {
    console.error("❌ Error approving doctor:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Reject a doctor (optional: delete profile)
exports.rejectDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;

    const doctor = await Doctor.findById(doctorId).populate('user', 'email name');
    if (!doctor) return res.status(404).json({ msg: 'Doctor not found' });

    const email = doctor.user.email;
    const name = doctor.user.name;

    // Send rejection email
    await sendEmail(
      email,
      'Your profile has been rejected',
      `Hi ${name},\n\nYour doctor license/profile has been rejected. Please contact xyz@gmail.com or call 1234567890 for further assistance.\n\nThank you.`
    );

    // Delete doctor and linked user
    await User.findByIdAndDelete(doctor.user._id);
    await Doctor.findByIdAndDelete(doctorId);

    res.json({ msg: 'Doctor rejected, deleted, and email sent' });
  } catch (err) {
    console.error("❌ Error rejecting doctor:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};


// List all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// List all doctors (approved + unapproved)
exports.getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('user', 'name email phone');
    res.json(doctors);
  } catch (err) {
    console.error("❌ Error fetching doctors:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Delete a user or doctor
exports.deleteUserOrDoctor = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (user.role === 'doctor') {
      const doctor = await Doctor.findOneAndDelete({ user: userId });
      if (doctor) {
        await Appointment.deleteMany({ doctor: doctor._id });
      }
    }

    await User.findByIdAndDelete(userId);

    res.json({ msg: 'User deleted' });
  } catch (err) {
    console.error("❌ Error deleting user/doctor:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};


exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('doctor', 'specialization')
      .populate('doctor.user', 'name email')
      .populate('patient', 'name email');

    res.json(appointments);
  } catch (err) {
    console.error("❌ Error fetching appointments:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Cancel an appointment
exports.cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ msg: 'Appointment cancelled by admin' });
  } catch (err) {
    console.error("❌ Error cancelling appointment:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// View all reviews
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('doctor', 'specialization')
      .populate('doctor.user', 'name')
      .populate('patient', 'name');

    res.json(reviews);
  } catch (err) {
    console.error("❌ Error fetching reviews:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Delete a review
exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) return res.status(404).json({ msg: 'Review not found' });

    await Review.findByIdAndDelete(reviewId);

    // Update doctor's averageRating + reviewCount
    const reviews = await Review.find({ doctor: review.doctor });
    const reviewCount = reviews.length;
    const avgRating = reviewCount === 0 
      ? 0 
      : reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount;

    await Doctor.findByIdAndUpdate(review.doctor, {
      averageRating: avgRating,
      reviewCount: reviewCount
    });

    res.json({ msg: 'Review deleted' });
  } catch (err) {
    console.error("❌ Error deleting review:", err);
    res.status(500).json({ msg: 'Server error' });
  }
};