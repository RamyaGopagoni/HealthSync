// Run this once to create the admin account
// Command: node createAdmin.js

const mongoose = require("mongoose");
const dotenv   = require("dotenv");
const User     = require("./models/User");

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const existing = await User.findOne({ email: "admin@healthsync.com" });
    if (existing) {
      console.log("Admin already exists!");
      process.exit();
    }

    const admin = await User.create({
      name:     "Admin",
      email:    "admin@healthsync.com",
      password: "admin123",
      role:     "admin",
      status:   "active"
    });

    console.log("✅ Admin created successfully!");
    console.log("   Email:    admin@healthsync.com");
    console.log("   Password: admin123");
    process.exit();
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
};

createAdmin();
