const mongoose = require("mongoose"); // Import mongoose
const multer = require('multer');
const path = require('path');
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require("../models/Enrollment");
const upload = require('../middleware/upload');

// ✅ 1. Get full course details by ID
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('students', 'email');
    if (!course) {
        return res.status(404).json({ message: 'Course not found' });
    }
    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching course', error: error.message });
  }
};

// ✅ 2. Add a new module to the course (with video file upload)
const addModuleToCourse = async (req, res) => {
  upload.single('video')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: 'Error uploading video', error: err.message });
    }

    const { moduleName, moduleDescription } = req.body;
    const videoPath = req.file ? req.file.filename : null; // Get the uploaded file's path

    if (!videoPath) {
      return res.status(400).json({ message: 'Video file is required' });
    }

    try {
      const course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ message: 'Course not found' });

      const newModule = { moduleName, moduleDescription, video: videoPath };
      course.modules.push(newModule);
      await course.save();

      res.status(200).json({ message: 'Module added successfully', course });
    } catch (error) {
      res.status(500).json({ message: 'Error adding module', error: error.message });
    }
  });
};

// ✅ 3. Add extra video to the course (with video file upload)
const addVideoToCourse = async (req, res) => {
  upload.single('video')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: 'Error uploading video', error: err.message });
    }

    const videoPath = req.file ? req.file.filename : null; // Get the uploaded file's path

    if (!videoPath) {
      return res.status(400).json({ message: 'Video file is required' });
    }

    try {
      const course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ message: 'Course not found' });

      course.videos.push(videoPath);
      await course.save();

      res.status(200).json({ message: 'Video added successfully', course });
    } catch (error) {
      res.status(500).json({ message: 'Error adding video', error: error.message });
    }
  });
};
// ✅ 4. View all enrolled students in a course
const getEnrolledStudents = async (req, res) => {
    try {
      const courseId = req.params.id;
      console.log("Fetching students for courseId:", courseId); // Log courseId for debugging
  
      // Validate the courseId format
      if (!mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({ message: "Invalid course ID format" });
      }
  
      // Fetch all enrollments for the course and populate the user details (name, email)
      const enrollments = await Enrollment.find({ courseId: courseId })
        .populate('userId', 'name email')  // Populate user details from the User model
        .exec();
  
      // If no enrollments found
      if (!enrollments || enrollments.length === 0) {
        console.log("No students found for this course");
        return res.status(404).json({ message: 'No students enrolled in this course' });
      }
  
      // Map the enrollment data to get student details (name, email)
      const students = enrollments.map(enrollment => ({
        name: enrollment.userId._id,
        email: enrollment.userId.email,
        username: enrollment.username,  // Include additional fields if necessary
        courseName: enrollment.courseName // Include the course name from the Enrollment model
      }));
  
      console.log("Students fetched:", students);  // Log the list of students for debugging
      res.status(200).json({ students });
    } catch (error) {
      console.error('Error fetching enrolled students:', error);  // Log error details
      res.status(500).json({ message: 'Error fetching enrolled students', error: error.message });
    }
  };
  
  
module.exports = {
  getCourseById,
  addModuleToCourse,
  addVideoToCourse,
  getEnrolledStudents
};
