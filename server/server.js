const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
const dotenv   = require("dotenv");

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// Routes
app.use("/api/auth",         require("./routes/auth"));
app.use("/api/dashboard",    require("./routes/dashboard"));
app.use("/api/workouts",     require("./routes/workouts"));
app.use("/api/meals",        require("./routes/meals"));
app.use("/api/wellness",     require("./routes/wellness"));
app.use("/api/medicines",    require("./routes/medicines"));
app.use("/api/doctors",      require("./routes/doctors"));
app.use("/api/appointments", require("./routes/appointments"));
app.use("/api/admin",        require("./routes/admin"));

// Health check
app.get("/", (req, res) => res.json({ message: "HealthSync API running" }));

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.error("MongoDB connection error:", err));
