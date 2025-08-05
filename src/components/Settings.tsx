import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Slider,
  Switch,
  FormControlLabel,
  Box,
  Button,
  Stack,
  Divider,
  Alert,
  Collapse,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  NotificationsActive,
  VolumeUp,
  History,
  RestoreFromTrash,
  ExpandMore,
  ExpandLess,
  Brightness4,
  Brightness7,
  SettingsBrightness,
} from '@mui/icons-material';
import type { AppSettings, ThemeMode } from '../types';
import { useTheme } from '../hooks/useTheme';

interface SettingsProps {
  settings: AppSettings;
  onSettingsChange: (newSettings: AppSettings) => void;
  onClearHistory?: () => void;
  hasHistory?: boolean;
}

const Settings: React.FC<SettingsProps> = ({
  settings,
  onSettingsChange,
  onClearHistory,
  hasHistory = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const { themeMode, setThemeMode } = useTheme();

  const handleTimerIntervalChange = (_event: Event, newValue: number | number[]) => {
    const intervalMinutes = Array.isArray(newValue) ? newValue[0] : newValue;
    onSettingsChange({
      ...settings,
      timerConfig: {
        ...settings.timerConfig,
        intervalMinutes,
      },
    });
  };

  const handleTimerActiveChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSettingsChange({
      ...settings,
      timerConfig: {
        ...settings.timerConfig,
        isActive: event.target.checked,
      },
    });
  };

  const handleNotificationsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const enabled = event.target.checked;
    
    // Request notification permission if enabling
    if (enabled && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          onSettingsChange({
            ...settings,
            notificationsEnabled: enabled,
          });
        }
      });
    } else {
      onSettingsChange({
        ...settings,
        notificationsEnabled: enabled,
      });
    }
  };

  const handleSoundChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSettingsChange({
      ...settings,
      soundEnabled: event.target.checked,
    });
  };

  const handleHistoryTrackingChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSettingsChange({
      ...settings,
      trackHistory: event.target.checked,
    });
  };

  const handleThemeChange = (_event: React.MouseEvent<HTMLElement>, newTheme: ThemeMode | null) => {
    if (newTheme !== null) {
      setThemeMode(newTheme);
      onSettingsChange({
        ...settings,
        themeMode: newTheme,
      });
    }
  };

  const handleClearHistory = () => {
    if (onClearHistory) {
      onClearHistory();
      setShowClearConfirm(false);
    }
  };

  const formatInterval = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} hour${hours !== 1 ? 's' : ''}`;
    }
    return `${hours}h ${remainingMinutes}m`;
  };

  const getNotificationStatus = (): 'granted' | 'denied' | 'default' => {
    if ('Notification' in window) {
      return Notification.permission;
    }
    return 'denied';
  };

  return (
    <Card elevation={2} sx={{ maxWidth: 400, mx: 'auto', mt: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box 
          sx={{ 
            p: 2, 
            pb: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <SettingsIcon color="action" />
            <Typography variant="h6">Settings</Typography>
          </Stack>
          <IconButton size="small">
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>

        <Collapse in={isExpanded}>
          <Box sx={{ p: 2, pt: 1 }}>
            {/* Timer Settings */}
            <Box mb={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                Timer Configuration
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.timerConfig.isActive}
                    onChange={handleTimerActiveChange}
                    color="primary"
                  />
                }
                label="Enable Timer"
                sx={{ mb: 2 }}
              />

              <Box mb={2}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Reminder Interval: {formatInterval(settings.timerConfig.intervalMinutes)}
                </Typography>
                <Slider
                  value={settings.timerConfig.intervalMinutes}
                  onChange={handleTimerIntervalChange}
                  min={15}
                  max={120}
                  step={5}
                  marks={[
                    { value: 15, label: '15m' },
                    { value: 30, label: '30m' },
                    { value: 60, label: '1h' },
                    { value: 120, label: '2h' },
                  ]}
                  disabled={!settings.timerConfig.isActive}
                  sx={{
                    '& .MuiSlider-mark': {
                      backgroundColor: 'currentColor',
                    },
                    '& .MuiSlider-markLabel': {
                      fontSize: '0.75rem',
                    },
                  }}
                />
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Theme Settings */}
            <Box mb={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                Appearance
              </Typography>
              
              <Stack direction="row" alignItems="center" spacing={2} mb={2}>
                <SettingsBrightness fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                  Theme Mode
                </Typography>
              </Stack>

              <ToggleButtonGroup
                value={themeMode}
                exclusive
                onChange={handleThemeChange}
                aria-label="theme mode"
                size="small"
                fullWidth
                sx={{
                  '& .MuiToggleButton-root': {
                    border: '1px solid',
                    borderColor: 'divider',
                    '&.Mui-selected': {
                      backgroundColor: 'primary.main',
                      color: 'primary.contrastText',
                      '&:hover': {
                        backgroundColor: 'primary.dark',
                      },
                    },
                  },
                }}
              >
                <ToggleButton value="light" aria-label="light mode">
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Brightness7 fontSize="small" />
                    <Typography variant="body2">Light</Typography>
                  </Stack>
                </ToggleButton>
                <ToggleButton value="system" aria-label="system mode">
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <SettingsBrightness fontSize="small" />
                    <Typography variant="body2">System</Typography>
                  </Stack>
                </ToggleButton>
                <ToggleButton value="dark" aria-label="dark mode">
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Brightness4 fontSize="small" />
                    <Typography variant="body2">Dark</Typography>
                  </Stack>
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Notification Settings */}
            <Box mb={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                Notifications
              </Typography>

              {getNotificationStatus() === 'denied' && (
                <Alert severity="warning" sx={{ mb: 2, fontSize: '0.875rem' }}>
                  Browser notifications are blocked. Enable them in your browser settings.
                </Alert>
              )}

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notificationsEnabled}
                    onChange={handleNotificationsChange}
                    color="primary"
                    disabled={getNotificationStatus() === 'denied'}
                  />
                }
                label={
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <NotificationsActive fontSize="small" />
                    <Typography variant="body2">Browser Notifications</Typography>
                  </Stack>
                }
                sx={{ mb: 1 }}
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.soundEnabled}
                    onChange={handleSoundChange}
                    color="primary"
                  />
                }
                label={
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <VolumeUp fontSize="small" />
                    <Typography variant="body2">Sound Alerts</Typography>
                  </Stack>
                }
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* History Settings */}
            <Box mb={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                History & Data
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.trackHistory}
                    onChange={handleHistoryTrackingChange}
                    color="primary"
                  />
                }
                label={
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <History fontSize="small" />
                    <Typography variant="body2">Track Posture History</Typography>
                  </Stack>
                }
                sx={{ mb: 2 }}
              />

              {hasHistory && (
                <Box>
                  <Collapse in={showClearConfirm}>
                    <Alert 
                      severity="warning" 
                      sx={{ mb: 2, fontSize: '0.875rem' }}
                      action={
                        <Stack direction="row" spacing={1}>
                          <Button
                            color="inherit"
                            size="small"
                            onClick={() => setShowClearConfirm(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            color="inherit"
                            size="small"
                            onClick={handleClearHistory}
                            sx={{ fontWeight: 'bold' }}
                          >
                            Confirm
                          </Button>
                        </Stack>
                      }
                    >
                      This will permanently delete all posture history data.
                    </Alert>
                  </Collapse>

                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<RestoreFromTrash />}
                    onClick={() => setShowClearConfirm(true)}
                    disabled={showClearConfirm}
                    fullWidth
                  >
                    Clear History Data
                  </Button>
                </Box>
              )}
            </Box>

            {/* Help Text */}
            <Box mt={3} p={2} bgcolor="background.paper" borderRadius={1} sx={{ border: 1, borderColor: 'divider' }}>
              <Typography variant="caption" color="text.secondary">
                💡 Optimal reminder intervals are typically between 30-60 minutes. 
                Notifications help maintain consistent posture switching habits.
              </Typography>
            </Box>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default Settings;