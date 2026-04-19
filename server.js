const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware Setup
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5500",
  credentials: true
}));

app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Static Folders
app.use(express.static("public"));
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));
app.use("/assets", express.static(path.join(__dirname, "public", "assets")));
app.use("/models", express.static(path.join(__dirname, "models")));

// Ensure face image folder exists
const faceDir = path.join(__dirname, "uploads/faces");
if (!fs.existsSync(faceDir)) fs.mkdirSync(faceDir, { recursive: true });

// Models
const User = require("./models/User");
const Course = require("./models/Course");
const Enrollment = require("./models/Enrollment");
const Question = require('./models/Question'); 
// Middleware
const { verifyToken } = require("./middleware/verifyToken");

// Routes
const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const instructorRoutes = require('./routes/instructordb');
const DatasciRoutes = require("./routes/DatasciRoutes");
const uiuxRoutes = require("./routes/uiuxRoutes");
const aimlRoutes = require("./routes/aimlRoutes");
const otherRoutes = require("./routes/otherRoutes");
const enrollmentRoutes = require("./routes/enrollments");
const instructorRequestRoutes = require("./routes/InstructorRequest");
const adminRoutes = require("./routes/admin");
const createcourseRoutes = require("./routes/createcourse");
const editcourseRoutes = require("./routes/editcourse");
const coursedetailsRoutes = require("./routes/coursedetailsRoutes");
const recommendRoute = require("./routes/recommendRoute");
const recommendationRoutes = require("./routes/recommendationRoutes");
const assessmentRoutes = require('./routes/assessment');
const studentRoutes = require('./routes/student')
const certificateRoutes = require('./routes/certificateRoutes');
// Route Usage
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/courses", instructorRoutes);
app.use("/api/courses", DatasciRoutes);
app.use("/api/courses", createcourseRoutes);
app.use("/api/courses", uiuxRoutes);
app.use("/api/courses", aimlRoutes);
app.use("/api/courses", otherRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/instructor-request", instructorRequestRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/courses", coursedetailsRoutes);

app.use("/api/recommendations", recommendationRoutes);
app.use("/api/recommend", recommendRoute);
app.use('/api/assessment', assessmentRoutes);
app.use("/api/students", studentRoutes);
app.use('/api', certificateRoutes);
app.use('/api/attendance', require('./routes/Attendance'));
app.use('/api/emotions', require('./routes/emotions'));

// Python API Endpoint
app.get("/api/python-api", (req, res) => {
  const pythonProcess = spawn("python", ["./api/assessment_api.py"]);

  let dataToSend = "";

  pythonProcess.stdout.on("data", (data) => {
    dataToSend += data.toString();
  });

  pythonProcess.stderr.on("data", (data) => {
    console.error(`Python Error: ${data}`);
  });

  pythonProcess.on("close", (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: "Python script failed" });
    }
    try {
      const result = JSON.parse(dataToSend);
      res.json(result);
    } catch (e) {
      console.error("Failed to parse Python output:", e);
      res.status(500).json({ error: "Failed to parse Python output" });
    }
  });
});

// Public Pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/my-requests", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "my-requests.html"));
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log("✅ Connected to MongoDB");

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);

    // Start Python API at startup (optional)
    const pythonApi = spawn("python", ["./api/assessment_api.py"]);

    pythonApi.stdout.on("data", (data) => {
      console.log(`Python API: ${data}`);
    });

    pythonApi.stderr.on("data", (data) => {
      console.error(`Python API Error: ${data}`);
    });

    pythonApi.on("close", (code) => {
      console.log(`Python API process exited with code ${code}`);
    });
  });

})
.catch((error) => {
  console.error("❌ MongoDB connection error:", error);
});
