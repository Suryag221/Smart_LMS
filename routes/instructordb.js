// routes/api.js
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Course = require('../models/Course');
const { verifyToken } = require('../middleware/verifyToken');
const upload = require('../middleware/upload');
const router = express.Router();

router.post('/create', verifyToken, upload.any(), async (req, res) => {
  console.log('Request Body:', req.body);
  console.log('Uploaded Files:', req.files);

  try {
    const { name, description, track, duration, introduction } = req.body;

    // Validate required fields
    if (!name || !description || !track || !duration) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Parse and validate the modules field
    let parsedModules = [];
    try {
      parsedModules = JSON.parse(req.body.modules);
      if (!Array.isArray(parsedModules) || parsedModules.length === 0) {
        return res.status(400).json({ message: 'Modules are required and must be a non-empty array' });
      }
    } catch (err) {
      return res.status(400).json({ message: 'Invalid modules data. Must be a valid JSON array.' });
    }

    // Get user info from token
    const instructor = req.user.id;
    const user = await User.findById(instructor).select('username');
    const instructorName = req.user.username;
    if (!instructor || !instructorName) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Collect all uploaded files
    const allFiles = req.files;

    // Extract video file paths for course-level videos (optional)
    const courseVideoPaths = allFiles
      .filter(file => file.fieldname === 'videos')
      .map(file => file.path);

    // Extract module video file paths
    const moduleVideoFiles = allFiles.filter(file =>
      file.fieldname.startsWith('module_') && file.fieldname.includes('_video_')
    );

    // Organize module videos based on parsedModules order
    const moduleData = parsedModules.map((module, index) => {
      const videos = moduleVideoFiles
        .filter(file => file.fieldname.startsWith(`module_${index}_video_`))
        .map(file => file.path);
      return {
        moduleName: module.moduleName,
        moduleDescription: module.moduleDescription,
        videos
      };
    });

    // Create a new course with all the data
    const newCourse = new Course({
      name,
      description,
      track,
      duration,
      introduction,
      instructor,
      instructorName,
      videos: courseVideoPaths,      // course-level videos
      modules: moduleData            // structured module data with videos
    });

    await newCourse.save();
    res.status(201).json({ message: 'Course created successfully' });
  } catch (err) {
    console.error('Error creating course:', err);
    res.status(500).json({ message: 'An error occurred while creating the course' });
  }
});

// Get Courses Created by Instructor
router.get('/my-courses', verifyToken, async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user.id }).populate('instructor', 'username');
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
