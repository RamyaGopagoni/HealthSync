const mongoose = require("mongoose");

const workoutLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name:   { type: String, required: true },
  sets:   { type: Number, required: true },
  reps:   { type: Number, required: true },
  weight: { type: Number },
  notes:  { type: String },
}, { timestamps: true });

module.exports = mongoose.model("WorkoutLog", workoutLogSchema);
