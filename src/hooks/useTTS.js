import { useState, useEffect } from 'react';
import tts from '../utils/tts.js';

export const useTTS = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const initializeTTS = async () => {
      try {
        const success = await tts.initialize();
        setIsInitialized(success);
      } catch (error) {
        console.error('TTS initialization failed:', error);
        setIsInitialized(false);
      }
    };

    initializeTTS();
  }, []);

  const speak = (text, priority = false) => {
    if (!isInitialized) {
      console.warn('TTS not initialized');
      return;
    }
    tts.speak(text, priority);
  };

  const cancel = () => {
    tts.cancel();
  };

  return {
    isInitialized,
    isSpeaking: tts.isCurrentlySpeaking,
    speak,
    cancel
  };
};
