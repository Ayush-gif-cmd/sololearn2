// routes/index.js
import express from "express";
import videoRoutes from "./videoRoutes.js";
import locationRoutes from "./locationRoutes.js";
import aiRoutes from "./aiRoutes.js";
import quizRoutes from "./quizRoutes.js";
import {
  createUser,
  getUserById,
  updateUser,
  signIn,
  saveProgress,
  getProgress,
  getLeaderboard,
  useStreakSaver,
  registerAadhaar,
  verifyAadhaarUser
} from "../controllers/userController.js";
import multer from "multer";
import User from "../models/userModel.js";
import preQuiz from "../models/preQuiz.js";
import bcrypt from "bcrypt";
import fs from "fs";
import path from "path";

const router = express.Router();
const upload = multer();

// Configure multer for file uploads (PNG snapshots)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(process.cwd(), 'uploads', 'webcam-snapshots');
    // Create directory if it doesn't exist
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const userId = req.body.userId || 'anonymous';
    // Build a sensible base name depending on field (face or screen)
    const purpose = file.fieldname === 'screen' ? 'screen' : 'face';
    cb(null, `snapshot-${purpose}-${userId}-${timestamp}.png`);
  }
});

const fileUpload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Sub-Routes
router.use("/videos", videoRoutes);
router.use("/location", locationRoutes);
router.use("/generate-question", aiRoutes); 
router.use("/quiz", quizRoutes);

// Models
router.use("/generate-preQuiz", preQuiz);

// User Routes
router.post("/users", createUser);
router.get("/users/:id", getUserById);
router.put("/users/:id", updateUser);

// Aadhaar
router.post("/register", upload.single("photo"), registerAadhaar);
router.post("/kyc", upload.single("selfie"), verifyAadhaarUser);

// Signup
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      progress: [],
      streak: {
        currentStreak: 1,
        longestStreak: 1,
        streakSaversUsed: 0,
        lastActiveDate: new Date(),
      },
    });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error registering user", error: error.message });
  }
});

// Webcam snapshot upload endpoint (supports face and optional screen image)
router.post("/upload", fileUpload.fields([
  { name: 'snapshot', maxCount: 1 },
  { name: 'screen', maxCount: 1 }
]), async (req, res) => {
  try {
    const faceFile = req.files?.snapshot?.[0] || null;
    const screenFile = req.files?.screen?.[0] || null;
    if (!faceFile && !screenFile) {
      return res.status(400).json({ success: false, message: "No files uploaded" });
    }

    const { userId, quizId, timestamp } = req.body;
    
    // Log the snapshot in the database
    if (userId) {
      try {
        const user = await User.findById(userId);
        if (user) {
          if (!user.webcamSnapshots) {
            user.webcamSnapshots = [];
          }
          if (faceFile) {
            user.webcamSnapshots.push({
              filename: faceFile.filename,
              path: faceFile.path,
              quizId: quizId || null,
              timestamp: timestamp || new Date(),
              size: faceFile.size,
              type: 'face'
            });
          }
          if (screenFile) {
            user.webcamSnapshots.push({
              filename: screenFile.filename,
              path: screenFile.path,
              quizId: quizId || null,
              timestamp: timestamp || new Date(),
              size: screenFile.size,
              type: 'screen'
            });
          }
          await user.save();
        }
      } catch (dbError) {
        console.error('Error saving snapshot to database:', dbError);
        // Continue with success response even if DB logging fails
      }
    }

    res.status(200).json({ 
      success: true, 
      message: "Snapshot(s) uploaded successfully",
      files: {
        face: faceFile?.filename || null,
        screen: screenFile?.filename || null
      },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ success: false, message: "Upload failed", error: err.message });
  }
});

// Screenshot logging
router.post("/screenshot-attempt", async (req, res) => {
  const { userId, timestamp, reason } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.screenshotAttempts.push({
      timestamp: timestamp || new Date(),
      reason: reason || "Unknown",
    });

    await user.save();
    res.status(200).json({ success: true, message: "Attempt logged" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Auth & Learning
router.post("/login", signIn);
router.post("/progress", saveProgress);
router.get("/progress/:userId/:courseId", getProgress);
router.get("/leaderboard", getLeaderboard);
router.post("/streak-saver", useStreakSaver);

export default router;
