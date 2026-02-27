const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");

dotenv.config();

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors({
  origin: "http://localhost:3000", // Next.js frontend
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());


/* ================= DB CONNECTION ================= */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Atlas connected");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

connectDB();

/* ================= ROUTES ================= */
app.get("/", (req, res) => {
  res.send("API running");
});

// Example auth routes (you’ll expand this)
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/cases", require("./routes/caseRoutes"));
app.use("/api/deadlines", require("./routes/deadlineRoutes"));
app.use("/api/audit", require("./routes/auditRoutes"));

/* ================= SERVER ================= */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
