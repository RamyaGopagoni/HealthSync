const express     = require("express");
const router      = express.Router();
const { protect } = require("../middleware/authMiddleware");
const WorkoutLog  = require("../models/WorkoutLog");
const MealLog     = require("../models/MealLog");
const WellnessLog = require("../models/WellnessLog");
const Appointment = require("../models/Appointment");
const User        = require("../models/User");

// @route GET /api/dashboard/stats
router.get("/stats", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const role   = req.user.role;

    // ── PATIENT STATS ──
    if (role === "patient") {
      const now       = new Date();
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - 7);

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      // Workouts this week
      const workoutsThisWeek = await WorkoutLog.countDocuments({
        userId, createdAt: { $gte: weekStart }
      });

      // Calories today
      const todayMeals = await MealLog.find({ userId, createdAt: { $gte: todayStart } });
      const caloriesToday = todayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);

      // Today's mood
      const todayWellness = await WellnessLog.findOne({
        userId, createdAt: { $gte: todayStart }
      });

      // Upcoming appointments
      const upcomingAppointments = await Appointment.countDocuments({
        patientId: userId,
        date: { $gte: now },
        status: { $in: ["pending", "confirmed"] }
      });

      // Recent workouts
      const recentWorkouts = await WorkoutLog.find({ userId })
        .sort({ createdAt: -1 }).limit(5);

      // Calorie chart (last 7 days)
      const calorieChart = [];
      for (let i = 6; i >= 0; i--) {
        const d     = new Date();
        d.setDate(d.getDate() - i);
        const start = new Date(d.setHours(0, 0, 0, 0));
        const end   = new Date(d.setHours(23, 59, 59, 999));
        const meals = await MealLog.find({ userId, createdAt: { $gte: start, $lte: end } });
        const total = meals.reduce((s, m) => s + (m.calories || 0), 0);
        calorieChart.push({
          day: start.toLocaleDateString("en-IN", { weekday: "short" }),
          calories: total
        });
      }

      // Mood chart (last 7 days)
      const moodChart = [];
      for (let i = 6; i >= 0; i--) {
        const d     = new Date();
        d.setDate(d.getDate() - i);
        const start = new Date(d.setHours(0, 0, 0, 0));
        const end   = new Date(d.setHours(23, 59, 59, 999));
        const entry = await WellnessLog.findOne({ userId, createdAt: { $gte: start, $lte: end } });
        moodChart.push({
          day:  start.toLocaleDateString("en-IN", { weekday: "short" }),
          mood: entry?.mood || 0
        });
      }

      return res.json({
        workoutsThisWeek,
        caloriesToday,
        todayMood: todayWellness?.mood || null,
        upcomingAppointments,
        recentWorkouts,
        calorieChart,
        moodChart
      });
    }

    // ── DOCTOR STATS ──
    if (role === "doctor") {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const todayAppointments = await Appointment.countDocuments({
        doctorId: userId,
        date: { $gte: todayStart, $lte: todayEnd }
      });

      const totalPatients = await Appointment.distinct("patientId", {
        doctorId: userId, status: "completed"
      });

      const completedThisMonth = await Appointment.find({
        doctorId: userId,
        status: "completed",
        createdAt: { $gte: monthStart }
      });
      const monthEarnings = completedThisMonth.length * (req.user.consultationFee || 0);

      const todayList = await Appointment.find({
        doctorId: userId,
        date: { $gte: todayStart, $lte: todayEnd }
      }).select("patientName time status");

      return res.json({
        todayAppointments,
        totalPatients: totalPatients.length,
        monthEarnings,
        avgRating: req.user.avgRating || 0,
        todayList
      });
    }

    // ── ADMIN STATS ──
    if (role === "admin") {
      const totalUsers    = await User.countDocuments({ role: "patient" });
      const totalDoctors  = await User.countDocuments({ role: "doctor", status: "active" });
      const pendingDoctors = await User.countDocuments({ role: "doctor", status: "pending" });
      const totalAppointments = await Appointment.countDocuments();

      // Monthly appointment chart
      const appointmentChart = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const start = new Date(d.getFullYear(), d.getMonth(), 1);
        const end   = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
        const count = await Appointment.countDocuments({ createdAt: { $gte: start, $lte: end } });
        appointmentChart.push({
          month: start.toLocaleDateString("en-IN", { month: "short" }),
          count
        });
      }

      return res.json({
        totalUsers, totalDoctors, pendingDoctors,
        totalAppointments, appointmentChart
      });
    }

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
