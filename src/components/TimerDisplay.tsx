import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Box,
  IconButton,
  Stack,
  Chip,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  Stop,
  Refresh,
  Add,
} from '@mui/icons-material';
import type { PostureType } from '../types';

interface TimerDisplayProps {
  timeRemaining: number;
  formattedTime: string;
  progress: number;
  isRunning: boolean;
  isPaused: boolean;
  currentPosture: PostureType;
  intervalMinutes: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReset: () => void;
  onAddTime: (minutes: number) => void;
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({
  // timeRemaining,
  formattedTime,
  progress,
  isRunning,
  isPaused,
  currentPosture,
  intervalMinutes,
  onStart,
  onPause,
  onResume,
  onStop,
  onReset,
  onAddTime,
}) => {
  const getPostureColor = (posture: PostureType): 'primary' | 'secondary' => {
    return posture === 'sitting' ? 'primary' : 'secondary';
  };

  const getPostureLabel = (posture: PostureType): string => {
    return posture === 'sitting' ? 'Sitting' : 'Standing';
  };

  const getNextPostureLabel = (posture: PostureType): string => {
    return posture === 'sitting' ? 'Standing' : 'Sitting';
  };

  const handlePlayPause = () => {
    if (isRunning) {
      onPause();
    } else if (isPaused) {
      onResume();
    } else {
      onStart();
    }
  };

  return (
    <Card 
      elevation={2}
      sx={{ 
        minWidth: 400, 
        mx: 'auto', 
        mt: 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardContent sx={{ textAlign: 'center', p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Current Posture Status */}
        <Box mb={2}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Currently
          </Typography>
          <Chip
            label={getPostureLabel(currentPosture)}
            color={getPostureColor(currentPosture)}
            size="medium"
            sx={{ 
              fontSize: '1.1rem',
              fontWeight: 'bold',
              px: 2,
              py: 1,
            }}
          />
        </Box>

        {/* Timer Display */}
        <Box mb={3}>
          <Typography 
            variant="h2" 
            component="div" 
            sx={{ 
              fontWeight: 'bold',
              fontFamily: 'monospace',
              color: isRunning ? 'primary.main' : 'text.secondary',
              transition: 'color 0.3s ease',
            }}
          >
            {formattedTime}
          </Typography>
          
          {/* Progress Bar */}
          <Box mt={2}>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              sx={{ 
                height: 8, 
                borderRadius: 4,
                backgroundColor: 'action.hover',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  backgroundColor: currentPosture === 'sitting' 
                    ? 'primary.main'
                    : 'secondary.main',
                },
              }}
            />
            <Typography variant="body2" color="text.primary" sx={{ opacity: 0.8 }} mt={1}>
              {Math.round(progress)}% complete
            </Typography>
          </Box>
        </Box>

        {/* Next Action */}
        {isRunning && (
          <Box mb={2}>
            <Typography variant="body2" color="text.secondary">
              Next: Switch to{' '}
              <Typography component="span" fontWeight="bold" color="primary">
                {getNextPostureLabel(currentPosture)}
              </Typography>
            </Typography>
          </Box>
        )}

        {/* Timer Controls */}
        <Stack direction="row" spacing={1} justifyContent="center" mb={2}>
          <IconButton
            onClick={handlePlayPause}
            color="primary"
            size="large"
            sx={{ 
              backgroundColor: 'primary.light',
              color: 'white',
              '&:hover': {
                backgroundColor: 'primary.main',
              },
            }}
          >
            {isRunning ? <Pause /> : <PlayArrow />}
          </IconButton>
          
          <IconButton
            onClick={onStop}
            color="error"
            size="large"
            disabled={!isRunning && !isPaused}
          >
            <Stop />
          </IconButton>
          
          <IconButton
            onClick={onReset}
            color="default"
            size="large"
          >
            <Refresh />
          </IconButton>
        </Stack>

        {/* Quick Time Additions */}
        <Box>
          <Typography variant="body2" color="text.secondary" mb={1}>
            Add time:
          </Typography>
          <Stack direction="row" spacing={1} justifyContent="center">
            {[5, 10, 15].map((minutes) => (
              <IconButton
                key={minutes}
                size="small"
                onClick={() => onAddTime(minutes)}
                disabled={!isRunning}
                sx={{ 
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                }}
              >
                <Add fontSize="small" />
                <Typography variant="caption" ml={0.5}>
                  {minutes}m
                </Typography>
              </IconButton>
            ))}
          </Stack>
        </Box>

        {/* Timer Info */}
        <Box mt={2}>
          <Typography variant="caption" color="text.secondary">
            Interval: {intervalMinutes} minutes
            {isPaused && (
              <>
                {' • '}
                <Typography component="span" color="warning.main" fontWeight="bold">
                  Paused
                </Typography>
              </>
            )}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TimerDisplay;