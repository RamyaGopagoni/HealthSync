const mongoose = require("mongoose");

const medicineLogSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name:      { type: String, required: true },
  dosage:    { type: String },
  frequency: { type: String },
  notes:     { type: String },
}, { timestamps: true });

module.exports = mongoose.model("MedicineLog", medicineLogSchema);
