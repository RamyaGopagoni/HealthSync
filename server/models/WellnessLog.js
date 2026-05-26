const mongoose = require("mongoose");

const wellnessLogSchema = new mongoose.Schema({
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mood:    { type: Number, min: 1, max: 10, required: true },
  sleep:   { type: Number, required: true },
  stress:  { type: Number, min: 1, max: 10, default: 5 },
  water:   { type: Number, default: 0 },
  journal: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("WellnessLog", wellnessLogSchema);
