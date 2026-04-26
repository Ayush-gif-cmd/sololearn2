import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';

const WebcamProctor = ({ 
  userId = 'anonymous', 
  quizId = null, 
  isQuizActive = true,
  showPreview = true
}) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  
  const [webcamStatus, setWebcamStatus] = useState('idle');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Show toast
  const showToastNotification = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // No snapshot capture: simple preview only

  // Start monitoring
  const startMonitoring = () => {
    console.log('📹 Webcam preview active');
  };

  // Initialize webcam
  const initWebcam = async () => {
    if (webcamStatus === 'active' || !isQuizActive) return;
    
    try {
      console.log('📹 Initializing webcam...');
      setWebcamStatus('starting');
      
      // Get webcam stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false
      });

      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Wait for video to load then activate
        videoRef.current.onloadedmetadata = () => {
          console.log('📹 Video ready, previewing');
          setWebcamStatus('active');
          showToastNotification('📹 Webcam started');
          startMonitoring();
          try { videoRef.current.play(); } catch {}
        };
        
        // Fallback: activate after 2 seconds regardless
        setTimeout(() => {
          if (webcamStatus === 'starting') {
            console.log('📹 Force activating webcam');
            setWebcamStatus('active');
            showToastNotification('📹 Webcam started');
            startMonitoring();
            try { videoRef.current && videoRef.current.play && videoRef.current.play(); } catch {}
          }
        }, 2000);
      }
    } catch (error) {
      console.error('Webcam error:', error);
      setWebcamStatus('error');
      showToastNotification('❌ Camera access denied');
    }
  };

  // Cleanup
  const cleanup = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Main effect
  useEffect(() => {
    if (isQuizActive) {
      initWebcam();
    }
    
    return cleanup;
  }, [isQuizActive]);

  if (!isQuizActive) return null;

  return (
    <div className="webcam-proctor">
      {/* No hidden canvases needed in simple preview mode */}
      
      {showPreview && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-black/80 backdrop-blur-sm rounded-lg border border-white/20 overflow-hidden shadow-2xl">
            {webcamStatus === 'active' && (
              <div>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-32 h-24 object-cover"
                  style={{ transform: 'scaleX(-1)' }}
                />
                <div className="px-2 py-1 bg-green-600/90 text-white text-xs text-center">
                  <div className="flex items-center justify-center space-x-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span>Camera On</span>
                  </div>
                </div>
              </div>
            )}

            {(webcamStatus === 'starting' || webcamStatus === 'idle') && (
              <div className="w-32 h-24 flex items-center justify-center bg-gray-700">
                <div className="text-center">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-1"></div>
                  <div className="text-white text-xs">Starting...</div>
                </div>
              </div>
            )}

            {webcamStatus === 'error' && (
              <div className="w-32 h-24 flex flex-col items-center justify-center bg-red-700 cursor-pointer" onClick={initWebcam}>
                <div className="text-center text-white">
                  <div className="text-xl mb-1">⚠️</div>
                  <div className="text-xs mb-1">Camera Error</div>
                  <div className="text-xs bg-red-600/50 rounded px-1">
                    Click to retry
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hidden video for non-preview mode */}
      {!showPreview && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ display: 'none' }}
        />
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-4 right-4 z-[60] transform transition-all duration-300">
          <div className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
            <div className="flex items-center space-x-2">
              <div className="flex-shrink-0">
                {toastMessage.includes('❌') ? (
                  <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                    <span className="text-white text-xs">✕</span>
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{toastMessage}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebcamProctor;
