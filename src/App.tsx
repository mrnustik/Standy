import React, { useCallback, useEffect } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Container,
  AppBar,
  Toolbar,
  Typography,
  Grid as Grid,
} from '@mui/material';
import { AccessibilityNew } from '@mui/icons-material';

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
import PostureSwitchDialog from './components/PostureSwitchDialog';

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

  // Dialog state for posture switch confirmation
  const [showSwitchDialog, setShowSwitchDialog] = React.useState(false);
  const [pendingPostureSwitch, setPendingPostureSwitch] = React.useState<PostureType | null>(null);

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

    // Store the completed posture and show confirmation dialog
    setPendingPostureSwitch(completedPosture);
    setShowSwitchDialog(true);

    // Show notification
    createPostureNotification(completedPosture, {
      showNotification: handleNotification,
    });
  }, [settings.timerConfig.intervalMinutes, addHistoryEntry, handleNotification]);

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

  // Dialog handlers
  const handleSwitchConfirm = useCallback(() => {
    if (pendingPostureSwitch) {
      // Switch to opposite posture
      switchPosture();
      
      // Reset dialog state
      setShowSwitchDialog(false);
      setPendingPostureSwitch(null);
      
      // Restart timer with new posture
      timer.reset();
      timer.start();
    }
  }, [pendingPostureSwitch, switchPosture, timer]);

  const handleSwitchCancel = useCallback(() => {
    // Close dialog without switching posture
    setShowSwitchDialog(false);
    setPendingPostureSwitch(null);
    
    // Keep timer stopped - user can manually start when ready
  }, []);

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
      <Container maxWidth="lg" sx={{ py: 2, minHeight: '100vh', bgcolor: 'background.default' }}>
        <Grid container spacing={3} alignItems="center">
          {/* Timer Display - Full width on all screens */}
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

          {/* Posture Toggle - Half width on medium+ screens */}
            <PostureToggle
              currentPosture={currentPosture}
              onPostureChange={handlePostureChange}
              stats={postureStats}
              isTimerRunning={timer.isRunning}
            />

          {/* Settings - Half width on medium+ screens */}
            <Settings
              settings={settings}
              onSettingsChange={setSettings}
              onClearHistory={clearHistory}
              hasHistory={postureHistory.length > 0}
            />

          {/* History Chart - Full width when present */}
          {settings.trackHistory && postureHistory.length > 0 && (
              <HistoryChart
                history={postureHistory}
                currentPosture={currentPosture}
              />
          )}
        </Grid>

      </Container>


        {/* Notification Center */}
        <NotificationCenter
          notificationsEnabled={settings.notificationsEnabled}
          soundEnabled={settings.soundEnabled}
        />

        {/* Posture Switch Confirmation Dialog */}
        <PostureSwitchDialog
          open={showSwitchDialog}
          currentPosture={pendingPostureSwitch || currentPosture}
          onConfirm={handleSwitchConfirm}
          onCancel={handleSwitchCancel}
        />
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

function App() {
  return <AppContent />;
}

export default App;
