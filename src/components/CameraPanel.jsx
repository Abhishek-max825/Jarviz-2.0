import React, { useEffect, useRef } from 'react';
import faceRecognition from '../utils/faceRecognition.js';

const CameraPanel = ({ videoRef, canvasRef, camera, faceDetected, onRetry }) => {
  const overlayIntervalRef = useRef(null);

  // Start face overlay drawing
  useEffect(() => {
    if (camera.isActive && videoRef.current && canvasRef.current) {
      overlayIntervalRef.current = setInterval(() => {
        faceRecognition.drawFaceOverlay(videoRef.current, canvasRef.current);
      }, 100);
    }

    return () => {
      if (overlayIntervalRef.current) {
        clearInterval(overlayIntervalRef.current);
      }
    };
  }, [camera.isActive, videoRef, canvasRef]);

  // Handle canvas resize
  useEffect(() => {
    const handleResize = () => {
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
      }
    };

    if (videoRef.current) {
      videoRef.current.addEventListener('loadedmetadata', handleResize);
      return () => {
        if (videoRef.current) {
          videoRef.current.removeEventListener('loadedmetadata', handleResize);
        }
      };
    }
  }, [videoRef, canvasRef]);

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <div className="relative">
        {/* Video Element */}
        <video
          ref={videoRef}
          className="w-full h-auto rounded-lg"
          autoPlay
          muted
          playsInline
        />
        
        {/* Canvas Overlay */}
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
          style={{ width: '100%', height: '100%' }}
        />
        
        {/* Face Detection Indicator */}
        {faceDetected && (
          <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold animate-pulse">
            Face Detected
          </div>
        )}
      </div>

      {/* Status and Controls */}
      <div className="mt-4 space-y-3">
        {/* Camera Status */}
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Camera Status:</span>
          <span className={camera.isActive ? 'text-green-400' : 'text-red-400'}>
            {camera.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Face Recognition Status */}
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Face Recognition:</span>
          <span className={faceRecognition.isReady() ? 'text-green-400' : 'text-red-400'}>
            {faceRecognition.isReady() ? 'Ready' : 'Not Ready'}
          </span>
        </div>

        {/* Error Display */}
        {camera.error && (
          <div className="bg-red-900/50 border border-red-500 rounded-lg p-3">
            <p className="text-red-300 text-sm">{camera.error}</p>
            <button
              onClick={onRetry}
              className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              Retry Camera
            </button>
          </div>
        )}

        {/* Camera Controls */}
        {!camera.isActive && !camera.error && (
          <div className="text-center">
            <p className="text-gray-400 text-sm mb-2">Camera not started</p>
            <p className="text-gray-500 text-xs">Camera will start automatically after training</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraPanel;
