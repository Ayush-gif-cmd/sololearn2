import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';

const WebcamProctor = ({ 
  userId = 'anonymous', 
  quizId = null, 
  isQuizActive = true,
  showPreview = true,
  onError = null 
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const countdownRef = useRef(null);
  
  const [webcamStatus, setWebcamStatus] = useState('starting');
  const [snapshots, setSnapshots] = useState(0);
  const [countdown, setCountdown] = useState(15);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Show toast notification
  const showToastNotification = useCallback((message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000); // Hide after 3 seconds
  }, []);

  // Cleanup function
  const cleanup = useCallback(() => {
    console.log('🧹 WebcamProctor: Cleaning up component resources...');
    
    // Reset initialization flag
    isInitializedRef.current = false;
    
    // Stop the snapshot interval
    if (snapshotIntervalRef.current) {
      clearInterval(snapshotIntervalRef.current);
      snapshotIntervalRef.current = null;
    }

    // Stop the countdown interval
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    // Clear video element (but don't stop the global stream)
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    // Clear local stream reference
    streamRef.current = null;

    if (isMountedRef.current) {
      setWebcamStatus('stopped');
    }
  }, []);

  // Capture snapshot from video stream
  const captureSnapshot = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !streamRef.current) {
      console.warn('📸 WebcamProctor: Cannot capture - missing video stream');
      return;
    }

    // Check if video is ready
    const video = videoRef.current;
    if (video.readyState < 2) {
      console.warn('📸 WebcamProctor: Video not ready for capture');
      return;
    }

    try {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      // Draw current video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      console.log('📸 WebcamProctor: Captured frame to canvas');

      // Convert canvas to blob (JPEG format)
      canvas.toBlob(async (blob) => {
        if (!blob) {
          console.error('📸 WebcamProctor: Failed to create blob from canvas');
          return;
        }

        try {
          // Create FormData for upload
          const formData = new FormData();
          formData.append('snapshot', blob, `snapshot-${userId}-${Date.now()}.jpg`);
          formData.append('userId', userId);
          formData.append('quizId', quizId || '');
          formData.append('timestamp', new Date().toISOString());

          // Upload to backend
          const response = await axios.post('http://localhost:3000/api/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            timeout: 10000, // 10 second timeout
          });

          if (response.data.success) {
            setSnapshots(prev => prev + 1);
            showToastNotification('📸 Snapshot saved successfully!');
            console.log(`📸 WebcamProctor: Snapshot uploaded successfully`);
          } else {
            console.error('📸 WebcamProctor: Upload failed:', response.data.message);
            showToastNotification('❌ Failed to save snapshot');
          }
        } catch (uploadError) {
          console.error('📸 WebcamProctor: Upload error:', uploadError.message);
          showToastNotification('❌ Upload failed - check connection');
          // Don't stop the webcam for upload errors - continue monitoring
        }
      }, 'image/jpeg', 0.8); // 80% quality
    } catch (captureError) {
      console.error('📸 WebcamProctor: Capture error:', captureError);
      showToastNotification('❌ Failed to capture snapshot');
    }
  }, [userId, quizId, showToastNotification]);

  // Start snapshot capture intervals
  const startSnapshotCapture = useCallback(() => {
    console.log('📸 WebcamProctor: Starting snapshot capture intervals...');
    
    // Reset countdown
    setCountdown(15);
    
    // Start countdown timer (updates every second)
    countdownIntervalRef.current = setInterval(() => {
      if (!isMountedRef.current) return;
      
      setCountdown(prev => {
        const newCount = prev - 1;
        if (newCount <= 0) {
          return 15; // Reset to 15
        }
        return newCount;
      });
    }, 1000);

    // Start snapshot capture every 15 seconds
    snapshotIntervalRef.current = setInterval(() => {
      if (!isMountedRef.current) return;
      
      console.log('⏰ WebcamProctor: 15 seconds elapsed, capturing snapshot...');
      captureSnapshot();
      setCountdown(15); // Reset countdown when snapshot is taken
    }, 15000);

    // Take first snapshot after 3 seconds
    setTimeout(() => {
      if (isMountedRef.current) {
        console.log('📸 WebcamProctor: Taking initial snapshot...');
        captureSnapshot();
      }
    }, 3000);
  }, [captureSnapshot]);

  // Check camera permissions first
  const checkCameraPermission = async () => {
    try {
      const permission = await navigator.permissions.query({ name: 'camera' });
      console.log('🔍 WebcamProctor: Camera permission status:', permission.state);
      return permission.state;
    } catch (error) {
      console.log('🔍 WebcamProctor: Permission API not available, proceeding with getUserMedia');
      return 'unknown';
    }
  };

  // Initialize webcam using global manager
  const initializeWebcam = useCallback(async () => {
    if (isInitializedRef.current || !isMountedRef.current) {
      console.log('📹 WebcamProctor: Skipping initialization - already done or unmounted');
      return;
    }
    
    console.log('📹 WebcamProctor: Starting webcam initialization...');
    setWebcamStatus('initializing');
    setError(null);
    
    try {
      // Use global webcam manager to get stream (prevents repeated permission requests)
      const stream = await webcamManager.getStream();
      
      if (!isMountedRef.current) {
        // Component unmounted during initialization - don't stop the global stream
        return;
      }

      isInitializedRef.current = true;
      streamRef.current = stream;
      console.log('📹 WebcamProctor: Stream acquired successfully from manager');

      // Setup video element
      if (videoRef.current) {
        const video = videoRef.current;
        video.srcObject = stream;
        
        console.log('📹 WebcamProctor: Video stream assigned, starting playback...');
        
        // Simple approach: directly activate after setting stream
        const activateWebcam = () => {
          console.log('📹 WebcamProctor: Activating webcam monitoring');
          if (isMountedRef.current) {
            setWebcamStatus('active');
            showToastNotification('📹 Webcam monitoring active');
            
            // Start snapshot capture
            setTimeout(() => {
              if (isMountedRef.current) {
                console.log('📸 WebcamProctor: Starting snapshot capture...');
                startSnapshotCapture();
              }
            }, 1000);
          }
        };
        
        // Try to play the video
        video.play().then(() => {
          console.log('📹 WebcamProctor: Video playing, activating immediately');
          activateWebcam();
        }).catch(playError => {
          console.warn('📹 WebcamProctor: Video play failed, but continuing:', playError);
          // Activate anyway - the stream is working even if autoplay fails
          activateWebcam();
        });
        
        // Also add a direct timeout activation as failsafe
        setTimeout(() => {
          if (isMountedRef.current && streamRef.current) {
            console.log('📹 WebcamProctor: Failsafe activation');
            setWebcamStatus(currentStatus => {
              if (currentStatus === 'initializing') {
                activateWebcam();
                return 'active';
              }
              return currentStatus;
            });
          }
        }, 1500); // Activate after 1.5 seconds regardless
      }
    } catch (err) {
      console.error('📹 WebcamProctor: Initialization error:', err);
      
      if (!isMountedRef.current) return;
      
      let errorMessage = 'Failed to access webcam';
      if (err.name === 'NotAllowedError') {
        errorMessage = 'Camera permission denied. Please allow camera access and refresh.';
      } else if (err.name === 'NotFoundError') {
        errorMessage = 'No camera found. Please connect a camera device.';
      } else if (err.name === 'NotReadableError') {
        errorMessage = 'Camera is being used by another application.';
      } else if (err.name === 'OverconstrainedError') {
        errorMessage = 'Camera does not meet the required specifications.';
      }

      setError(errorMessage);
      setWebcamStatus('error');
      showToastNotification(`❌ ${errorMessage}`);
      if (onError) onError(err);
      isInitializedRef.current = false;
    }
  }, [showToastNotification, onError]);

  // Retry initialization
  const retryInitialization = useCallback(() => {
    console.log('🔄 WebcamProctor: Retrying initialization...');
    isInitializedRef.current = false;
    setWebcamStatus('idle');
    setTimeout(() => {
      if (isMountedRef.current) {
        initializeWebcam();
      }
    }, 1000);
  }, [initializeWebcam]);

  // Main initialization effect - only run once when quiz becomes active
  useEffect(() => {
    isMountedRef.current = true;
    
    if (isQuizActive && !isInitializedRef.current) {
      console.log('📹 WebcamProctor: Component mounted, initializing webcam...');
      // Immediate initialization attempt
      initializeWebcam();
    }

    // Cleanup function
    return () => {
      console.log('📹 WebcamProctor: Component unmounting...');
      isMountedRef.current = false;
      cleanup();
    };
  }, [isQuizActive]); // Remove initializeWebcam from dependencies to prevent re-mounting

  // Auto-retry if stuck in initializing state
  useEffect(() => {
    if (webcamStatus === 'initializing') {
      const retryTimer = setTimeout(() => {
        if (isMountedRef.current && webcamStatus === 'initializing') {
          console.log('⚠️ WebcamProctor: Stuck in initializing state, retrying...');
          isInitializedRef.current = false;
          setWebcamStatus('idle');
          setTimeout(() => {
            if (isMountedRef.current) {
              initializeWebcam();
            }
          }, 1000);
        }
      }, 5000); // Retry after 5 seconds if still initializing
      
      return () => clearTimeout(retryTimer);
    }
  }, [webcamStatus]); // Remove function dependencies

  // Handle quiz deactivation - simplified
  useEffect(() => {
    if (!isQuizActive) {
      console.log('📹 WebcamProctor: Quiz deactivated, cleaning up...');
      cleanup();
    }
  }, [isQuizActive]); // Remove function dependencies

  // Don't render if not active
  if (!isQuizActive) {
    return null;
  }

  return (
    <div className="webcam-proctor">
      {/* Hidden canvas for snapshot capture */}
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
        aria-hidden="true"
      />

      {/* Video preview (optional) */}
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
                  style={{ transform: 'scaleX(-1)' }} // Mirror the video
                />
                <div className="px-2 py-1 bg-green-600/90 text-white text-xs text-center">
                  <div className="flex items-center justify-center space-x-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span>Monitoring</span>
                  </div>
                  <div className="text-xs opacity-80 mb-1">{snapshots} snapshots</div>
                  <div className="text-xs bg-blue-600/50 rounded px-1">
                    Next: {countdown}s
                  </div>
                </div>
              </div>
            )}

            {webcamStatus === 'initializing' && (
              <div className="w-32 h-24 flex items-center justify-center bg-gray-700">
                <div className="text-center">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-1"></div>
                  <div className="text-white text-xs">Starting...</div>
                </div>
              </div>
            )}

            {webcamStatus === 'error' && (
              <div className="w-32 h-24 flex flex-col items-center justify-center bg-red-700 cursor-pointer" onClick={retryInitialization}>
                <div className="text-center text-white">
                  <div className="text-xl mb-1">⚠️</div>
                  <div className="text-xs mb-1">Camera Error</div>
                  <div className="text-xs bg-red-600/50 rounded px-1 hover:bg-red-600/70">
                    Click to retry
                  </div>
                </div>
              </div>
            )}
            
            {webcamStatus === 'idle' && (
              <div className="w-32 h-24 flex items-center justify-center bg-gray-600 cursor-pointer" onClick={initializeWebcam}>
                <div className="text-center text-white">
                  <div className="text-xl mb-1">📹</div>
                  <div className="text-xs mb-1">Click to start</div>
                  <div className="text-xs bg-gray-700/50 rounded px-1 hover:bg-gray-700/70">
                    Enable camera
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Error message tooltip */}
          {error && webcamStatus === 'error' && (
            <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-red-600 text-white text-sm rounded-lg shadow-lg border border-red-500">
              <div className="font-semibold mb-1">Camera Error</div>
              <div>{error}</div>
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-red-600"></div>
            </div>
          )}
        </div>
      )}

      {/* Hidden video element when preview is disabled */}
      {!showPreview && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ display: 'none' }}
          aria-hidden="true"
        />
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-4 right-4 z-[60] transform transition-all duration-300 ease-in-out">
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
