const express = require("express");
const router  = express.Router();
const jwt     = require("jsonwebtoken");
const User    = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

// Generate JWT
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// @route POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, age, gender, height, weight,
            specialization, licenseNumber, hospital, experience, consultationFee } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already registered" });

    // Doctors start as pending, patients as active
    const status = role === "doctor" ? "pending" : "active";
    // Remove empty fields so MongoDB doesn't validate them
    if (!gender) delete req.body.gender;
    if (!age) delete req.body.age;
    const user = await User.create({
  name, email, password, role, status,
  ...(age      && { age }),
  ...(gender   && { gender }),
  ...(height   && { height }),
  ...(weight   && { weight }),
  ...(specialization  && { specialization }),
  ...(licenseNumber   && { licenseNumber }),
  ...(hospital        && { hospital }),
  ...(experience      && { experience }),
  ...(consultationFee && { consultationFee }),
});

    if (role === "doctor") {
      return res.status(201).json({ message: "Registration submitted. Wait for admin approval." });
    }

    res.status(201).json({
      message: "Registered successfully",
      token: generateToken(user._id),
      user: {
        _id: user._id, name: user.name, email: user.email,
        role: user.role, age: user.age, gender: user.gender,
        height: user.height, weight: user.weight
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

    if (user.isBanned) return res.status(403).json({ message: "Your account has been suspended" });

    // Doctor must be approved
    if (user.role === "doctor" && user.status !== "active") {
      const messages = {
        pending:   "Your account is pending admin approval",
        rejected:  "Your account was rejected",
        suspended: "Your account has been suspended"
      };
      return res.status(403).json({ message: messages[user.status] });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id, name: user.name, email: user.email, role: user.role,
        age: user.age, gender: user.gender, height: user.height, weight: user.weight,
        specialization: user.specialization, hospital: user.hospital,
        experience: user.experience, consultationFee: user.consultationFee,
        avgRating: user.avgRating
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route PUT /api/auth/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, age, gender, height, weight, hospital, consultationFee } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, age, gender, height, weight, hospital, consultationFee },
      { new: true }
    ).select("-password");

    res.json({
      user: {
        _id: user._id, name: user.name, email: user.email, role: user.role,
        age: user.age, gender: user.gender, height: user.height, weight: user.weight,
        specialization: user.specialization, hospital: user.hospital,
        experience: user.experience, consultationFee: user.consultationFee
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
