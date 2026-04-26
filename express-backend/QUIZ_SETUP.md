# Quiz Setup Guide

## Overview
This backend provides dynamic quiz generation using Google's Gemini AI API. It can generate quizzes for any programming topic like HTML, CSS, JavaScript, Python, Java, C, SQL, etc.

## Setup Steps

### 1. Create Environment File
Create a `.env` file in the `express-backend` directory with the following content:

```env
# Backend Environment Variables
PORT=3000
NODE_ENV=development

# MongoDB Connection (optional - server will work without it for quiz functionality)
MONGODB_URI=mongodb://localhost:27017/sololearn

# Google Gemini AI API Key (REQUIRED for AI-powered quiz generation)
# Get your API key from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_actual_gemini_api_key_here

# JWT Secret for authentication
JWT_SECRET=your_jwt_secret_here
```

### 2. Get Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key
5. Replace `your_actual_gemini_api_key_here` in the `.env` file

### 3. Install Dependencies
```bash
cd express-backend
npm install
```

### 4. Start the Server
```bash
npm run dev
```

## API Endpoints

### Test Quiz Routes
- `GET /api/quiz/test` - Test if quiz routes are working

### Generate AI Quiz
- `POST /api/quiz/generate-quiz` - Generate quiz using Gemini AI
  - Body: `{ "topic": "HTML Fundamentals" }`
  - Requires: GEMINI_API_KEY

### Fallback Quiz (No API Key Required)
- `POST /api/quiz/generate-quiz-fallback` - Generate basic quiz without AI
  - Body: `{ "topic": "HTML Fundamentals" }`
  - Always works, provides basic questions

## Frontend Integration

The frontend components have been updated to use the correct endpoint:
- **Before**: `POST /api/quiz` ❌ (404 error)
- **After**: `POST /api/quiz/generate-quiz` ✅

## Troubleshooting

### 404 Error
- Make sure the backend server is running on port 3000
- Check that the quiz routes are properly mounted in `src/routes/index.js`

### 500 Error - "Quiz generation service not configured"
- Check that GEMINI_API_KEY is set in your `.env` file
- Restart the server after adding the environment variable

### API Key Issues
- Verify your Gemini API key is valid
- Check if you have exceeded your API quota
- Ensure the key has the necessary permissions

## Testing

1. Start the backend server
2. Test the health endpoint: `http://localhost:3000/health`
3. Test quiz routes: `http://localhost:3000/api/quiz/test`
4. Try generating a quiz from any course page

## Fallback Mode

If you don't have a Gemini API key, the system will:
1. Show a warning in the console
2. Still allow testing of quiz routes
3. Provide fallback quiz generation with basic questions
4. Work for all course types (HTML, CSS, JavaScript, Python, Java, C, SQL, etc.)

## Course Support

This dynamic quiz system works with all programming courses:
- HTML Fundamentals
- CSS Styling
- JavaScript Programming
- Python Basics
- Java Development
- C Programming
- SQL Database
- General AI Concepts
- And any other programming topics

