const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const instructorUpgradeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,  // This links to the User model
    ref: "User",  // Ensure your User model exists and is referenced here correctly
    required: true,
  },
  fullName: { type: String, required: true },
  age: { type: Number, required: true, min: 18 },
  qualification: { type: String, required: true },
  experience: { type: String, required: true },
  specialization: { type: String, required: true },
  description: { type: String, required: true },
  resume: { type: String, required: true },  // The path to the resume file
  video: { type: String, required: false },  // The path to the video file (optional)
  videoLink: { type: String, required: false },  // Link to the video (optional)
  certifications: { type: String, required: false },
  phone: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('InstructorUpgrade', instructorUpgradeSchema);
