import React, { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import './teacherRTQ.css';

type ScoreEntry = { name: string; role: 'Student' | 'Teacher'; score: number };
type Scores = Record<string, ScoreEntry>;

const BACKEND_URL = import.meta.env.VITE_RTQ_BACKEND_URL || 'http://localhost:3010';

export default function TeacherRTQ() {
  const socketRef = useRef<Socket | null>(null);
  const [scores, setScores] = useState<Scores>({});

  useEffect(() => {
    const socket = io(BACKEND_URL, { transports: ['websocket'] });
    socketRef.current = socket;
    const name = 'Teacher';
    socket.emit('joinQuiz', { name, role: 'Teacher' });
    socket.on('updateScores', (incoming: Scores) => setScores(incoming));
    return () => socket.disconnect();
  }, []);

  const students = useMemo(() => Object.values(scores).filter(s => s.role === 'Student'), [scores]);
  const average = useMemo(() => {
    if (students.length === 0) return 0;
    return Math.round(students.reduce((sum, s) => sum + (s.score || 0), 0) / students.length);
  }, [students]);

  const sorted = useMemo(() => [...students].sort((a, b) => b.score - a.score), [students]);

  return (
    <div className="teacher-root">
      <div className="floating-particles">
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
      </div>
      
      <div className="dashboard-container slide-in">
        <div className="header">
          <div className="header-content">
            <h1>🎓 Teacher Dashboard</h1>
            <p className="header-subtitle">Control and monitor your quiz session in real-time</p>
          </div>
          <div className="connection-status">
            <div className={`status-indicator ${students.length > 0 ? 'connected' : 'waiting'}`} />
            <span className="status-text">
              {students.length > 0 ? 'Live Session Active' : 'Waiting for Students'}
            </span>
          </div>
        </div>
        
        <div className="controls-section">
          <h3 className="section-title">🎮 Quiz Statistics</h3>
          <div className="stats-grid">
            <div className="stat-card students-card">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <div className="stat-number">{students.length}</div>
                <div className="stat-label">Students Connected</div>
              </div>
              <div className={`stat-indicator ${students.length > 0 ? 'active' : 'inactive'}`} />
            </div>
            <div className="stat-card average-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <div className="stat-number">{average}%</div>
                <div className="stat-label">Average Score</div>
              </div>
              <div className={`stat-indicator ${average >= 40 ? 'good' : 'needs-improvement'}`} />
            </div>
            <div className="stat-card completion-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <div className="stat-number">{students.filter(s => s.score > 0).length}</div>
                <div className="stat-label">Completed Quizzes</div>
              </div>
              <div className="stat-indicator active" />
            </div>
          </div>
        </div>

        <div className="grid-layout">
          <div className="responses-section">
            <div className="section-header">
              <h3 className="section-title">💬 Student Activity</h3>
              <div className="activity-indicator">
                <span className="pulse-dot" />
                <span>Live Updates</span>
              </div>
            </div>
            <div className="log-container">
              <div className="log-content">
                {students.length === 0 ? (
                  <div className="empty-log">
                    <div className="empty-icon">📋</div>
                    <p>Waiting for student responses...</p>
                    <p className="empty-subtitle">Share the student quiz link to get started</p>
                  </div>
                ) : (
                  <div className="activity-list">
                    {students.map((student, index) => (
                      <div key={student.name} className="activity-item">
                        <div className="activity-avatar">{student.name.charAt(0).toUpperCase()}</div>
                        <div className="activity-details">
                          <div className="activity-name">{student.name}</div>
                          <div className="activity-status">
                            {student.score > 0 ? `Completed with ${student.score}%` : 'Taking quiz...'}
                          </div>
                        </div>
                        <div className={`activity-status-dot ${student.score > 0 ? 'completed' : 'in-progress'}`} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="scoreboard-section">
            <div className="section-header">
              <h3 className="section-title">🏆 Live Leaderboard</h3>
              <div className="refresh-indicator">
                <span className="refresh-dot" />
                <span>Auto-refresh</span>
              </div>
            </div>
            <div className="scoreboard">
              {sorted.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🏆</div>
                  <p>No students connected yet</p>
                  <p className="empty-subtitle">The leaderboard will appear when students join</p>
                </div>
              ) : (
                <div className="leaderboard">
                  {sorted.map((s, index) => (
                    <div 
                      key={`${s.name}-${index}`} 
                      className={`score-card slide-in rank-${index + 1}`} 
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="rank-indicator">
                        <span className="rank-number">{index + 1}</span>
                        <span className="rank-badge">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🎖️'}
                        </span>
                      </div>
                      <div className="student-info">
                        <div className="student-name">{s.name}</div>
                        <div className="student-progress">
                          <div className="progress-bar-mini" style={{ width: `${s.score}%` }} />
                        </div>
                      </div>
                      <div className="student-score">
                        <span className="score-number">{s.score}</span>
                        <span className="score-unit">%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        
        {students.length > 0 && (
          <div className="summary-section">
            <h3 className="section-title">📈 Session Summary</h3>
            <div className="summary-cards">
              <div className="summary-card">
                <div className="summary-icon">🎯</div>
                <div className="summary-stat">
                  <div className="summary-number">{students.filter(s => s.score >= 40).length}</div>
                  <div className="summary-label">Students Passed</div>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon">⭐</div>
                <div className="summary-stat">
                  <div className="summary-number">{Math.max(...students.map(s => s.score))}%</div>
                  <div className="summary-label">Highest Score</div>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon">📝</div>
                <div className="summary-stat">
                  <div className="summary-number">{students.filter(s => s.score > 0).length}</div>
                  <div className="summary-label">Submissions</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


