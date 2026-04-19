const express = require("express");
const router = express.Router();
const Enrollment = require("../models/Enrollment"); // Your model for enrollment data
const Course = require("../models/Course"); // To get course name if needed

router.get("/api/courses/:courseId/students/:userId", async (req, res) => {
    const { courseId, userId } = req.params;

    try {
        const enrollment = await Enrollment.findOne({ courseId, userId })
            .populate("userId", "-password")
            .populate("courseId");

        if (!enrollment) {
            return res.status(404).json({ message: "Student not found in the course" });
        }

        const { username, email } = enrollment.userId;
        const { fullName, age, degree, phone, faceImage, enrolledAt } = enrollment;
        const courseName = enrollment.courseId.name;

        res.json({
            username,
            email,
            fullName,
            age,
            degree,
            phone,
            faceImage,
            enrolledAt,
            courseName,
        });
    } catch (error) {
        console.error(error); // Logging the error to backend console
        res.status(500).json({ message: "Error fetching student details", error: error.message });
    }
});

module.exports = router;
