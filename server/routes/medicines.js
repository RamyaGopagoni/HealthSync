const express     = require("express");
const router      = express.Router();
const MedicineLog = require("../models/MedicineLog");
const { protect } = require("../middleware/authMiddleware");

// GET all medicines for user
router.get("/", protect, async (req, res) => {
  try {
    const logs = await MedicineLog.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST add a medicine
router.post("/", protect, async (req, res) => {
  try {
    const { name, dosage, frequency, notes } = req.body;
    const log = await MedicineLog.create({
      userId: req.user._id, name, dosage, frequency, notes
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE remove a medicine
router.delete("/:id", protect, async (req, res) => {
  try {
    const log = await MedicineLog.findOne({ _id: req.params.id, userId: req.user._id });
    if (!log) return res.status(404).json({ message: "Not found" });
    await MedicineLog.findByIdAndDelete(req.params.id);
    res.json({ message: "Removed" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
