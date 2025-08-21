export const APP_CONFIG = {
  // App Information
  APP_TITLE: 'JARVIS Web',
  APP_VERSION: '2.0.0',
  
  // URLs
  YOUTUBE_URL: 'https://www.youtube.com',
  
  // Thresholds
  FACE_MATCH_THRESHOLD: 0.55,
  CONSECUTIVE_MATCHES_REQUIRED: 3,
  DENY_RATE_LIMIT: 3000, // ms
  FACE_RECOGNITION_INTERVAL: 300, // ms
  ASR_TIMEOUT: 10000, // ms
  
  // Messages
  INIT_MSG: 'Initializing JARVIS systems...',
  GREET_MSG: 'Hello! I am JARVIS, your personal AI assistant. I will now train on available face images and then scan for authorized users.',
  TRAINING_MSG: 'Training on available face images...',
  TRAINING_COMPLETE_MSG: 'Training complete! Starting face recognition...',
  ASK_FACE_MSG: 'Please look at the camera for face recognition.',
  ASK_PERMISSION_MSG: 'Face recognized! You are authorized. Please say "launch YouTube" or "launch" to proceed.',
  DENY_MSG: 'Access denied. Face not recognized.',
  REPEAT_MSG: 'I did not understand. Please repeat your command.',
  STARTING_MSG: 'Starting YouTube now!',
  SUCCESS_MSG: 'YouTube launched successfully!',
  
  // Error Messages
  CAMERA_ERROR_MSG: 'Camera access denied or not available. Please check permissions.',
  MIC_ERROR_MSG: 'Microphone access denied or not available. Please check permissions.',
  FACE_RECOGNITION_ERROR_MSG: 'Face recognition failed to initialize. Please refresh the page.',
  
  // Security Disclaimer
  SECURITY_DISCLAIMER: 'This application runs entirely in your browser. No data is stored or transmitted to external servers.',
  
  // Voice Commands
  POSITIVE_INTENTS: ['yes', 'launch', 'start', 'open', 'youtube', 'proceed', 'continue', 'go ahead']
};

export const APP_STATES = {
  INIT: 'INIT',
  GREET: 'GREET',
  FACE_SCAN: 'FACE_SCAN',
  ASK_PERMISSION: 'ASK_PERMISSION',
  LAUNCH_EVENT: 'LAUNCH_EVENT',
  IDLE: 'IDLE',
  ERROR: 'ERROR'
};

export const STATUS_TYPES = {
  INIT: 'INIT',
  GREET: 'GREET',
  FACE_SCAN: 'FACE_SCAN',
  LISTENING: 'LISTENING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
  IDLE: 'IDLE'
};
