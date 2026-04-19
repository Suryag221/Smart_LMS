const express = require('express');
const router = express.Router();
const EmotionLog = require('../models/EmotionLog');

router.post('/log', async (req, res) => {
  const { enrollmentId, emotion, time, videoUrl } = req.body;

  if (!enrollmentId || !emotion || !time || !videoUrl) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const log = new EmotionLog({ enrollmentId, emotion, time, videoUrl });
    await log.save();
    res.json({ message: "Emotion logged", log });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
