import React, { useCallback, useEffect } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Container,
  AppBar,
  Toolbar,
  Typography,
  Box,
  Stack,
  Fab,
} from '@mui/material';
import { AccessibilityNew, GitHub } from '@mui/icons-material';

// Import hooks
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePosture } from './hooks/usePosture';
import { useTimer } from './hooks/useTimer';
import { ThemeContext, useThemeProvider } from './hooks/useTheme';

// Import components
import TimerDisplay from './components/TimerDisplay';
import PostureToggle from './components/PostureToggle';
import Settings from './components/Settings';
import NotificationCenter, { createPostureNotification } from './components/NotificationCenter';
import HistoryChart from './components/HistoryChart';

// Import types
import { 
  DEFAULT_SETTINGS, 
  STORAGE_KEYS
} from './types';
import type { 
  AppSettings, 
  NotificationType,
  PostureType 
} from './types';

function AppContent() {
  const themeProvider = useThemeProvider();
  const { resolvedTheme } = themeProvider;

  // Create Material-UI theme
  const theme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: resolvedTheme,
          primary: {
            main: '#2196F3',
            light: '#64B5F6',
            dark: '#1976D2',
          },
          secondary: {
            main: '#FF6B6B',
            light: '#FFE66D',
            dark: '#FF5252',
          },
          background: {
            default: resolvedTheme === 'dark' ? '#121212' : '#f5f5f5',
            paper: resolvedTheme === 'dark' ? '#1e1e1e' : '#ffffff',
          },
        },
        typography: {
          fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
          h4: {
            fontWeight: 600,
          },
          h6: {
            fontWeight: 500,
          },
        },
        shape: {
          borderRadius: 12,
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                borderRadius: 16,
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 8,
                textTransform: 'none',
                fontWeight: 500,
              },
            },
          },
        },
      }),
    [resolvedTheme],
  );

  // App settings
  const [settings, setSettings] = useLocalStorage<AppSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  );

  // Posture management
  const postureHook = usePosture(settings);
  const { 
    currentPosture, 
    switchPosture, 
    addHistoryEntry, 
    clearHistory, 
    postureHistory,
    getPostureStats 
  } = postureHook;

  // Notification handler
  const handleNotification = useCallback((type: NotificationType, title: string, body: string) => {
    // Use the global notification function stored on the component
    if ((NotificationCenter as any)._showNotification) {
      (NotificationCenter as any)._showNotification(type, title, body);
    }
  }, []);

  // Timer completion handler
  const handleTimerComplete = useCallback((completedPosture: PostureType) => {
    // Add history entry for the completed session
    const sessionDuration = settings.timerConfig.intervalMinutes;
    addHistoryEntry(completedPosture, sessionDuration);

    // Switch to opposite posture
    switchPosture();

    // Show notification
    createPostureNotification(completedPosture, {
      showNotification: handleNotification,
    });
  }, [settings.timerConfig.intervalMinutes, addHistoryEntry, switchPosture, handleNotification]);

  // Timer hook
  const timer = useTimer({
    config: settings.timerConfig,
    onTimerComplete: handleTimerComplete,
    onNotification: handleNotification,
  });

  // Handle posture change
  const handlePostureChange = useCallback((newPosture: PostureType) => {
    // If timer is running, add history entry for current session
    if (timer.isRunning) {
      const currentSessionTime = settings.timerConfig.intervalMinutes - (timer.timeRemaining / 60);
      if (currentSessionTime > 0) {
        addHistoryEntry(currentPosture, currentSessionTime);
      }
      // Reset timer for new posture
      timer.reset();
    }
    
    // Switch to new posture
    postureHook.setPosture(newPosture);
  }, [timer, settings.timerConfig.intervalMinutes, addHistoryEntry, currentPosture, postureHook]);

  // Get posture statistics
  const postureStats = getPostureStats();

  // Request notification permission on app start
  useEffect(() => {
    if (settings.notificationsEnabled && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [settings.notificationsEnabled]);

  return (
    <ThemeContext.Provider value={themeProvider}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
      
      {/* App Bar */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
        <Toolbar>
          <AccessibilityNew sx={{ mr: 2, color: 'primary.main' }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Standy
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Sit-Stand Reminder
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="sm" sx={{ py: 2, minHeight: '100vh', bgcolor: 'background.default' }}>
        <Stack spacing={3}>
          {/* Timer Display */}
          <TimerDisplay
            timeRemaining={timer.timeRemaining}
            formattedTime={timer.formattedTime}
            progress={timer.progress}
            isRunning={timer.isRunning}
            isPaused={timer.isPaused}
            currentPosture={currentPosture}
            intervalMinutes={settings.timerConfig.intervalMinutes}
            onStart={timer.start}
            onPause={timer.pause}
            onResume={timer.resume}
            onStop={timer.stop}
            onReset={timer.reset}
            onAddTime={timer.addTime}
          />

          {/* Posture Toggle */}
          <PostureToggle
            currentPosture={currentPosture}
            onPostureChange={handlePostureChange}
            stats={postureStats}
            isTimerRunning={timer.isRunning}
          />

          {/* Settings */}
          <Settings
            settings={settings}
            onSettingsChange={setSettings}
            onClearHistory={clearHistory}
            hasHistory={postureHistory.length > 0}
          />

          {/* History Chart */}
          {settings.trackHistory && postureHistory.length > 0 && (
            <HistoryChart
              history={postureHistory}
              currentPosture={currentPosture}
            />
          )}
        </Stack>

        {/* Footer */}
        <Box textAlign="center" mt={4} mb={2}>
          <Typography variant="caption" color="text.primary" sx={{ opacity: 0.7 }}>
            Built with React + Material-UI
          </Typography>
        </Box>
      </Container>

      {/* Floating Action Button for GitHub */}
      <Fab
        color="primary"
        aria-label="github"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          display: { xs: 'none', sm: 'flex' },
        }}
        onClick={() => window.open('https://github.com', '_blank')}
      >
        <GitHub />
      </Fab>

        {/* Notification Center */}
        <NotificationCenter
          notificationsEnabled={settings.notificationsEnabled}
          soundEnabled={settings.soundEnabled}
        />
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

function App() {
  return <AppContent />;
}

export default App;
