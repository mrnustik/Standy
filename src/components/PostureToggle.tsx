import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Box,
  Avatar,
  Stack,
  Chip,
} from '@mui/material';
import {
  Chair,
  Accessibility,
  TrendingUp,
  Timer,
} from '@mui/icons-material';
import type { PostureType } from '../types';

interface PostureToggleProps {
  currentPosture: PostureType;
  onPostureChange: (posture: PostureType) => void;
  stats?: {
    totalSitting: number;
    totalStanding: number;
    switchCount: number;
    averageSessionLength: number;
  };
  isTimerRunning?: boolean;
}

const PostureToggle: React.FC<PostureToggleProps> = ({
  currentPosture,
  onPostureChange,
  stats,
  isTimerRunning = false,
}) => {
  const handlePostureChange = (
    _event: React.MouseEvent<HTMLElement>,
    newPosture: PostureType | null,
  ) => {
    if (newPosture && newPosture !== currentPosture) {
      onPostureChange(newPosture);
    }
  };

  const formatTime = (minutes: number): string => {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    return `${hours}h ${remainingMinutes}m`;
  };

  const getPostureIcon = (posture: PostureType) => {
    return posture === 'sitting' ? <Chair /> : <Accessibility />;
  };

  // const getPostureColor = (posture: PostureType) => {
  //   return posture === 'sitting' ? '#2196F3' : '#FF6B6B';
  // };

  return (
    <Card elevation={2} sx={{ maxWidth: 400, mx: 'auto', mt: 2 }}>
      <CardContent sx={{ p: 3 }}>
        {/* Header */}
        <Box textAlign="center" mb={3}>
          <Typography variant="h6" gutterBottom>
            Current Posture
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Toggle your current position
          </Typography>
        </Box>

        {/* Posture Toggle */}
        <Box display="flex" justifyContent="center" mb={3}>
          <ToggleButtonGroup
            value={currentPosture}
            exclusive
            onChange={handlePostureChange}
            aria-label="posture selection"
            size="large"
            sx={{
              '& .MuiToggleButton-root': {
                px: 3,
                py: 2,
                minWidth: 120,
                flexDirection: 'column',
                gap: 1,
                border: '2px solid',
                borderRadius: 2,
                '&.Mui-selected': {
                  backgroundColor: 'rgba(33, 150, 243, 0.1)',
                  borderColor: 'primary.main',
                  color: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'rgba(33, 150, 243, 0.2)',
                  },
                },
              },
            }}
          >
            <ToggleButton value="sitting" aria-label="sitting">
              <Avatar
                sx={{
                  bgcolor: currentPosture === 'sitting' ? 'primary.main' : 'text.disabled',
                  mb: 1,
                }}
              >
                <Chair />
              </Avatar>
              <Typography variant="body2" fontWeight="bold">
                Sitting
              </Typography>
            </ToggleButton>
            
            <ToggleButton value="standing" aria-label="standing">
              <Avatar
                sx={{
                  bgcolor: currentPosture === 'standing' ? 'secondary.main' : 'text.disabled',
                  mb: 1,
                }}
              >
                <Accessibility />
              </Avatar>
              <Typography variant="body2" fontWeight="bold">
                Standing
              </Typography>
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Current Status */}
        <Box textAlign="center" mb={3}>
          <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
            <Chip
              icon={getPostureIcon(currentPosture)}
              label={`Currently ${currentPosture}`}
              color={currentPosture === 'sitting' ? 'primary' : 'secondary'}
              variant="filled"
              sx={{ fontWeight: 'bold' }}
            />
            {isTimerRunning && (
              <Chip
                icon={<Timer />}
                label="Timer Active"
                color="success"
                variant="outlined"
                size="small"
              />
            )}
          </Stack>
        </Box>

        {/* Statistics */}
        {stats && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary" mb={2} textAlign="center">
              Today's Stats
            </Typography>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Chair fontSize="small" color="primary" />
                  <Typography variant="body2">Sitting Time</Typography>
                </Stack>
                <Typography variant="body2" fontWeight="bold" color="primary.main">
                  {formatTime(stats.totalSitting)}
                </Typography>
              </Box>

              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Accessibility fontSize="small" color="secondary" />
                  <Typography variant="body2">Standing Time</Typography>
                </Stack>
                <Typography variant="body2" fontWeight="bold" color="secondary.main">
                  {formatTime(stats.totalStanding)}
                </Typography>
              </Box>

              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <TrendingUp fontSize="small" color="action" />
                  <Typography variant="body2">Position Changes</Typography>
                </Stack>
                <Typography variant="body2" fontWeight="bold">
                  {stats.switchCount}
                </Typography>
              </Box>

              {stats.averageSessionLength > 0 && (
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Timer fontSize="small" color="action" />
                    <Typography variant="body2">Avg. Session</Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight="bold">
                    {formatTime(stats.averageSessionLength)}
                  </Typography>
                </Box>
              )}
            </Stack>
          </Box>
        )}

        {/* Recommendation */}
        <Box mt={3} p={2} bgcolor="background.paper" borderRadius={1} sx={{ border: 1, borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" textAlign="center" display="block">
            💡 Tip: Switch between sitting and standing every 30-60 minutes for better health
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PostureToggle;