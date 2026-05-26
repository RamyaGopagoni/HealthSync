const express     = require("express");
const router      = express.Router();
const User        = require("../models/User");
const Appointment = require("../models/Appointment");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// All admin routes are protected
router.use(protect, adminOnly);

// ── USERS ──

// GET all users (patients + doctors)
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT ban/unban user
router.put("/users/:id/ban", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: req.body.isBanned },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE user
router.delete("/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ── DOCTORS ──

// GET all doctors (all statuses)
router.get("/doctors", async (req, res) => {
  try {
    const doctors = await User.find({ role: "doctor" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT approve doctor
router.put("/doctors/:id/approve", async (req, res) => {
  try {
    const doctor = await User.findByIdAndUpdate(
      req.params.id,
      { status: "active" },
      { new: true }
    ).select("-password");
    res.json({ message: "Doctor approved", doctor });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT reject doctor
router.put("/doctors/:id/reject", async (req, res) => {
  try {
    const doctor = await User.findByIdAndUpdate(
      req.params.id,
      { status: "rejected", rejectionReason: req.body.reason },
      { new: true }
    ).select("-password");
    res.json({ message: "Doctor rejected", doctor });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ── APPOINTMENTS ──

// GET all appointments
router.get("/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ date: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ── ANALYTICS ──

// GET platform analytics
router.get("/analytics", async (req, res) => {
  try {
    const totalUsers    = await User.countDocuments({ role: "patient" });
    const activeDoctors = await User.countDocuments({ role: "doctor", status: "active" });
    const totalAppointments = await Appointment.countDocuments();

    // This month
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const thisMonthAppointments = await Appointment.countDocuments({
      createdAt: { $gte: monthStart }
    });

    // Monthly appointment chart (last 6 months)
    const appointmentChart = [];
    for (let i = 5; i >= 0; i--) {
      const d     = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end   = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const count = await Appointment.countDocuments({ createdAt: { $gte: start, $lte: end } });
      appointmentChart.push({
        month: start.toLocaleDateString("en-IN", { month: "short" }),
        count
      });
    }

    // User growth (last 6 months)
    const userGrowth = [];
    for (let i = 5; i >= 0; i--) {
      const d     = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end   = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const users = await User.countDocuments({
        role: "patient", createdAt: { $gte: start, $lte: end }
      });
      userGrowth.push({
        month: start.toLocaleDateString("en-IN", { month: "short" }),
        users
      });
    }

    // Top doctors by appointment count
    const topDoctorsRaw = await Appointment.aggregate([
      { $group: { _id: "$doctorId", appointmentCount: { $sum: 1 }, doctorName: { $first: "$doctorName" } } },
      { $sort: { appointmentCount: -1 } },
      { $limit: 5 }
    ]);

    const topDoctors = await Promise.all(
      topDoctorsRaw.map(async (d) => {
        const doc = await User.findById(d._id).select("specialization avgRating");
        return {
          name:             d.doctorName,
          appointmentCount: d.appointmentCount,
          specialization:   doc?.specialization || "—",
          avgRating:        doc?.avgRating || 0
        };
      })
    );

    // Status breakdown
    const statuses = ["pending", "confirmed", "completed", "cancelled"];
    const statusBreakdown = await Promise.all(
      statuses.map(async (status) => ({
        status,
        count: await Appointment.countDocuments({ status })
      }))
    );

    res.json({
      totalUsers, activeDoctors, totalAppointments,
      thisMonthAppointments, appointmentChart,
      userGrowth, topDoctors, statusBreakdown
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
