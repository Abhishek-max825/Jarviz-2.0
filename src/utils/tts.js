class TTS {
  constructor() {
    this.synthesis = window.speechSynthesis;
    this.voiceQueue = [];
    this.isSpeaking = false;
    this.preferredVoice = null;
  }

  // Initialize TTS
  async initialize() {
    try {
      await this.waitForVoices();
      this.preferredVoice = this.getPreferredVoice();
      console.log('TTS initialized successfully');
      return true;
    } catch (error) {
      console.error('TTS initialization failed:', error);
      return false;
    }
  }

  // Wait for voices to load
  waitForVoices() {
    return new Promise((resolve, reject) => {
      if (this.synthesis.getVoices().length > 0) {
        resolve();
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error('Voice loading timeout'));
      }, 5000);

      this.synthesis.onvoiceschanged = () => {
        clearTimeout(timeout);
        resolve();
      };
    });
  }

  // Get preferred voice
  getPreferredVoice() {
    const voices = this.synthesis.getVoices();
    // Prefer English voices, especially male ones
    const preferred = voices.find(voice => 
      voice.lang.startsWith('en') && voice.name.includes('Male')
    ) || voices.find(voice => 
      voice.lang.startsWith('en')
    ) || voices[0];
    
    return preferred;
  }

  // Speak text
  speak(text, priority = false) {
    if (!text || !this.synthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = this.preferredVoice;
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 0.8;

    if (priority) {
      // Cancel current speech and speak immediately
      this.cancel();
      this.synthesis.speak(utterance);
    } else {
      // Add to queue
      this.voiceQueue.push(utterance);
      this.processQueue();
    }
  }

  // Process speech queue
  processQueue() {
    if (this.isSpeaking || this.voiceQueue.length === 0) return;

    this.isSpeaking = true;
    const utterance = this.voiceQueue.shift();

    utterance.onend = () => {
      this.isSpeaking = false;
      this.processQueue();
    };

    utterance.onerror = (error) => {
      console.error('TTS error:', error);
      this.isSpeaking = false;
      this.processQueue();
    };

    this.synthesis.speak(utterance);
  }

  // Cancel all speech
  cancel() {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
    this.voiceQueue = [];
    this.isSpeaking = false;
  }

  // Check if currently speaking
  get isCurrentlySpeaking() {
    return this.isSpeaking || this.synthesis.speaking;
  }
}

export default new TTS();
