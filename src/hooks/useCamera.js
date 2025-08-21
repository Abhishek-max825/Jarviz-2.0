import { useState, useRef, useCallback, useEffect } from 'react';

export const useCamera = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Check if camera is supported
  useEffect(() => {
    setIsSupported(!!navigator.mediaDevices && !!navigator.mediaDevices.getUserMedia);
  }, []);

  // Start camera
  const startCamera = useCallback(async () => {
    if (!isSupported) {
      setError('Camera not supported on this device');
      return false;
    }

    if (isStarting || isActive) {
      return true;
    }

    setIsStarting(true);
    setError('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setIsActive(true);
      setIsStarting(false);
      return true;

    } catch (error) {
      console.error('Camera start error:', error);
      
      let errorMessage = 'Failed to start camera';
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Camera access denied. Please allow camera permissions.';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'No camera found on this device.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Camera is already in use by another application.';
      } else if (error.name === 'OverconstrainedError') {
        errorMessage = 'Camera constraints not supported.';
      } else if (error.name === 'SecurityError') {
        errorMessage = 'Camera access blocked due to security restrictions.';
      }

      setError(errorMessage);
      setIsStarting(false);
      return false;
    }
  }, [isSupported, isStarting, isActive]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log('Camera track stopped:', track.kind);
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsActive(false);
    setError('');
  }, []);

  // Retry camera
  const retryCamera = useCallback(async () => {
    stopCamera();
    // Wait a bit before retrying
    await new Promise(resolve => setTimeout(resolve, 1000));
    return await startCamera();
  }, [stopCamera, startCamera]);

  // Get video element
  const getVideoElement = useCallback(() => {
    return videoRef.current;
  }, []);

  // Get canvas from video
  const getCanvas = useCallback(() => {
    if (!videoRef.current) return null;

    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0);
      
      return canvas;
    } catch (error) {
      console.error('Error getting canvas:', error);
      return null;
    }
  }, []);

  return {
    videoRef,
    isSupported,
    isActive,
    isStarting,
    error,
    startCamera,
    stopCamera,
    retryCamera,
    getVideoElement,
    getCanvas
  };
};
