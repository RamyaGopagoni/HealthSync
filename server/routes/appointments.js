const express     = require("express");
const router      = express.Router();
const Appointment = require("../models/Appointment");
const { protect } = require("../middleware/authMiddleware");

// GET appointments (patient sees own, doctor sees own)
router.get("/", protect, async (req, res) => {
  try {
    let appointments;
    if (req.user.role === "patient") {
      appointments = await Appointment.find({ patientId: req.user._id }).sort({ date: -1 });
    } else if (req.user.role === "doctor") {
      appointments = await Appointment.find({ doctorId: req.user._id }).sort({ date: 1 });
    } else {
      appointments = await Appointment.find().sort({ date: -1 });
    }
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST book appointment (patient only)
router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({ message: "Only patients can book appointments" });
    }

    const { doctorId, doctorName, date, time, reason } = req.body;

    const appointment = await Appointment.create({
      patientId:   req.user._id,
      patientName: req.user.name,
      doctorId,
      doctorName,
      date,
      time,
      reason
    });

    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT confirm appointment (doctor only)
router.put("/:id/confirm", protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Not found" });

    appointment.status = "confirmed";
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT complete appointment (doctor only)
router.put("/:id/complete", protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Not found" });

    appointment.status = "completed";
    if (req.body.notes) appointment.notes = req.body.notes;
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT cancel appointment (patient or admin)
router.put("/:id/cancel", protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Not found" });

    appointment.status = "cancelled";
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
