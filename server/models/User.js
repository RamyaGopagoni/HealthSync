const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ["patient", "doctor", "admin"], default: "patient" },
  isBanned: { type: Boolean, default: false },

  // Patient fields
  age:    { type: Number },
  gender: { type: String, enum: ["male", "female", "other"],required:false,default:undefined },
  height: { type: Number },
  weight: { type: Number },

  // Doctor fields
  specialization:  { type: String },
  licenseNumber:   { type: String },
  hospital:        { type: String },
  experience:      { type: Number },
  consultationFee: { type: Number },
  status: {
    type: String,
    enum: ["pending", "active", "rejected", "suspended"],
    default: "active"
  },
  rejectionReason: { type: String },
  avgRating:       { type: Number, default: 0 },
}, { timestamps: true });

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
