// backend/models/Doctor.js
const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  qualifications: { type: String },
  licenseDocs: [{ type: String }], // URLs or file paths
  location: {
    lat: Number,
    lng: Number,
    address: String
  },
  availability: [
    {
      date: String,
      timeSlots: [String]
    }
  ],
  approved: { type: Boolean, default: false },
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
