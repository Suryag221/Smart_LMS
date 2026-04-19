const express = require("express");
const User = require('../models/User');
const Course = require('../models/Course'); // Assuming you have a Course model
const { verifyToken } = require('../middleware/verifyToken');
const router = express.Router();

// In your courseRoutes.js or relevant routes file
router.post("/create", verifyToken, async (req, res) => {
  try {
    const {
      name,
      description,
      duration,
      track,
      introduction,
      level,
    } = req.body;

    if (!name || !description || !duration || !level) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    let modules = [];

    
    if (req.body.modules) {
      try {
        modules = JSON.parse(req.body.modules);
      } catch (err) {
        console.log("Modules parse error:", err);
        return res.status(400).json({ error: "Invalid modules format" });
      }
    }
          console.log("BODY:", req.body);

          console.log("MODULES:", modules);

    const newCourse = new Course({
      name,
      description,
      duration,
      track,
      introduction,
      level,
      modules,
      instructor: req.user.username
    });

    await newCourse.save();

    res.status(200).json({ message: "Course created successfully" });

  } catch (err) {
    console.error("Error creating course:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;