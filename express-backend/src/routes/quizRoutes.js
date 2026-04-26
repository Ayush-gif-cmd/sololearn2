import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = express.Router();

// Function to initialize Gemini AI when needed
const getGeminiAI = () => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.trim().length === 0) {
    return null;
  }
  try {
    return new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
  } catch (error) {
    console.error("❌ Failed to initialize GoogleGenerativeAI:", error.message);
    return null;
  }
};

// 🧪 Test route to verify quiz routes are working
router.get("/test", (req, res) => {
  res.json({ 
    message: "Quiz routes are working!", 
    timestamp: new Date().toISOString(),
    geminiConfigured: !!process.env.GEMINI_API_KEY
  });
});

// POST /api/quiz/generate-quiz
router.post("/generate-quiz", async (req, res) => {
  console.log("📝 Quiz generation request received:", {
    body: req.body,
    timestamp: new Date().toISOString()
  });

  // Initialize Gemini AI
  const genAI = getGeminiAI();
  
  // Check if Gemini API is configured
  if (!genAI) {
    console.error("❌ Gemini API not configured - API key missing or invalid");
    return res.status(500).json({ 
      error: "Quiz generation service not configured. Please check GEMINI_API_KEY environment variable." 
    });
  }
  
  console.log("✅ Gemini content generated");

  const { title, description, type, count, topic } = req.body;
  
  // Validate required fields
  if (!topic && !title) {
    console.error("❌ Missing required field: topic or title");
    return res.status(400).json({ 
      error: "Missing required field: topic or title" 
    });
  }
  
  // Use topic if provided, otherwise fall back to title
  const quizTopic = topic || title || 'Programming';
  const questionCount = count || 5;
  const questionType = type || 'multiple-choice';

  console.log("🎯 Generating quiz for topic:", quizTopic);

  try {
    const prompt = `
      Create ${questionCount} ${questionType} quiz questions for the topic: "${quizTopic}"
      ${description ? `Description: ${description}` : ''}
      
      Requirements:
      - Each question must have exactly 4 options
      - Indicate the correct answer clearly
      - Questions should be relevant to the topic
      - Vary difficulty from basic to intermediate
      
      IMPORTANT: Return ONLY a valid JSON array in this exact format, with no additional text:
      [
        {
          "question": "What is the purpose of HTML?",
          "options": ["To style websites", "To structure web content", "To add interactivity", "To create databases"],
          "correctAnswer": "To structure web content"
        }
      ]
      
      Do not include any explanations, markdown formatting, or text before or after the JSON array.
      The response must start with [ and end with ].
    `;

    console.log("🤖 Calling Gemini API with prompt length:", prompt.length);
    
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    console.log("✅ Gemini API response received, length:", text.length);
    console.log("📄 Raw response preview:", text.substring(0, 200) + "...");
    console.log("📄 Full response:", text);

    // Try to extract JSON from the response (in case there's extra text)
    let questions;
    let jsonText = text.trim();
    
    // Try to find JSON array in the response
    const jsonStart = jsonText.indexOf('[');
    const jsonEnd = jsonText.lastIndexOf(']');
    
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
      console.log("🔍 Extracted JSON text:", jsonText);
    }
    
    try {
      questions = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("❌ Failed to parse Gemini API response as JSON:", parseError);
      console.error("❌ Raw response:", text);
      console.error("❌ Extracted JSON text:", jsonText);
      
      // Try to clean up common issues
      let cleanedText = jsonText
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      console.log("🧹 Attempting to parse cleaned text:", cleanedText);
      
      try {
        questions = JSON.parse(cleanedText);
        console.log("✅ Successfully parsed after cleaning");
      } catch (secondParseError) {
        console.error("❌ Still failed after cleaning:", secondParseError);
        return res.status(500).json({ 
          error: "Invalid response format from AI service",
          details: "Response could not be parsed as JSON even after cleaning",
          rawResponse: text.substring(0, 500) // Include first 500 chars for debugging
        });
      }
    }

    // Validate the parsed questions
    if (!Array.isArray(questions) || questions.length === 0) {
      console.error("❌ Invalid questions format:", questions);
      return res.status(500).json({ 
        error: "Invalid questions format from AI service",
        details: "Expected non-empty array of questions"
      });
    }

    console.log("✅ Successfully generated", questions.length, "questions");
    res.json({ questions });
    
  } catch (error) {
    console.error("❌ Error generating quiz:", error);
    
    // Provide more specific error messages
    if (error.message.includes('API key')) {
      return res.status(401).json({ 
        error: "Invalid or missing API key for AI service" 
      });
    } else if (error.message.includes('quota')) {
      return res.status(429).json({ 
        error: "AI service quota exceeded. Please try again later." 
      });
    } else {
      return res.status(500).json({ 
        error: "Quiz generation failed",
        details: error.message 
      });
    }
  }
});

// Fallback quiz generation route (works without Gemini API)
router.post("/generate-quiz-fallback", async (req, res) => {
  console.log("📝 Fallback quiz generation request received");
  
  const { topic } = req.body;
  const quizTopic = topic || 'Programming';
  
  // Generate simple fallback questions
  const fallbackQuestions = [
    {
      question: `What is the main purpose of ${quizTopic}?`,
      options: [
        "To solve problems",
        "To create confusion", 
        "To waste time",
        "To break things"
      ],
      correctAnswer: "To solve problems"
    },
    {
      question: `Which of the following is NOT a common feature of ${quizTopic}?`,
      options: [
        "Learning",
        "Practice",
        "Understanding",
        "Avoidance"
      ],
      correctAnswer: "Avoidance"
    },
    {
      question: `How should you approach learning ${quizTopic}?`,
      options: [
        "Start with basics",
        "Jump to advanced topics",
        "Skip the fundamentals",
        "Ignore documentation"
      ],
      correctAnswer: "Start with basics"
    }
  ];
  
  console.log("✅ Generated fallback questions for:", quizTopic);
  res.json({ 
    questions: fallbackQuestions,
    note: "Fallback questions generated (Gemini API not configured)"
  });
});

export default router;
