import * as faceapi from 'face-api.js';
import faceTraining from './faceTraining.js';

class FaceRecognition {
  constructor() {
    this.isInitialized = false;
    this.isProcessing = false;
    this.recognitionInterval = null;
    this.modelsLoaded = false;
  }

  // Initialize face recognition models
  async initialize() {
    if (this.isInitialized) {
      return true;
    }

    try {
      console.log('Loading face recognition models...');
      
      // Load all required models
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models')
      ]);

      this.modelsLoaded = true;
      this.isInitialized = true;
      console.log('Face recognition models loaded successfully');
      return true;

    } catch (error) {
      console.error('Failed to load face recognition models:', error);
      this.isInitialized = false;
      return false;
    }
  }

  // Train on available images
  async trainFaces(onProgress) {
    if (!this.modelsLoaded) {
      throw new Error('Models not loaded. Initialize first.');
    }

    try {
      console.log('Starting face training...');
      const trainedFaces = await faceTraining.trainOnImages(onProgress);
      
      if (trainedFaces.length === 0) {
        throw new Error('No faces could be trained from the images');
      }

      console.log(`Successfully trained on ${trainedFaces.length} faces`);
      return trainedFaces;

    } catch (error) {
      console.error('Face training failed:', error);
      throw error;
    }
  }

  // Start real-time face recognition
  async startRecognition(videoElement, onFaceDetected, onAdminRecognized, onNoFace, onUnknownFace) {
    if (!this.isInitialized || !this.modelsLoaded) {
      throw new Error('Face recognition not initialized');
    }

    if (this.isProcessing) {
      console.warn('Face recognition already running');
      return false;
    }

    // Check if we have trained faces
    const trainedFaces = faceTraining.getTrainedFaces();
    if (trainedFaces.length === 0) {
      throw new Error('No trained faces available. Train first.');
    }

    this.isProcessing = true;
    console.log('Starting real-time face recognition...');

    try {
      this.recognitionInterval = setInterval(async () => {
        if (!this.isProcessing) return;

        try {
          // Detect faces in video
          const detections = await faceapi.detectAllFaces(videoElement)
            .withFaceLandmarks()
            .withFaceDescriptors();

          if (detections.length === 0) {
            onNoFace();
            return;
          }

          // Process each detected face
          for (const detection of detections) {
            const { descriptor, detection: faceDetection } = detection;
            
            // Find best match among trained faces
            const bestMatch = faceTraining.findBestMatch(descriptor, 0.6);
            
            if (bestMatch) {
              // Admin recognized
              console.log(`Admin recognized! Similarity: ${(bestMatch.similarity * 100).toFixed(1)}%`);
              onAdminRecognized(detection, bestMatch.similarity);
            } else {
              // Unknown face
              onUnknownFace(detection, 0);
            }
          }

          // Indicate face detected
          onFaceDetected(detections[0]);

        } catch (error) {
          console.error('Face recognition error:', error);
        }

      }, 100); // Check every 100ms for responsiveness

      return true;

    } catch (error) {
      console.error('Failed to start face recognition:', error);
      this.isProcessing = false;
      return false;
    }
  }

  // Stop face recognition
  stopRecognition() {
    if (this.recognitionInterval) {
      clearInterval(this.recognitionInterval);
      this.recognitionInterval = null;
    }
    this.isProcessing = false;
    console.log('Face recognition stopped');
  }

  // Draw face detection overlay on canvas
  async drawFaceOverlay(videoElement, canvasElement) {
    if (!this.isInitialized || !this.modelsLoaded) return;

    try {
      const detections = await faceapi.detectAllFaces(videoElement)
        .withFaceLandmarks();

      // Clear canvas
      const ctx = canvasElement.getContext('2d');
      ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

      // Draw detections
      if (detections.length > 0) {
        const displaySize = { width: videoElement.videoWidth, height: videoElement.videoHeight };
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        faceapi.draw.drawDetections(canvasElement, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvasElement, resizedDetections);
      }

    } catch (error) {
      console.error('Error drawing face overlay:', error);
    }
  }

  // Get training status
  getTrainingStatus() {
    return faceTraining.getTrainingStatus();
  }

  // Get trained faces count
  getTrainedFacesCount() {
    return faceTraining.getTrainedFaces().length;
  }

  // Check if ready for recognition
  isReady() {
    return this.isInitialized && this.modelsLoaded && this.getTrainedFacesCount() > 0;
  }

  // Reset everything
  reset() {
    this.stopRecognition();
    this.isInitialized = false;
    this.modelsLoaded = false;
    faceTraining.clearTraining();
  }
}

export default new FaceRecognition();
