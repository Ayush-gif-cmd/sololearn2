import React, { useState } from 'react';
import WebcamProctor from './WebcamProctor.jsx';

const WebcamTest = () => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState(null);

  const handleStart = () => {
    setError(null);
    setIsActive(true);
  };

  const handleStop = () => {
    setIsActive(false);
  };

  const handleError = (error) => {
    setError(error.message || 'Webcam error occurred');
    console.error('Webcam test error:', error);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Webcam Monitoring Test</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Test Controls</h2>
          
          <div className="flex space-x-4 mb-4">
            <button
              onClick={handleStart}
              disabled={isActive}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              {isActive ? 'Monitoring Active' : 'Start Monitoring'}
            </button>
            
            <button
              onClick={handleStop}
              disabled={!isActive}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              Stop Monitoring
            </button>
          </div>

          <div className="text-sm text-gray-600">
            <p><strong>Status:</strong> {isActive ? '🟢 Active' : '🔴 Inactive'}</p>
            <p><strong>Snapshot Interval:</strong> 15 seconds</p>
            <p><strong>Upload Endpoint:</strong> http://localhost:3000/api/upload</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <strong>Error:</strong> {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Instructions</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Make sure your backend server is running on port 3000</li>
            <li>Click "Start Monitoring" to begin webcam capture</li>
            <li>Allow camera permissions when prompted</li>
            <li>You should see a webcam preview in the bottom-right corner</li>
            <li>Check browser console for snapshot upload logs</li>
            <li>Check your backend uploads/webcam-snapshots/ folder for saved images</li>
            <li>Click "Stop Monitoring" to end the test</li>
          </ol>
        </div>

        {/* WebcamProctor Component */}
        <WebcamProctor
          userId="test-user-123"
          quizId="test-quiz-webcam"
          isQuizActive={isActive}
          showPreview={true}
          onError={handleError}
        />
      </div>
    </div>
  );
};

export default WebcamTest;
