const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/verifyToken');
const InstructorRequest = require('../models/InstructorUpgrade');
const User = require('../models/User');

// Middleware to ensure only admins access these routes
const verifyAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// 1. Get all instructor requests
router.get('/instructor-requests', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const requests = await InstructorRequest.find().populate('user', 'email');
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 2. Approve or reject a request
router.put('/update-status/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const requestId = req.params.id;
    const { status } = req.body;

    const request = await InstructorRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = status;
    await request.save();

    // If approved, upgrade user role
    if (status === 'approved') {
      await User.findByIdAndUpdate(request.user, { role: 'instructor' });
    }

    res.json({ message: `Request ${status} successfully.` });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
