const express = require("express");
const router = express.Router();
const { registerUser, loginUser, getProfile } = require("../controllers/authcontroller"); // ✅ Only once
const { verifyToken, checkRole } = require("../middleware/verifyToken");
const { validateToken } = require("../controllers/authcontroller")
// Register and Login
router.post("/register", registerUser);
router.post("/login", loginUser);

// Get profile (returns JSON)
router.get("/profile", verifyToken, checkRole(["admin", "user","instructor"]), getProfile);
router.get("/validate-token", validateToken);

module.exports = router;



