// Global webcam manager to prevent repeated camera permission requests
class WebcamManager {
  constructor() {
    this.stream = null;
    this.isInitialized = false;
    this.permissionStatus = 'unknown';
    this.listeners = new Set();
  }

  // Add listener for webcam events
  addListener(callback) {
    this.listeners.add(callback);
  }

  // Remove listener
  removeListener(callback) {
    this.listeners.delete(callback);
  }

  // Notify all listeners
  notify(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('WebcamManager: Listener error:', error);
      }
    });
  }

  // Check camera permission
  async checkPermission() {
    try {
      const permission = await navigator.permissions.query({ name: 'camera' });
      this.permissionStatus = permission.state;
      console.log('🔍 WebcamManager: Permission status:', this.permissionStatus);
      return this.permissionStatus;
    } catch (error) {
      console.log('🔍 WebcamManager: Permission API not available');
      this.permissionStatus = 'unknown';
      return 'unknown';
    }
  }

  // Get or initialize webcam stream
  async getStream() {
    // Return existing stream if available and active
    if (this.stream && this.stream.active) {
      console.log('📹 WebcamManager: Returning existing stream');
      return this.stream;
    }

    // Check permission first
    const permission = await this.checkPermission();
    if (permission === 'denied') {
      throw new Error('Camera permission denied. Please enable camera access in browser settings.');
    }

    console.log('📹 WebcamManager: Initializing new camera stream...');
    
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640, min: 240 },
          height: { ideal: 480, min: 180 },
          facingMode: 'user'
        },
        audio: false
      });

      this.isInitialized = true;
      this.notify('streamReady', this.stream);
      console.log('✅ WebcamManager: Stream initialized successfully');
      
      return this.stream;
    } catch (error) {
      this.isInitialized = false;
      this.notify('streamError', error);
      console.error('❌ WebcamManager: Failed to initialize stream:', error);
      throw error;
    }
  }

  // Stop the stream
  stopStream() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => {
        track.stop();
        console.log('📹 WebcamManager: Stopped track');
      });
      this.stream = null;
      this.isInitialized = false;
      this.notify('streamStopped');
    }
  }

  // Check if stream is active
  isStreamActive() {
    return this.stream && this.stream.active;
  }
}

// Global singleton instance
const webcamManager = new WebcamManager();

export default webcamManager;
