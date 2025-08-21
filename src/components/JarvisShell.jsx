import React, { useState, useEffect, useRef } from 'react';
import { APP_STATES, STATUS_TYPES, APP_CONFIG } from '../config/constants.js';
import { useTTS } from '../hooks/useTTS.js';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js';
import { useCamera } from '../hooks/useCamera.js';
import faceRecognition from '../utils/faceRecognition.js';
import CameraPanel from './CameraPanel.jsx';
import StatusPill from './StatusPill.jsx';
import MicIndicator from './MicIndicator.jsx';
import GlowText from './GlowText.jsx';

const JarvisShell = () => {
  const [appState, setAppState] = useState(APP_STATES.INIT);
  const [status, setStatus] = useState(STATUS_TYPES.INIT);
  const [message, setMessage] = useState(APP_CONFIG.INIT_MSG);
  const [faceDetected, setFaceDetected] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [trainedFacesCount, setTrainedFacesCount] = useState(0);
  const [isTraining, setIsTraining] = useState(false);

  const tts = useTTS();
  const speechRecognition = useSpeechRecognition();
  const camera = useCamera();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Initialize the application
  const initializeApp = async () => {
    try {
      setAppState(APP_STATES.INIT);
      setStatus(STATUS_TYPES.INIT);
      setMessage(APP_CONFIG.INIT_MSG);

      // Initialize TTS
      await tts.initialize();
      tts.speak(APP_CONFIG.GREET_MSG);

      // Initialize face recognition models
      const modelsLoaded = await faceRecognition.initialize();
      if (!modelsLoaded) {
        throw new Error('Failed to initialize face recognition');
      }

      // Start training on available images
      setIsTraining(true);
      setMessage('Training on available face images...');
      
      const trainedFaces = await faceRecognition.trainFaces((progress, current, total) => {
        setTrainingProgress(progress);
        setMessage(`Training on image ${current}/${total}...`);
      });

      setTrainedFacesCount(trainedFaces.length);
      setIsTraining(false);
      
      if (trainedFaces.length === 0) {
        throw new Error('No faces could be trained from the images');
      }

      setMessage(`Training complete! Trained on ${trainedFaces.length} faces. Starting camera...`);
      tts.speak(`Training complete! Trained on ${trainedFaces.length} faces. Starting camera...`);

      // Start camera after training
      setTimeout(() => {
        startCamera();
      }, 2000);

    } catch (error) {
      console.error('Initialization error:', error);
      setAppState(APP_STATES.ERROR);
      setStatus(STATUS_TYPES.ERROR);
      setMessage(`Initialization failed: ${error.message}`);
      tts.speak('Initialization failed. Please check the console for details.');
    }
  };

  // Start camera and face recognition
  const startCamera = async () => {
    try {
      setAppState(APP_STATES.FACE_SCAN);
      setStatus(STATUS_TYPES.FACE_SCAN);
      setMessage('Starting camera for face recognition...');

      const success = await camera.startCamera();
      if (!success) {
        throw new Error('Failed to start camera');
      }

      setMessage('Camera started. Please look at the camera for face recognition.');
      tts.speak('Camera started. Please look at the camera for face recognition.');

      // Start face recognition after camera is active
      setTimeout(() => {
        startFaceRecognition();
      }, 1000);

    } catch (error) {
      console.error('Camera start error:', error);
      setAppState(APP_STATES.ERROR);
      setStatus(STATUS_TYPES.ERROR);
      setMessage(`Camera error: ${error.message}`);
    }
  };

  // Start face recognition
  const startFaceRecognition = async () => {
    try {
      if (!camera.isActive || !faceRecognition.isReady()) {
        throw new Error('Camera not ready or face recognition not trained');
      }

      const success = await faceRecognition.startRecognition(
        camera.getVideoElement(),
        (face) => setFaceDetected(true),
        (face, similarity) => {
          console.log('Admin recognized with similarity:', similarity);
          setFaceDetected(false);
          setAppState(APP_STATES.ASK_PERMISSION);
          tts.speak(APP_CONFIG.ASK_PERMISSION_MSG);
          setMessage(APP_CONFIG.ASK_PERMISSION_MSG);
        },
        () => setFaceDetected(false),
        (face, similarity) => {
          console.log('Unknown face detected with similarity:', similarity);
          tts.speak(APP_CONFIG.DENY_MSG);
          setMessage(APP_CONFIG.DENY_MSG);
        }
      );

      if (!success) {
        throw new Error('Failed to start face recognition');
      }

    } catch (error) {
      console.error('Face recognition start error:', error);
      setMessage('Failed to start face recognition. Please try again.');
      setAppState(APP_STATES.ERROR);
    }
  };

  // Handle voice commands
  const handleVoiceCommand = (command) => {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('youtube') || lowerCommand.includes('launch')) {
      launchYouTube();
    } else if (lowerCommand.includes('reset') || lowerCommand.includes('restart')) {
      resetApp();
    } else if (lowerCommand.includes('help')) {
      tts.speak('Available commands: launch YouTube, reset, help');
    }
  };

  // Launch YouTube
  const launchYouTube = () => {
    setAppState(APP_STATES.LAUNCH_EVENT);
    setStatus(STATUS_TYPES.SUCCESS);
    setMessage('Launching YouTube...');
    tts.speak('Launching YouTube now!');
    
    setTimeout(() => {
      window.open(APP_CONFIG.YOUTUBE_URL, '_blank');
      setAppState(APP_STATES.IDLE);
      setStatus(STATUS_TYPES.IDLE);
      setMessage('YouTube launched successfully!');
    }, 2000);
  };

  // Reset application
  const resetApp = () => {
    faceRecognition.stopRecognition();
    camera.stopCamera();
    setAppState(APP_STATES.INIT);
    setStatus(STATUS_TYPES.INIT);
    setFaceDetected(false);
    setTrainingProgress(0);
    setTrainedFacesCount(0);
    setIsTraining(false);
    
    setTimeout(() => {
      initializeApp();
    }, 1000);
  };

  // Handle camera retry
  const handleCameraRetry = async () => {
    setAppState(APP_STATES.FACE_SCAN);
    const success = await camera.retryCamera();
    if (!success) {
      setAppState(APP_STATES.ERROR);
      setStatus(STATUS_TYPES.ERROR);
      setMessage('Failed to restart camera. Please check your device.');
    }
  };

  // Initialize on mount
  useEffect(() => {
    initializeApp();
    
    return () => {
      faceRecognition.stopRecognition();
      camera.stopCamera();
    };
  }, []);

  // Handle speech recognition
  useEffect(() => {
    if (appState === APP_STATES.ASK_PERMISSION) {
      speechRecognition.start();
    } else {
      speechRecognition.stop();
    }
  }, [appState]);

  // Listen for voice commands
  useEffect(() => {
    if (speechRecognition.transcript) {
      handleVoiceCommand(speechRecognition.transcript);
    }
  }, [speechRecognition.transcript]);

  // Render based on app state
  if (appState === APP_STATES.INIT || isTraining) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="mb-8">
            <GlowText text="JARVIS" className="text-6xl font-bold text-blue-400" />
            <p className="text-xl text-gray-300 mt-4">Training in Progress...</p>
          </div>
          
          {isTraining && (
            <div className="mb-8">
              <div className="w-64 h-4 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-300 ease-out"
                  style={{ width: `${trainingProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-400 mt-2">
                {Math.round(trainingProgress)}% Complete
              </p>
            </div>
          )}
          
          <StatusPill status={status} />
          <p className="text-lg text-gray-300 mt-4 max-w-md">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 p-4">
        <div className="flex items-center justify-between">
          <GlowText text="JARVIS" className="text-3xl font-bold text-blue-400" />
          <div className="flex items-center space-x-4">
            <StatusPill status={status} />
            <MicIndicator isListening={speechRecognition.isListening} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Camera Panel */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-blue-400">Face Recognition</h2>
            <CameraPanel
              videoRef={videoRef}
              canvasRef={canvasRef}
              camera={camera}
              faceDetected={faceDetected}
              onRetry={handleCameraRetry}
            />
          </div>

          {/* Status Panel */}
          <div className="space-y-6">
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-xl font-semibold text-blue-400 mb-4">System Status</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-300">State:</span>
                  <span className="text-white">{appState}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Trained Faces:</span>
                  <span className="text-green-400">{trainedFacesCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Camera:</span>
                  <span className={camera.isActive ? 'text-green-400' : 'text-red-400'}>
                    {camera.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Face Recognition:</span>
                  <span className={faceRecognition.isReady() ? 'text-green-400' : 'text-red-400'}>
                    {faceRecognition.isReady() ? 'Ready' : 'Not Ready'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-xl font-semibold text-blue-400 mb-4">Current Message</h3>
              <p className="text-gray-300">{message}</p>
            </div>

            {/* Action Buttons */}
            {appState === APP_STATES.ASK_PERMISSION && (
              <div className="bg-gray-800 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-blue-400 mb-4">Voice Commands</h3>
                <p className="text-gray-300 mb-4">Say "launch YouTube" or "launch" to proceed</p>
                <div className="flex space-x-4">
                  <button
                    onClick={launchYouTube}
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Launch YouTube
                  </button>
                  <button
                    onClick={resetApp}
                    className="bg-gray-600 hover:bg-gray-700 px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}

            {appState === APP_STATES.ERROR && (
              <div className="bg-gray-800 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-red-400 mb-4">Error</h3>
                <p className="text-gray-300 mb-4">{message}</p>
                <button
                  onClick={resetApp}
                  className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default JarvisShell;
