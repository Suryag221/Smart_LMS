const express = require('express');
const axios = require('axios');  // To make HTTP requests to the assessment_api
const router = express.Router();

// Endpoint to generate questions based on course name
router.post('/generate', async (req, res) => {
    const { course_name } = req.body;

    if (!course_name) {
        return res.status(400).json({
            message: 'Course title is required.',
        });
    }

    try {
        // Make a POST request to the assessment API to generate questions
        const response = await axios.post('http://localhost:5000/api/assessment/generate', {
            course_name: course_name,
        });

        // Check if the API response has questions
        if (response.data && response.data.questions) {
            return res.json({
                questions: response.data.questions,
            });
        } else {
            return res.status(404).json({
                message: 'No questions generated for this course.',
            });
        }
    } catch (error) {
        console.error('Error generating questions from assessment_api:', error);
        return res.status(500).json({
            message: 'Error generating questions. Please try again later.',
        });
    }
});

module.exports = router;
