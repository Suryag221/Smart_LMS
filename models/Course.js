const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema({
  moduleName: { type: String, required: true },
  moduleDescription: { type: String, required: true },
  video: { type: String }, // URL or path to the video
});

const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  introduction: { type: String, required: true },
  track: { type: String, required: true },
  level: {type: String,
  required: true},
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  instructorName: { type: String }, // new field to store instructor's name
  duration: { type: String, required: true },
  videos: [{ type: String }], // Array of videos (could be introductory videos or course videos)
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Array of students enrolled
  modules: [moduleSchema], // Array to store modules dynamically
});

const Course = mongoose.model("Course", courseSchema, "courses");

module.exports = Course;