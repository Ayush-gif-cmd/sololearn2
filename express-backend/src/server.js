import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import quizRoutes from "./routes/quizRoutes.js"; // ✅ import your route
import indexRouter from "./routes/index.js"; // ✅ import main API routes

dotenv.config();
const app = express();

// 🔍 Debug environment variables
console.log("🔍 Environment Variables Debug:");
console.log("📁 .env file loaded:", process.env.NODE_ENV);
console.log("🔑 GEMINI_API_KEY exists:", !!process.env.GEMINI_API_KEY);
console.log("🔑 GEMINI_API_KEY length:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0);
console.log("🗄️ MONGODB_URI exists:", !!process.env.MONGODB_URI);
console.log("🗄️ MONGODB_URI value:", process.env.MONGODB_URI ? "***" + process.env.MONGODB_URI.slice(-20) : "undefined");
console.log("🌐 PORT:", process.env.PORT || "default 3000");

app.use(cors());
app.use(express.json());

// ✅ MONGO connection
console.log("🔧 Attempting MongoDB connection...");
if (!process.env.MONGODB_URI) {
  console.error("❌ MONGODB_URI is not defined in environment variables");
  console.error("❌ Please check your .env file");
  console.log("⚠️ Continuing without MongoDB for quiz functionality...");
} else {
  try {
    mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }).then(() => {
      console.log("✅ MongoDB connected successfully");
    }).catch(err => {
      console.error("❌ MongoDB connection error:", err.message);
      console.log("⚠️ Continuing without MongoDB for quiz functionality...");
    });
  } catch (error) {
    console.error("❌ MongoDB connection setup error:", error.message);
    console.log("⚠️ Continuing without MongoDB for quiz functionality...");
  }
}

// ✅ Mount main API routes (login, signup, etc.) - these include quiz routes
console.log("🔧 Mounting main API routes at /api");
try {
  app.use("/api", indexRouter); // ✅ MOUNT MAIN API ROUTES
  console.log("✅ Main API routes mounted successfully");
  
  // Test the quiz routes specifically
  console.log("🧪 Testing quiz routes...");
  console.log("   - GET /api/quiz/test should work");
  console.log("   - POST /api/quiz/generate-quiz should work (if GEMINI_API_KEY is set)");
  console.log("   - POST /api/quiz/generate-quiz-fallback should always work");
  
} catch (error) {
  console.error("❌ Error mounting main API routes:", error);
  console.error("❌ Error details:", error.message);
  console.error("❌ Error stack:", error.stack);
}

// ✅ basic test
app.get("/", (req, res) => {
  res.send("Server is running");
});

// Add a simple health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    mongodbConnected: mongoose.connection.readyState === 1
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Quiz test: http://localhost:${PORT}/api/quiz/test`);
  
  if (!process.env.GEMINI_API_KEY) {
    console.log("⚠️  GEMINI_API_KEY not set - quiz generation will use fallback mode");
    console.log("📝 To enable AI-powered quizzes, create a .env file with your GEMINI_API_KEY");
  }
});
