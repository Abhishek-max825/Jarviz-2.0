import React from 'react';

const MicIndicator = ({ isListening, className = '' }) => {
  if (!isListening) return null;

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className="relative">
        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
      </div>
      <span className="text-sm text-red-400 font-medium">Listening...</span>
    </div>
  );
};

export default MicIndicator;
