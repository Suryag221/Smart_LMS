const express = require('express');
const router = express.Router();
const {
  getCourseById,
  addModuleToCourse,
  addVideoToCourse,
  getEnrolledStudents
} = require('../controllers/courseController');
const { verifyToken } = require('../middleware/verifyToken');

router.get('/:id', verifyToken, getCourseById);
router.post('/:id/add-module', verifyToken, addModuleToCourse);
router.post('/:id/add-video', verifyToken, addVideoToCourse);
router.get('/:id/students', verifyToken, getEnrolledStudents);

// GET: Specific student details for a course
router.get("/course/:courseId/students/:studentId", verifyToken, async (req, res) => {
  const { courseId, studentId } = req.params;

  try {
    const enrollment = await Enrollment.findOne({ courseId, userId: studentId })
      .select("fullName age degree phone faceImage username enrolledAt email");

    if (!enrollment) {
      return res.status(404).json({ message: "Student not found in this course" });
    }

    res.status(200).json(enrollment);
  } catch (error) {
    console.error("Error fetching student details:", error);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
