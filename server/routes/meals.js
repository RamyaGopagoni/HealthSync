const express = require("express");
const router  = express.Router();
const axios   = require("axios");
const MealLog = require("../models/MealLog");
const { protect } = require("../middleware/authMiddleware");

// GET search food via Nutritionix (proxy to avoid CORS)
router.get("/search", protect, async (req, res) => {
  try {
    const { q } = req.query;
    // Using Nutritionix instant endpoint (free, no key needed for basic search)
    const response = await axios.get(
      `https://trackapi.nutritionix.com/v2/search/instant?query=${q}`,
      {
        headers: {
          "x-app-id":  process.env.NUTRITIONIX_APP_ID  || "demo",
          "x-app-key": process.env.NUTRITIONIX_APP_KEY || "demo"
        }
      }
    );

    // Return common foods
    const foods = response.data.common?.slice(0, 8).map(f => ({
      food_name:               f.food_name,
      nf_calories:             f.full_nutrients?.find(n => n.attr_id === 208)?.value || 0,
      nf_protein:              f.full_nutrients?.find(n => n.attr_id === 203)?.value || 0,
      nf_total_carbohydrate:   f.full_nutrients?.find(n => n.attr_id === 205)?.value || 0,
      nf_total_fat:            f.full_nutrients?.find(n => n.attr_id === 204)?.value || 0,
    })) || [];

    res.json(foods);
  } catch (err) {
    // If Nutritionix fails, return empty so user can still manually enter
    res.json([]);
  }
});

// GET all meal logs
router.get("/", protect, async (req, res) => {
  try {
    const logs = await MealLog.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST log a meal
router.post("/", protect, async (req, res) => {
  try {
    const { name, mealType, calories, protein, carbs, fat, quantity } = req.body;
    const log = await MealLog.create({
      userId: req.user._id, name, mealType,
      calories, protein, carbs, fat, quantity
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE a meal log
router.delete("/:id", protect, async (req, res) => {
  try {
    const log = await MealLog.findOne({ _id: req.params.id, userId: req.user._id });
    if (!log) return res.status(404).json({ message: "Not found" });
    await MealLog.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
