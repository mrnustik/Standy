import React, { useEffect, useCallback, useRef } from 'react';
import { Snackbar, Alert, AlertTitle, Box, Typography } from '@mui/material';
import type { NotificationType, NotificationData, PostureType } from '../types';

interface NotificationCenterProps {
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  onNotificationReceived?: (notification: NotificationData) => void;
}

interface NotificationState {
  open: boolean;
  notification: NotificationData | null;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notificationsEnabled,
  soundEnabled,
  onNotificationReceived,
}) => {
  const [state, setState] = React.useState<NotificationState>({
    open: false,
    notification: null,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastNotificationRef = useRef<string>('');

  // Initialize audio for sound notifications
  useEffect(() => {
    if (soundEnabled && !audioRef.current) {
      // Create a simple beep sound using Web Audio API
      const createBeepSound = () => {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      };

      audioRef.current = { play: createBeepSound } as HTMLAudioElement;
    }
  }, [soundEnabled]);

  const playNotificationSound = useCallback(() => {
    if (soundEnabled && audioRef.current) {
      try {
        audioRef.current.play();
      } catch (error) {
        console.error('Error playing notification sound:', error);
      }
    }
  }, [soundEnabled]);

  const showBrowserNotification = useCallback((notification: NotificationData) => {
    if (!notificationsEnabled || !('Notification' in window)) return;

    if (Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.body,
        icon: '/vite.svg', // You can replace this with a custom icon
        badge: '/vite.svg',
        tag: 'standy-notification',
        requireInteraction: false,
        silent: !soundEnabled,
      });

      // Auto-close after 5 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 5000);

      // Handle notification click
      browserNotification.onclick = () => {
        window.focus();
        browserNotification.close();
      };
    }
  }, [notificationsEnabled, soundEnabled]);

  const showInAppNotification = useCallback((notification: NotificationData) => {
    setState({
      open: true,
      notification,
    });

    // Auto-hide after 6 seconds
    setTimeout(() => {
      setState(prev => ({ ...prev, open: false }));
    }, 6000);
  }, []);

  const showNotification = useCallback((
    type: NotificationType,
    title: string,
    body: string
  ) => {
    const notification: NotificationData = {
      type,
      title,
      body,
      timestamp: new Date(),
    };

    // Prevent duplicate notifications
    const notificationKey = `${type}-${title}-${body}`;
    if (lastNotificationRef.current === notificationKey) {
      return;
    }
    lastNotificationRef.current = notificationKey;

    // Play sound first
    playNotificationSound();

    // Show browser notification
    showBrowserNotification(notification);

    // Show in-app notification as fallback
    showInAppNotification(notification);

    // Call callback if provided
    if (onNotificationReceived) {
      onNotificationReceived(notification);
    }

    // Clear the duplicate prevention after 2 seconds
    setTimeout(() => {
      if (lastNotificationRef.current === notificationKey) {
        lastNotificationRef.current = '';
      }
    }, 2000);
  }, [playNotificationSound, showBrowserNotification, showInAppNotification, onNotificationReceived]);

  const handleCloseInAppNotification = useCallback(() => {
    setState(prev => ({ ...prev, open: false }));
  }, []);

  const getNotificationSeverity = (type: NotificationType): 'info' | 'success' | 'warning' | 'error' => {
    switch (type) {
      case 'switch-to-standing':
      case 'switch-to-sitting':
        return 'info';
      case 'timer-resumed':
        return 'success';
      case 'timer-paused':
        return 'warning';
      default:
        return 'info';
    }
  };

  const getNotificationIcon = (type: NotificationType): string => {
    switch (type) {
      case 'switch-to-standing':
        return '🧍';
      case 'switch-to-sitting':
        return '🪑';
      case 'timer-paused':
        return '⏸️';
      case 'timer-resumed':
        return '▶️';
      default:
        return '⏰';
    }
  };

  // Store the showNotification function in a ref for external access
  React.useEffect(() => {
    (NotificationCenter as any)._showNotification = showNotification;
  }, [showNotification]);

  // Create notifications for posture switches
  const createPostureNotification = useCallback((currentPosture: PostureType) => {
    const nextPosture = currentPosture === 'sitting' ? 'standing' : 'sitting';
    const type: NotificationType = nextPosture === 'standing' ? 'switch-to-standing' : 'switch-to-sitting';
    
    const messages = {
      'switch-to-standing': {
        title: 'Time to Stand! 🧍',
        body: 'You\'ve been sitting for a while. Time to stand up and stretch!',
      },
      'switch-to-sitting': {
        title: 'Time to Sit! 🪑',
        body: 'You\'ve been standing for a while. Time to take a seat and rest!',
      },
    };

    const message = messages[type];
    showNotification(type, message.title, message.body);
  }, [showNotification]);

  // Export the createPostureNotification function for use by parent components
  (NotificationCenter as any).createPostureNotification = createPostureNotification;
  (NotificationCenter as any).showNotification = showNotification;

  return (
    <>
      {/* In-app notification snackbar */}
      <Snackbar
        open={state.open}
        onClose={handleCloseInAppNotification}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ 
          mt: 2,
          '& .MuiSnackbarContent-root': {
            minWidth: '300px',
          }
        }}
      >
        <Alert
          onClose={handleCloseInAppNotification}
          severity={state.notification ? getNotificationSeverity(state.notification.type) : 'info'}
          sx={{ 
            width: '100%',
            fontSize: '0.9rem',
          }}
        >
          <AlertTitle sx={{ fontSize: '1rem', fontWeight: 'bold' }}>
            {state.notification ? `${getNotificationIcon(state.notification.type)} ${state.notification.title}` : 'Notification'}
          </AlertTitle>
          <Typography variant="body2">
            {state.notification?.body || 'No message'}
          </Typography>
        </Alert>
      </Snackbar>

      {/* Hidden component for testing notifications */}
      {import.meta.env.DEV && (
        <Box sx={{ position: 'fixed', bottom: 16, right: 16, zIndex: 9999 }}>
          {/* Development testing buttons can be added here */}
        </Box>
      )}
    </>
  );
};

// Export the component with additional methods
export default NotificationCenter;

// Helper function to create posture notifications from outside the component
export const createPostureNotification = (
  currentPosture: PostureType,
  notificationCenter: { showNotification: (type: NotificationType, title: string, body: string) => void }
) => {
  const nextPosture = currentPosture === 'sitting' ? 'standing' : 'sitting';
  const type: NotificationType = nextPosture === 'standing' ? 'switch-to-standing' : 'switch-to-sitting';
  
  const messages = {
    'switch-to-standing': {
      title: 'Time to Stand! 🧍',
      body: 'You\'ve been sitting for a while. Time to stand up and stretch!',
    },
    'switch-to-sitting': {
      title: 'Time to Sit! 🪑',
      body: 'You\'ve been standing for a while. Time to take a seat and rest!',
    },
  };

  const message = messages[type];
  notificationCenter.showNotification(type, message.title, message.body);
};