import React from 'react';
import { useTheme } from '../../context/themeContext';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';
import './messageAlert.css';

const MessageAlert = ({ message }) => {
  const { colors } = useTheme();
  
  const getIcon = () => {
    switch(message.type) {
      case 'error':
        return <AlertCircle size={20} color={colors.error} />;
      case 'success':
        return <CheckCircle size={20} color={colors.success} />;
      default:
        return <Info size={20} color={colors.info} />;
    }
  };
  
  const getStyles = () => {
    switch(message.type) {
      case 'error':
        return {
          backgroundColor: colors.errorBg,
          borderColor: colors.error,
          color: colors.error
        };
      case 'success':
        return {
          backgroundColor: colors.successBg,
          borderColor: colors.success,
          color: colors.success
        };
      default:
        return {
          backgroundColor: colors.infoBg,
          borderColor: colors.info,
          color: colors.info
        };
    }
  };
  
  return (
    <div className={`message-alert ${message.type}`} style={getStyles()}>
      <div className="message-icon">
        {getIcon()}
      </div>
      <div className="message-text">{message.text}</div>
    </div>
  );
};

export default MessageAlert;