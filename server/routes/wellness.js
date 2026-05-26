const express     = require("express");
const router      = express.Router();
const WellnessLog = require("../models/WellnessLog");
const { protect } = require("../middleware/authMiddleware");

// GET all wellness logs
router.get("/", protect, async (req, res) => {
  try {
    const logs = await WellnessLog.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST log wellness (one per day)
router.post("/", protect, async (req, res) => {
  try {
    const { mood, sleep, stress, water, journal } = req.body;

    // Check if already logged today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const existing = await WellnessLog.findOne({
      userId: req.user._id,
      createdAt: { $gte: todayStart }
    });

    if (existing) {
      // Update today's entry instead of creating new
      const updated = await WellnessLog.findByIdAndUpdate(
        existing._id,
        { mood, sleep, stress, water, journal },
        { new: true }
      );
      return res.json(updated);
    }

    const log = await WellnessLog.create({
      userId: req.user._id, mood, sleep, stress, water, journal
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
