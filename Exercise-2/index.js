require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");
const userRoute = require("./routes/userRoute");
const errorMiddleware = require("./middleware/errorMiddleware");

if (!process.env.JWT_SECRET) {
  console.error("FATAL ERROR: JWT_SECRET is missing in .env");
  process.exit(1);
}

const app = express();

// Connect to MongoDB
connectDB();

// Core Middleware
app.use(express.json());
app.use(cookieParser());

// Public Health Check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});

// API Routes
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);

// Catch-all 404 for unknown routes (including POST /api/users)
app.use((req, res, next) => {
  const error = new Error("Route not found");
  error.statusCode = 404;
  next(error);
});

// Centralized Error Handler (must be registered after all routes)
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});