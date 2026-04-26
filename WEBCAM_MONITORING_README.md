# Webcam Monitoring for Dynamic Quiz

This feature adds webcam monitoring to dynamic quizzes generated using the Gemini API.

## Features

### 🎥 **Automatic Webcam Capture**
- Automatically starts webcam when quiz begins
- Captures snapshots every 15 seconds
- Uploads snapshots to backend via REST API
- Stops automatically when quiz ends

### 📹 **Video Preview**
- Small video preview visible in bottom-right corner
- Shows monitoring status (active, error, initializing)
- Displays snapshot count
- Mirror effect for natural user experience

### 🔧 **Reusable Component**
- `WebcamProctor` component can be used on any quiz page
- Starts monitoring on mount, stops on unmount
- Proper resource cleanup (streams, intervals)

## Implementation Details

### Frontend (React)
- **Component**: `src/components/WebcamProctor.jsx`
- **Integration**: Added to `src/components/DynamicQuizPage.jsx`
- **API**: Uses `navigator.mediaDevices.getUserMedia` for webcam access
- **Canvas**: Hidden `<canvas>` element for frame capture
- **Upload**: Converts frames to JPEG blobs and uploads via FormData

### Backend (Express)
- **Endpoint**: `POST /api/upload`
- **Storage**: Uses multer with disk storage
- **Location**: `express-backend/uploads/webcam-snapshots/`
- **Database**: Logs snapshots metadata to user model

## Usage

### Basic Integration
```jsx
import WebcamProctor from './components/WebcamProctor.jsx';

function QuizPage() {
  const [isQuizActive, setIsQuizActive] = useState(true);
  
  return (
    <div>
      <WebcamProctor
        userId="user-123"
        quizId="quiz-abc"
        isQuizActive={isQuizActive}
        showPreview={true}
        onError={(error) => console.error('Webcam error:', error)}
      />
      {/* Quiz content */}
    </div>
  );
}
```

### Props
- `userId`: User identifier for tracking snapshots
- `quizId`: Quiz session identifier
- `isQuizActive`: Boolean to control monitoring state
- `showPreview`: Whether to show video preview (default: true)
- `onError`: Callback for handling errors

## Error Handling

### Camera Permissions
- Graceful handling of permission denials
- User-friendly error messages
- Quiz continues even if camera fails

### Network Issues
- Upload errors don't stop monitoring
- Retry logic for failed uploads
- Fallback behavior for offline scenarios

## Security & Privacy

### Data Storage
- Snapshots stored locally on server
- Filenames include userId and timestamp
- Database metadata tracking
- Configurable retention policies

### Permissions
- Requires explicit camera permission
- Clear user notification of monitoring
- Option to continue quiz without camera

## Technical Requirements

### Browser Support
- Modern browsers with MediaDevices API
- Canvas toBlob support
- FormData for file uploads

### Server Requirements
- Node.js with Express
- Multer for file uploads
- MongoDB for metadata storage
- Sufficient disk space for snapshots

## Testing

1. **Start Backend**: `cd express-backend && npm run dev`
2. **Start Frontend**: `npm run dev`
3. **Open Dynamic Quiz**: Navigate to any lesson and start quiz
4. **Grant Permissions**: Allow camera access when prompted
5. **Verify Monitoring**: Check webcam preview in bottom-right
6. **Check Uploads**: Monitor console logs and backend uploads folder

## Troubleshooting

### Common Issues
1. **Camera Access Denied**: User must allow camera permissions
2. **Camera In Use**: Close other applications using webcam
3. **Upload Failures**: Check backend server status and network
4. **Missing Dependencies**: Ensure multer and other deps are installed

### Debug Logs
- Frontend: Check browser console for WebcamProctor logs
- Backend: Check server console for upload status
- Network: Check browser network tab for API calls

## Configuration

### Snapshot Interval
Change capture frequency in `WebcamProctor.jsx`:
```javascript
// Currently set to 15 seconds
setInterval(() => {
  captureSnapshot();
}, 15000); // Change this value
```

### File Size Limits
Adjust in backend `routes/index.js`:
```javascript
const fileUpload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit - adjust as needed
  }
});
```

### Image Quality
Modify in `WebcamProctor.jsx`:
```javascript
canvas.toBlob(async (blob) => {
  // ...upload logic
}, 'image/jpeg', 0.8); // 0.8 = 80% quality
```
