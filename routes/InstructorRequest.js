const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/verifyToken');
const upload = require('../middleware/upload');
const InstructorRequest = require('../models/InstructorUpgrade');

// Submit instructor upgrade request
router.post('/instructor-upgrade', verifyToken, upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      fullName,
      age,
      qualification,
      experience,
      specialization,
      description,
      certifications,
      phone,
      status,
    } = req.body;

    const resume = req.files['resume'] ? `/uploads/${req.files['resume'][0].filename}` : null;
    const video = req.files['video'] ? `/uploads/${req.files['video'][0].filename}` : null;


    const newRequest = new InstructorRequest({
      user: userId,
      fullName,
      age,
      qualification,
      experience,
      specialization,
      description,
      certifications,
      phone,
      status: status || 'pending',
      resume,
      video
    });
    console.log("Saving instructor request...");
    await newRequest.save();
    console.log("Instructor request saved.");
    res.status(201).json({ message: 'Instructor upgrade request submitted successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to submit upgrade request. Please try again later.' });
  }
});

// Get the user's instructor upgrade request
router.get("/my-request", verifyToken, async (req, res) => {
  try {
    console.log("Fetching request for user:", req.user.id); // Log user ID

    const userId = req.user.id;
    const request = await InstructorRequest.findOne({ user: userId });

    if (!request) {
      console.log("No request found for this user"); // Log when no request is found
      return res.status(404).json({ message: "No request found" });
    }

    res.json({ success: true, request });
  } catch (err) {
    console.error("Error fetching request:", err); // Log the error
    res.status(500).json({ message: "Server error" });
  }
});
router.get("/check-existing", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("User ID from token:", userId);

    const existing = await InstructorRequest.findOne({ user: userId });

    console.log("Instructor request found:", existing);

    if (existing) {
      return res.json({ exists: true });
    } else {
      return res.json({ exists: false });
    }
  } catch (error) {
    console.error("Error in /check-existing:", error);
    res.status(500).json({ message: "There was an issue checking your request status. Please try again later." });
  }
});

module.exports = router;
