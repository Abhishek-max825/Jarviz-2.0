import React from 'react';

const GlowText = ({ text, className = '', glowColor = 'jarvis-blue' }) => {
  const getGlowStyle = (color) => {
    switch (color) {
      case 'jarvis-blue':
        return 'drop-shadow-[0_0_10px_#00d4ff] drop-shadow-[0_0_20px_#00d4ff]';
      case 'jarvis-green':
        return 'drop-shadow-[0_0_10px_#00ff88] drop-shadow-[0_0_20px_#00ff88]';
      case 'red':
        return 'drop-shadow-[0_0_10px_#ff4444] drop-shadow-[0_0_20px_#ff4444]';
      case 'yellow':
        return 'drop-shadow-[0_0_10px_#ffaa00] drop-shadow-[0_0_20px_#ffaa00]';
      case 'purple':
        return 'drop-shadow-[0_0_10px_#aa44ff] drop-shadow-[0_0_20px_#aa44ff]';
      default:
        return 'drop-shadow-[0_0_10px_#00d4ff] drop-shadow-[0_0_20px_#00d4ff]';
    }
  };

  return (
    <span className={`${getGlowStyle(glowColor)} ${className}`}>
      {text}
    </span>
  );
};

export default GlowText;
