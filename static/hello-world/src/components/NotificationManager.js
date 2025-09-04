import React, { useState, useCallback, useMemo, useRef } from 'react';
import styled from 'styled-components';
import Notification from './Notification';

const NotificationContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 400px;
`;

const NotificationManager = () => {
  const [notifications, setNotifications] = useState([]);
  const timersRef = useRef(new Map());
  const pendingNotificationsRef = useRef(new Map());

  // Debounced notification function to prevent spam
  const debouncedAddNotification = useCallback((notification) => {
    const key = `${notification.type}-${notification.title}-${notification.message}`;
    
    // If a similar notification is pending, don't add another
    if (pendingNotificationsRef.current.has(key)) {
      return;
    }
    
    // Mark this notification as pending
    pendingNotificationsRef.current.set(key, true);
    
    // Clear the pending flag after a short delay
    setTimeout(() => {
      pendingNotificationsRef.current.delete(key);
    }, 1000);
    
    addNotification(notification);
  }, []);

  const addNotification = useCallback((notification) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newNotification = {
      id,
      ...notification,
      onClose: () => removeNotification(id)
    };
    
    setNotifications(prev => {
      const newNotifications = [newNotification, ...prev];
      
      // Keep only the latest 5 notifications to prevent performance issues
      if (newNotifications.length > 5) {
        // Remove the oldest notification
        const oldestNotification = newNotifications[newNotifications.length - 1];
        if (oldestNotification) {
          const timer = timersRef.current.get(oldestNotification.id);
          if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(oldestNotification.id);
          }
        }
        return newNotifications.slice(0, 5);
      }
      
      return newNotifications;
    });
    
    // Auto-remove after duration
    if (notification.duration !== 0) {
      const timer = setTimeout(() => {
        removeNotification(id);
      }, notification.duration || 5000);
      
      // Store timer reference for cleanup
      timersRef.current.set(id, timer);
    }
  }, []);

  const removeNotification = useCallback((id) => {
    // Clear the timer if it exists
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    
    setNotifications(prev => {
      const filtered = prev.filter(n => n.id !== id);
      return filtered;
    });
  }, []);

  // Memoize the notification list to prevent unnecessary re-renders
  const notificationList = useMemo(() => {
    // Limit to maximum 5 notifications to prevent performance issues
    const limitedNotifications = notifications.slice(0, 5);
    
    return limitedNotifications.map((notification) => (
      <Notification
        key={notification.id}
        {...notification}
      />
    ));
  }, [notifications]);

  // Cleanup timers on unmount
  React.useEffect(() => {
    return () => {
      timersRef.current.forEach(timer => clearTimeout(timer));
      timersRef.current.clear();
      pendingNotificationsRef.current.clear();
    };
  }, []);

  // Expose addNotification globally with debouncing
  React.useEffect(() => {
    window.showNotification = debouncedAddNotification;
    return () => {
      delete window.showNotification;
    };
  }, [debouncedAddNotification]);

  return (
    <NotificationContainer>
      {notificationList}
    </NotificationContainer>
  );
};

export default NotificationManager;




