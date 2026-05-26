const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  patientId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  patientName: { type: String, required: true },
  doctorId:    { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  doctorName:  { type: String, required: true },
  date:        { type: Date, required: true },
  time:        { type: String, required: true },
  reason:      { type: String },
  status: {
    type: String,
    enum: ["pending", "confirmed", "completed", "cancelled"],
    default: "pending"
  },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
