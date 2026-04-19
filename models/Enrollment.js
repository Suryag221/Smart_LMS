const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  username: { type: String, required: true },
  courseName: { type: String, required: true },
  enrolledAt: { type: Date, default: Date.now },
  assessment: {
    completed: { type: Boolean, default: false },
    score: { type: Number, default: 0 },
    answers: [{ question: String, selectedAnswer: String, correctAnswer: String }]
  },
  // 🟣 New: Student details to access full course
  fullName: String,
  age: Number,
  degree: String,
  phone: String,
  faceImage: String,
  completedVideos: [{ type: String }] 
});

module.exports = mongoose.model("Enrollment", enrollmentSchema);
