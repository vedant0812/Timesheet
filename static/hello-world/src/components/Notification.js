import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { FiCheckCircle, FiXCircle, FiInfo, FiX } from 'react-icons/fi';

const NotificationContainer = styled.div`
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 350px;
`;

const NotificationItem = styled.div`
  background: white;
  border-radius: 6px;
  padding: 12px 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  border-left: 3px solid ${props => {
    switch (props.type) {
      case 'success': return '#36b37e';
      case 'error': return '#ff5630';
      case 'info': return '#0052cc';
      default: return '#6b778c';
    }
  }};
  display: flex;
  align-items: flex-start;
  gap: 10px;
  animation: slideInRight 0.3s ease-out;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  will-change: transform, opacity;
  
  &:hover {
    transform: translateX(-3px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
  
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  &.exiting {
    animation: slideOutRight 0.2s ease-in forwards;
    pointer-events: none;
  }
  
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;

const IconContainer = styled.div`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: ${props => {
    switch (props.type) {
      case 'success': return '#36b37e';
      case 'error': return '#ff5630';
      case 'info': return '#0052cc';
      default: return '#6b778c';
    }
  }};
  color: white;
`;

const Content = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.div`
  font-weight: 600;
  font-size: 13px;
  color: #172b4d;
  margin-bottom: 3px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const Message = styled.div`
  font-size: 13px;
  color: #6b778c;
  line-height: 1.4;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #6b778c;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
  flex-shrink: 0;
  user-select: none;
  
  &:hover {
    background: #f4f5f7;
    color: #172b4d;
  }
  
  &:active {
    transform: scale(0.95);
  }
`;

const ProgressBar = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: ${props => {
    switch (props.type) {
      case 'success': return '#36b37e';
      case 'error': return '#ff5630';
      case 'info': return '#0052cc';
      default: return '#6b778c';
    }
  }};
  border-radius: 0 0 8px 8px;
  animation: progress ${props => props.duration || 5}s linear;
  
  @keyframes progress {
    from { width: 100%; }
    to { width: 0%; }
  }
`;

const Notification = React.memo(({ 
  type = 'info', 
  title, 
  message, 
  duration = 5000, 
  onClose, 
  show = true 
}) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleClose = () => {
    // Immediately call onClose to prevent UI lag
    onClose && onClose();
    
    // Set exiting state for smooth animation
    setIsExiting(true);
  };

  // Handle animation end to clean up
  const handleAnimationEnd = () => {
    if (isExiting) {
      // Animation is complete, no need for additional cleanup
      // The notification is already removed from the DOM
    }
  };

  if (!show) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return <FiCheckCircle size={14} />;
      case 'error': return <FiXCircle size={14} />;
      case 'info': return <FiInfo size={14} />;
      default: return <FiInfo size={14} />;
    }
  };

  return (
    <NotificationItem 
      type={type} 
      className={isExiting ? 'exiting' : ''}
      onAnimationEnd={handleAnimationEnd}
    >
      <IconContainer type={type}>
        {getIcon()}
      </IconContainer>
      
      <Content>
        <Title>
          {title}
        </Title>
        {message && <Message>{message}</Message>}
      </Content>
      
      <CloseButton onClick={handleClose} title="Close">
        <FiX size={16} />
      </CloseButton>
      
      {duration > 0 && (
        <ProgressBar type={type} duration={duration / 1000} />
      )}
    </NotificationItem>
  );
});

Notification.displayName = 'Notification';

export default Notification;

