const express    = require("express");
const router     = express.Router();
const WorkoutLog = require("../models/WorkoutLog");
const { protect } = require("../middleware/authMiddleware");

// GET all workouts for logged in user
router.get("/", protect, async (req, res) => {
  try {
    const logs = await WorkoutLog.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST log a new workout
router.post("/", protect, async (req, res) => {
  try {
    const { name, sets, reps, weight, notes } = req.body;
    const log = await WorkoutLog.create({
      userId: req.user._id, name, sets, reps, weight, notes
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT update a workout log
router.put("/:id", protect, async (req, res) => {
  try {
    const log = await WorkoutLog.findOne({ _id: req.params.id, userId: req.user._id });
    if (!log) return res.status(404).json({ message: "Log not found" });

    const updated = await WorkoutLog.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE a workout log
router.delete("/:id", protect, async (req, res) => {
  try {
    const log = await WorkoutLog.findOne({ _id: req.params.id, userId: req.user._id });
    if (!log) return res.status(404).json({ message: "Log not found" });

    await WorkoutLog.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
