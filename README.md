# 🚀 Sololearn Clone: Interactive Learning Platform

<p align="center">
  <b>A comprehensive e-learning platform with interactive courses, real-time quizzes, and integrated webcam monitoring.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20Vite-blue.svg" alt="Frontend">
  <img src="https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-green.svg" alt="Backend">
  <img src="https://img.shields.io/badge/RealTime-Socket.io-orange.svg" alt="Socket.io">
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS-teal.svg" alt="Tailwind CSS">
</p>

---

## 📌 Project Overview
This project is an advanced e-learning platform inspired by **Sololearn**. It provides interactive coding lessons, real-time teacher-student quiz sessions, and proctoring tools such as webcam monitoring to ensure academic integrity.

The system is robustly divided into three main components:
1. **Main UI/Frontend** (Vite + React)
2. **RESTful Express Backend** (Handling auth, progress, and API integrations)
3. **Real-Time Quiz Engine** (Powered by Socket.io for live assessments)

---

## 🏗️ System Architecture

```mermaid
graph TD;
    Client[Web Browser - React UI] -->|REST API calls| Express[Express Backend - Port 3000];
    Client -->|WebSockets| Quiz[Real-Time Quiz Backend - Port 4000];
    
    subgraph Services
        Express --> DB[(Database / API)];
        Express --> Gemini[Gemini API - AI Integration];
        Quiz --> State[Live Game State];
    end
    
    subgraph User Capabilities
        Client -.-> Webcam[Webcam Monitor Snapshot];
        Client -.-> Editor[Monaco Code Editor];
    end
```

---

## 📂 Project Structure

```text
📁 sololearn
├── 📄 .env                    # Environment variables (API Keys)
├── 📁 src/                    # Main Vite + React Frontend
├── 📁 express-backend/        # Main REST API Backend (Node/Express)
├── 📁 real_time_quiz/         # Live Quiz features
│   ├── 📁 backend/            # Socket.io Quiz Server
│   └── 📁 frontend/           # Dedicated Student/Teacher UI files
└── 📄 package.json            # Root configuration
```

---

## ⚙️ Setup & Installation

### 1. Environment Variables Configuration
Before starting, create a `.env` file in the root directory and securely configure your API credentials:

```bash
# File: .env
GEMINI_API_KEY=your_gemini_api_key_here
# Add any other required environment variables (e.g., DB URI, JWT Secrets)
```
> **⚠️ Security Warning:** Never commit your `.env` file to version control.

### 2. Install Project Dependencies
You must install the packages for each segment of the stack individually. Open a terminal and run:

```bash
# Install root/frontend dependencies
npm install

# Install Express Backend dependencies
cd express-backend
npm install
cd ..

# Install Real-Time Quiz Backend dependencies
cd real_time_quiz/backend
npm install
cd ../..
```

---

## 💻 How to Run the Application

To successfully boot the platform, you will need to start the Backend servers and the Frontend client simultaneously using multiple terminal tabs.

### Step 1: Start the Backends

**Terminal 1: Express Backend**
Handles authentication, DB queries, and web application routing.
```bash
cd express-backend
node src/server.js
# Runs on Port 3000
```

**Terminal 2: Real-Time Quiz Backend**
Handles real-time WebSocket communication for live quizzes.
```bash
cd real_time_quiz/backend
node server.js
# Runs on Port 4000
```

### Step 2: Start the Frontend UI

**Terminal 3: Vite React Client**
The main interface where users learn and interact.
```bash
# From the root directory:
npm run dev
```

### 🌐 Access Points
Once all terminal windows are running, access the ecosystem in your browser:
- **Main React Application:** [http://localhost:5173](http://localhost:5173) 
- **Express Backend APIs:** [http://localhost:3000](http://localhost:3000)
- **Live Quiz Students/Teachers:** Open `real_time_quiz/frontend/student.html` or `teacher.html` directly in your browser.

---

## ✨ Core Features
- **Integrated Code Editor:** Write and execute code directly in the browser via Monaco editor integrations.
- **Proctoring / Webcam Monitoring:** Background snapshot capabilities natively built-in to track student presence and focus.
- **Live Quiz Sessions:** Teachers can host synchronized quizzes via raw WebSockets.
- **AI Tutors:** Connected securely to the Gemini API to provide smart feedback.

---
If you encounter any bugs or need to configure a specific module, please check the individual READMEs housed within their respective subfolders. Happy Coding!
