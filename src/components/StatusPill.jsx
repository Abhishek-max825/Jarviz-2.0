import React from 'react';
import { STATUS_TYPES } from '../config/constants.js';

const StatusPill = ({ status, className = '' }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case STATUS_TYPES.INIT:
        return {
          bg: 'bg-blue-600',
          text: 'text-white',
          glow: 'shadow-blue-500'
        };
      case STATUS_TYPES.GREET:
        return {
          bg: 'bg-green-600',
          text: 'text-white',
          glow: 'shadow-green-500'
        };
      case STATUS_TYPES.FACE_SCAN:
        return {
          bg: 'bg-yellow-600',
          text: 'text-white',
          glow: 'shadow-yellow-500'
        };
      case STATUS_TYPES.LISTENING:
        return {
          bg: 'bg-purple-600',
          text: 'text-white',
          glow: 'shadow-purple-500'
        };
      case STATUS_TYPES.SUCCESS:
        return {
          bg: 'bg-green-600',
          text: 'text-white',
          glow: 'shadow-green-500'
        };
      case STATUS_TYPES.ERROR:
        return {
          bg: 'bg-red-600',
          text: 'text-white',
          glow: 'shadow-red-500'
        };
      case STATUS_TYPES.IDLE:
        return {
          bg: 'bg-gray-600',
          text: 'text-white',
          glow: 'shadow-gray-500'
        };
      default:
        return {
          bg: 'bg-gray-600',
          text: 'text-white',
          glow: 'shadow-gray-500'
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <div className={`px-3 py-1 rounded-full text-sm font-semibold ${config.bg} ${config.text} ${className}`}>
      <span className={`drop-shadow-[0_0_8px_${config.glow}]`}>
        {status}
      </span>
    </div>
  );
};

export default StatusPill;
