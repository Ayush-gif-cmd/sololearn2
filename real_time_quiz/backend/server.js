const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const mongoose = require('mongoose');

// ---- ADD Multer for Uploads ----
const multer = require('multer');
const fs = require('fs');

// Make sure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Use student name and timestamp for filename if provided
    const studentName = req.body.student ? req.body.student.replace(/\s+/g, '_') : 'unknown';
    const timestamp = Date.now();
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, `${studentName}_${timestamp}${ext}`);
  }
});
const upload = multer({ storage: storage });

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST"]
  }
});

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/quizDB')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    console.log('Continuing without MongoDB...');
  });

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// Student Response Schema & Model
const studentResponseSchema = new mongoose.Schema({
  studentName: String,
  answers: [String],
  correctAnswersCount: Number,
  totalQuestions: Number,
  percentage: Number,
  passed: Boolean,
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

const StudentResponse = mongoose.model('StudentResponse', studentResponseSchema);

// Quiz Questions
const questions = [
  {
    question: "What is the capital of France?",
    options: ["Berlin", "Madrid", "Paris", "Rome"],
    correctAnswer: "Paris",
    explanation: "Paris is the capital city of France and one of the most visited cities in the world."
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Earth", "Mars", "Jupiter", "Venus"],
    correctAnswer: "Mars",
    explanation: "Mars is known as the Red Planet due to iron oxide (rust) on its surface."
  },
  {
    question: "Who wrote the play 'Hamlet'?",
    options: ["William Shakespeare", "Charles Dickens", "Jane Austen", "Leo Tolstoy"],
    correctAnswer: "William Shakespeare",
    explanation: "Hamlet is one of Shakespeare's most famous tragedies, written around 1600-1601."
  },
  {
    question: "What is the smallest prime number?",
    options: ["0", "1", "2", "3"],
    correctAnswer: "2",
    explanation: "2 is the smallest and only even prime number. A prime number has exactly two factors: 1 and itself."
  },
  {
    question: "Which programming language is known for 'Write Once, Run Anywhere'?",
    options: ["Python", "Java", "C++", "JavaScript"],
    correctAnswer: "Java",
    explanation: "Java's motto 'Write Once, Run Anywhere' refers to its platform independence through the JVM."
  },
  {
    question: "What does HTML stand for?",
    options: ["Hypertext Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlink Text Management Language"],
    correctAnswer: "Hypertext Markup Language",
    explanation: "HTML (Hypertext Markup Language) is the standard markup language for creating web pages."
  },
  {
    question: "Which of these is NOT a JavaScript framework?",
    options: ["React", "Vue.js", "Angular", "Laravel"],
    correctAnswer: "Laravel",
    explanation: "Laravel is a PHP framework, while React, Vue.js, and Angular are JavaScript frameworks."
  },
  {
    question: "What is the result of 2 + 2 * 3 in most programming languages?",
    options: ["12", "8", "10", "6"],
    correctAnswer: "8",
    explanation: "Due to operator precedence, multiplication is performed before addition: 2 + (2 * 3) = 2 + 6 = 8."
  }
];

let scores = {};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Serve static files from frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// API endpoint to get questions (for fallback)
app.get('/api/questions', (req, res) => {
  res.json(questions);
});

// ---- ADD: Upload Endpoint ----
app.post('/upload', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }
  // Student name is available in req.body.student
  console.log(`Received video from: ${req.body.student || 'unknown'} (${req.file.filename})`);
  res.status(200).send('Video uploaded successfully.');
});

// Routes
app.get('/teacher', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/teacher.html'));
});

app.get('/student', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/student.html'));
});

app.get('/', (req, res) => {
  res.redirect('/student');
});

// Optional: View all saved responses (for testing)
app.get('/api/results', async (req, res) => {
  const results = await StudentResponse.find({});
  res.json(results);
});

function sendAllQuestions(socket) {
  socket.emit('questions', questions);
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('joinQuiz', ({ name, role }) => {
    scores[socket.id] = { name, role, score: 0 };
    io.emit('updateScores', scores);
    if (role === 'Student') {
      sendAllQuestions(socket);
    }
  });

  socket.on('submitAllAnswers', ({ answers, name }) => {
    let correctCount = 0;
    answers.forEach((ans, i) => {
      if (ans === questions[i]?.correctAnswer) {
        correctCount++;
      }
    });

    const total = questions.length;
    const percentage = Math.round((correctCount / total) * 100);
    const passed = percentage >= 40;

    const submissionTime = new Date();
    
    // Update scores immediately
    if (scores[socket.id]) {
      scores[socket.id].score = percentage;
      scores[socket.id].name = name;
    }

    const resultData = {
      score: percentage,
      total,
      answers: questions.map((q, idx) => ({
        question: q.question,
        correctAnswer: q.correctAnswer,
        userAnswer: answers[idx],
        explanation: q.explanation
      })),
      submittedAt: submissionTime
    };

    // Send results to student
    socket.emit('quizResults', resultData);
    
    // Try to save to MongoDB if available
    if (mongoose.connection.readyState === 1) {
      const response = new StudentResponse({
        studentName: name,
        answers,
        correctAnswersCount: correctCount,
        totalQuestions: total,
        percentage,
        passed,
        submittedAt: submissionTime
      });

      response.save()
        .then(() => {
          console.log(`Quiz result saved for ${name}: ${percentage}%`);
        })
        .catch(err => console.error("Failed to save submission:", err));
    } else {
      console.log(`Quiz result (MongoDB not available) for ${name}: ${percentage}%`);
    }

    io.emit('updateScores', scores);
  });

  socket.on('disconnect', () => {
    delete scores[socket.id];
    io.emit('updateScores', scores);
  });
});

server.listen(3010, () => {
  console.log('Server running at http://localhost:3010');
});
