const express = require("express");
const router  = express.Router();
const User    = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

// GET all active doctors
router.get("/", protect, async (req, res) => {
  try {
    const doctors = await User.find({ role: "doctor", status: "active" })
      .select("-password")
      .sort({ avgRating: -1 });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET single doctor
router.get("/:id", protect, async (req, res) => {
  try {
    const doctor = await User.findOne({ _id: req.params.id, role: "doctor" }).select("-password");
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
