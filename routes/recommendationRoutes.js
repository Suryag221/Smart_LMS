const express = require("express");
const router = express.Router();
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");

// Define your custom track order
const trackProgression = [
  "UIUX",           // Design fundamentals
  "Frontend",       // Specialization track for UI devs
  "Fullstack",      // Core development
  "DevOps",         // Deployment and operations
  "DataAnalysis",   // Basics of data handling
  "DataScience",    // Advanced data & ML
  "AI-ML",          // Deep learning and AI
  "Cloud",          // Cloud-based systems
  "CyberSecurity"   // Security layer
];

// Hybrid Recommendation API
router.get("/", async (req, res) => {
  const userId = req.query.userId;

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  try {
    // Get all enrollments for the user and populate course data
    const enrollments = await Enrollment.find({ userId }).populate("courseId");

    // Extract enrolled course IDs and tracks
    const enrolledCourseIds = enrollments.map((e) => e.courseId._id.toString());
    const enrolledTracks = new Set(enrollments.map((e) => e.courseId.track));
    const enrolledCourses = enrollments.map((e) => e.courseId);

    // ------------------------------
    // 1. Check for current track and recommend next courses
    // ------------------------------
    let recommendedCourses = [];

    // Iterate over all enrolled courses and find their tracks
    for (const course of enrolledCourses) {
      const currentTrackIndex = trackProgression.indexOf(course.track);

      // If the user has completed a course in a track, recommend the next course in the progression
      if (currentTrackIndex >= 0) {
        // Recommend the next course in the progression (same level or next track)
        if (currentTrackIndex + 1 < trackProgression.length) {
          const nextTrack = trackProgression[currentTrackIndex + 1];

          // Recommend courses from the next track
          const nextTrackCourses = await Course.find({
            track: nextTrack,
            level: { $in: ["Beginner", "Intermediate", "Advanced"] },
            _id: { $nin: enrolledCourseIds }
          }).limit(2);

          if (nextTrackCourses.length > 0) {
            recommendedCourses.push(...nextTrackCourses);
          }
        }
      }
    }

    // ------------------------------
    // 2. Content-Based Filtering
    // ------------------------------
    const recommendedCoursesCB = await Course.find({
      track: { $nin: Array.from(enrolledTracks) }, // exclude tracks already enrolled
      level: { $in: ["Intermediate", "Advanced"] },
      _id: { $nin: enrolledCourseIds },
    }).limit(2);

    // ------------------------------
    // 3. Collaborative Filtering
    // ------------------------------
    const similarUsers = await User.find({
      _id: { $ne: userId },
      enrolledCourses: { $in: enrolledCourseIds },
    }).populate("enrolledCourses");

    const recommendedCoursesCF = [];
    const seenCourseIds = new Set([...enrolledCourseIds]);

    for (const usr of similarUsers) {
      for (const course of usr.enrolledCourses) {
        const courseIdStr = course._id.toString();
        if (
          !seenCourseIds.has(courseIdStr) &&
          !enrolledTracks.has(course.track) && // exclude same track
          (course.level === "Intermediate" || course.level === "Advanced")
        ) {
          recommendedCoursesCF.push(course);
          seenCourseIds.add(courseIdStr);
          break; // only pick one per user
        }
      }
      if (recommendedCoursesCF.length >= 1) break;
    }

    // ------------------------------
    // Final Recommendation
    // ------------------------------
    const allRecommendedCourses = [
      ...recommendedCourses, 
      ...recommendedCoursesCB,
      ...recommendedCoursesCF,
    ];

    // Remove duplicates by _id
    const uniqueRecommended = [];
    const addedIds = new Set();
    for (const course of allRecommendedCourses) {
      const id = course._id.toString();
      if (!addedIds.has(id)) {
        uniqueRecommended.push(course);
        addedIds.add(id);
      }
    }

    // Get the final recommended course (limit to 1 course)
    const finalRecommendedCourse =
      uniqueRecommended.slice(0,3) ? uniqueRecommended[0] : null;
    res.json(finalRecommendedCourse);
  } catch (error) {
    console.error("Error in recommendations route:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
