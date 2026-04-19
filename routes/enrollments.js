const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const { verifyToken } = require("../middleware/verifyToken");
const Enrollment = require("../models/Enrollment");

// ========================
// GET: All enrollments for a user
// ========================
router.get("",verifyToken, async(req, res) => {
  try {
    const enrollments = await Enrollment.find();
    console.log("enrollmentsdata", enrollments);
    return res.status(200).json(enrollments);   
    
  }
  catch (err){
    res.status(500).json({ message: "Error fetching enrollments" });
  }
});

router.get("/:userId", verifyToken, async (req, res) => {
  try {
    const userId = req.params.userId;

    const enrollments = await Enrollment.find({ userId }).populate("courseId", "name instructor duration");

    if (enrollments.length === 0) {
      return res.status(404).json({ message: "No enrollments found" });
    }

    res.status(200).json(enrollments);
  } catch (err) {
    console.error("Error fetching enrollments:", err);
    res.status(500).json({ message: "Error fetching enrollments" });
  }
});

// ========================
// PUT: Update enrollment details
// ========================
router.put("/update/:enrollmentId", verifyToken, async (req, res) => {
  const { fullName, age, degree, phone, imageData } = req.body;
  const enrollmentId = req.params.enrollmentId;

  if (!fullName || !age || !degree || !phone || !imageData) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!mongoose.Types.ObjectId.isValid(enrollmentId)) {
    return res.status(400).json({ message: "Invalid enrollment ID" });
  }

  try {
    const enrollment = await Enrollment.findById(enrollmentId);

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    enrollment.fullName = fullName;
    enrollment.age = age;
    enrollment.degree = degree;
    enrollment.phone = phone;

    // Handle face image saving
    if (imageData && imageData.startsWith("data:image")) {
      const matches = imageData.match(/^data:image\/([a-zA-Z]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ message: "Invalid image data" });
      }

      const ext = matches[1];
      const base64Data = matches[2];
      const fileName = `face_${Date.now()}.${ext}`;
      const uploadDir = path.join(__dirname, "../uploads/faces");
      const imagePath = path.join(uploadDir, fileName);
      const relativePath = `uploads/faces/${fileName}`;

      await fs.promises.mkdir(uploadDir, { recursive: true });
      await fs.promises.writeFile(imagePath, base64Data, "base64");

      enrollment.faceImage = relativePath;
    }

    await enrollment.save();

    res.status(200).json({
      message: "Enrollment details updated successfully!",
      updatedEnrollment: enrollment,
    });
  } catch (error) {
    console.error("Error updating enrollment:", error);
    res.status(500).json({ message: "Server error during update" });
  }
});

// ========================
// PUT: Mark a video as completed
// ========================
router.put("/:id/complete", verifyToken, async (req, res) => {
  const { videoUrl } = req.body;

  if (!videoUrl) {
    return res.status(400).send("videoUrl is required");
  }

  try {
    const enrollment = await Enrollment.findById(req.params.id).populate("courseId");

    if (!enrollment) return res.status(404).send("Enrollment not found");

    // Avoid duplicate entries
    if (!enrollment.completedVideos.includes(videoUrl)) {
      enrollment.completedVideos.push(videoUrl);
    }

    // Optional: Auto mark as completed if all videos done
    const totalVideos = enrollment.courseId.videos.length;
    const completedVideos = enrollment.completedVideos.length;

    if (completedVideos === totalVideos) {
      enrollment.status = "Completed";
    }

    await enrollment.save();

    res.json({
      message: "Video marked as completed",
      completedVideos: enrollment.completedVideos,
      status: enrollment.status,
    });
    console.log("Video to mark as completed:", videoUrl);
    console.log("Already completed videos:", enrollment.completedVideos);
    console.log("All course videos:", enrollment.courseId.videos);

  } catch (err) {
    console.error("Error updating video progress:", err);
    res.status(500).send("Error updating progress");
  }
  
});

module.exports = router;
