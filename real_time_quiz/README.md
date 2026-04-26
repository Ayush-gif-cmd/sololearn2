# Real-Time Quiz System

A comprehensive real-time quiz platform with student and teacher interfaces, built with React, TypeScript, Socket.IO, and Express.

## Features

### Student Interface
- 🎯 Interactive quiz taking with real-time updates
- ⏱️ Timer-based questions with auto-submit
- 📹 Webcam recording and screen capture
- 🔍 Face detection for monitoring
- 📱 Responsive design for all devices
- 🎉 Animated results with confetti
- 🔒 Fullscreen mode for exam integrity

### Teacher Interface
- 🎓 Live dashboard with real-time monitoring
- 📊 Student performance analytics
- 🏆 Dynamic leaderboard
- 👥 Student activity tracking
- 📈 Session statistics and summary
- 🔄 Auto-refreshing data

## Tech Stack

- **Frontend**: React 18, TypeScript, Socket.IO Client
- **Backend**: Node.js, Express, Socket.IO, MongoDB (optional)
- **Styling**: Custom CSS with modern gradients and animations
- **Features**: File uploads (Multer), Real-time communication

## Setup Instructions

### 1. Backend Setup
```bash
cd real_time_quiz/backend
npm install
npm start
```
Server will run on http://localhost:3010

### 2. Frontend (React) Setup
The quiz is integrated into the main React application. Navigate to:
- **Student Quiz**: http://localhost:5173/realtime-quiz/student
- **Teacher Dashboard**: http://localhost:5173/realtime-quiz/teacher

### 3. Environment Variables
Create `.env.local` in the main project root:
```
VITE_RTQ_BACKEND_URL=http://localhost:3010
```

## Usage

### For Teachers
1. Open the teacher dashboard
2. Share the student quiz link with participants
3. Monitor real-time progress and scores
4. View detailed analytics and leaderboard

### For Students
1. Enter your name on the welcome screen
2. Grant camera and screen sharing permissions
3. Answer questions within the time limit
4. View your results and explanations

## Key Improvements Made

### UI/UX Enhancements
- ✨ Modern gradient theme maintained throughout
- 📱 Fully responsive design for mobile and desktop
- 🎨 Enhanced animations and micro-interactions
- 🎯 Better visual hierarchy and typography
- 🔄 Smooth transitions and hover effects

### Technical Improvements
- 🔗 Proper React Router integration
- 🎯 TypeScript for better type safety
- 🔄 Improved real-time communication
- 📊 Enhanced error handling
- 🎨 Modular CSS architecture
- 📱 Mobile-first responsive design

### Navigation
- Footer links now use React Router Link components
- Proper navigation without page refreshes
- Emoji icons for better visual appeal

## File Structure
```
real_time_quiz/
├── backend/
│   ├── server.js          # Main server file
│   ├── package.json       # Dependencies
│   └── uploads/           # Video uploads directory
├── frontend/              # Original HTML files (legacy)
└── README.md             # This file

src/components/realtime/   # React components
├── StudentRTQ.tsx        # Student quiz component
├── TeacherRTQ.tsx        # Teacher dashboard component
├── studentRTQ.css        # Student styles
└── teacherRTQ.css        # Teacher styles
```

## Browser Requirements
- Modern browser with WebRTC support
- Camera and microphone permissions
- Screen sharing capability
- JavaScript enabled

## Notes
- MongoDB is optional; the system works with in-memory storage
- Face detection requires face-api.js models on the server
- Recording features require HTTPS in production
- Timer is set to 60 seconds per quiz session

## Troubleshooting

### Common Issues
1. **Port 3010 already in use**: Kill existing process or change port
2. **MongoDB connection failed**: System continues without database
3. **Camera permissions**: Ensure browser permissions are granted
4. **CORS errors**: Check backend CORS configuration

### Development Commands
```bash
# Start backend server
cd real_time_quiz/backend && npm start

# Start React development server
npm run dev

# Check running processes on port 3010
netstat -ano | findstr ":3010"
```
