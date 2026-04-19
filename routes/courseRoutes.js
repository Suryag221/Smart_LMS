const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/verifyToken");
const Course = require("../models/Course");
const User = require("../models/User");
const Enrollment = require("../models/Enrollment");
const mongoose = require("mongoose");

// ✅ Get Fullstack Courses
router.get("/Fullstack", async (req, res) => {
  try {
    const courses = await Course.find({ track: 'Fullstack' });
    if (courses.length === 0) {
      return res.status(404).json({ message: "No Fullstack courses available" });
    }
    res.status(200).json(courses);
  } catch (err) {
    console.error("Error fetching courses:", err.message);
    res.status(500).json({ error: "Error fetching courses" });
  }
});

// ✅ Check if a user is already enrolled in a course
router.post("/check-enrollment", verifyToken, async (req, res) => {
  const { userId, courseId } = req.body;

  if (!userId || !courseId) {
    return res.status(400).json({ error: "Missing required fields: userId or courseId" });
  }

  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({ error: "Invalid ObjectId format" });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isEnrolled = await Enrollment.findOne({ userId, courseId });
    if (isEnrolled) {
      return res.status(200).json({ enrolled: true });
    } else {
      return res.status(200).json({ enrolled: false });
    }
  } catch (err) {
    console.error("Error checking enrollment:", err);
    return res.status(500).json({ error: "Error checking enrollment status" });
  }
});

// ✅ Enroll in a course
router.post("/enroll", verifyToken, async (req, res) => {
  const { userId, courseId } = req.body;

  console.log("Incoming request data:", req.body); // ✅ For debugging

  if (!userId || !courseId) {
    return res.status(400).json({ error: "Missing required fields: userId or courseId" });
  }

  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({ error: "Invalid ObjectId format" });
  }

  try {
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if the user is already enrolled
    const isAlreadyEnrolled = await Enrollment.findOne({ userId, courseId });
    if (isAlreadyEnrolled) {
      return res.status(400).json({ error: "You are already enrolled in this course" });
    }

    // Add course to the user's enrolled courses
    user.enrolledCourses.push(courseId);
    await user.save();

    // Save the enrollment to the enrollments collection
    const newEnrollment = new Enrollment({
      userId,
      courseId,
      username: user.username,  // Assuming the username is part of the User model
      courseName: course.name   // Assuming the course name is part of the Course model
    });

    await newEnrollment.save();
    console.log("Enrollment successful for User ID:", userId);
    return res.status(200).json({ message: "Enrolled successfully" });
    course.students.push(userId);  // Add the user to the course's students array
    await course.save();  // Save the updated course document

  } catch (err) {
    console.error("Error during enrollment:", err);
    return res.status(500).json({ error: "An error occurred during enrollment" });
  }
});

module.exports = router;
