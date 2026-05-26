const mongoose = require("mongoose");

const mealLogSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name:     { type: String, required: true },
  mealType: { type: String, enum: ["breakfast", "lunch", "dinner", "snack"], default: "breakfast" },
  calories: { type: Number, default: 0 },
  protein:  { type: Number, default: 0 },
  carbs:    { type: Number, default: 0 },
  fat:      { type: Number, default: 0 },
  quantity: { type: Number, default: 1 },
}, { timestamps: true });

module.exports = mongoose.model("MealLog", mealLogSchema);
