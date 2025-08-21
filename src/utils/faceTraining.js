import * as faceapi from 'face-api.js';

class FaceTraining {
  constructor() {
    this.trainedFaces = [];
    this.isTraining = false;
    this.trainingProgress = 0;
    this.totalImages = 0;
  }

  // Get all training images from public folder
  async getTrainingImages() {
    const imageNames = [
      'img-1.jpg', 'img-2.jpg', 'img-3.jpg', 'img-4.jpg', 
      'img-5.jpg', 'img-6.jpg', 'img-7.jpg'
    ];
    
    return imageNames.map(name => `/${name}`);
  }

  // Train on all available images
  async trainOnImages(onProgress) {
    if (this.isTraining) {
      throw new Error('Training already in progress');
    }

    this.isTraining = true;
    this.trainingProgress = 0;
    this.trainedFaces = [];

    try {
      const imagePaths = await this.getTrainingImages();
      this.totalImages = imagePaths.length;

      console.log(`Starting training on ${this.totalImages} images...`);

      for (let i = 0; i < imagePaths.length; i++) {
        const imagePath = imagePaths[i];
        
        try {
          // Load and process image
          const img = await this.loadImage(imagePath);
          const detection = await faceapi.detectSingleFace(img)
            .withFaceLandmarks()
            .withFaceDescriptor();

          if (detection) {
            // Store face descriptor with metadata
            this.trainedFaces.push({
              descriptor: detection.descriptor,
              imagePath: imagePath,
              imageIndex: i + 1,
              confidence: detection.detection.score
            });

            console.log(`Trained on image ${i + 1}/${this.totalImages}: ${imagePath}`);
          } else {
            console.warn(`No face detected in ${imagePath}`);
          }

          // Update progress
          this.trainingProgress = ((i + 1) / this.totalImages) * 100;
          if (onProgress) {
            onProgress(this.trainingProgress, i + 1, this.totalImages);
          }

        } catch (error) {
          console.error(`Error training on ${imagePath}:`, error);
        }
      }

      console.log(`Training completed! Trained on ${this.trainedFaces.length} faces`);
      return this.trainedFaces;

    } catch (error) {
      console.error('Training failed:', error);
      throw error;
    } finally {
      this.isTraining = false;
    }
  }

  // Load image element
  loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  }

  // Get training status
  getTrainingStatus() {
    return {
      isTraining: this.isTraining,
      progress: this.trainingProgress,
      totalImages: this.totalImages,
      trainedFaces: this.trainedFaces.length
    };
  }

  // Find best match for a given face descriptor
  findBestMatch(faceDescriptor, threshold = 0.6) {
    if (this.trainedFaces.length === 0) {
      return null;
    }

    let bestMatch = null;
    let bestDistance = Infinity;

    for (const trainedFace of this.trainedFaces) {
      const distance = faceapi.euclideanDistance(faceDescriptor, trainedFace.descriptor);
      
      if (distance < bestDistance && distance < threshold) {
        bestDistance = distance;
        bestMatch = {
          ...trainedFace,
          distance: distance,
          similarity: 1 - distance
        };
      }
    }

    return bestMatch;
  }

  // Get all trained faces
  getTrainedFaces() {
    return this.trainedFaces;
  }

  // Clear training data
  clearTraining() {
    this.trainedFaces = [];
    this.trainingProgress = 0;
    this.totalImages = 0;
  }
}

export default new FaceTraining();
