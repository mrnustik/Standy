import React, { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  LinearProgress,
  Chip,
  Avatar,
  IconButton,
  Collapse,
} from '@mui/material';
import {
  Chair,
  Accessibility,
  ExpandMore,
  ExpandLess,
  TrendingUp,
  CalendarToday,
  Schedule,
} from '@mui/icons-material';
import type { PostureHistoryEntry, PostureType } from '../types';

interface HistoryChartProps {
  history: PostureHistoryEntry[];
  currentPosture: PostureType;
}

type TimeRange = 'today' | 'week' | 'month';

interface ProcessedData {
  totalSitting: number;
  totalStanding: number;
  sittingPercentage: number;
  standingPercentage: number;
  switchCount: number;
  averageSession: number;
  longestSession: { posture: PostureType; duration: number };
  recentEntries: PostureHistoryEntry[];
}

const HistoryChart: React.FC<HistoryChartProps> = ({ history }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('today');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleTimeRangeChange = (
    _event: React.MouseEvent<HTMLElement>,
    newRange: TimeRange | null,
  ) => {
    if (newRange) {
      setTimeRange(newRange);
    }
  };

  const processedData = useMemo((): ProcessedData => {
    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(0);
    }

    const filteredHistory = history.filter(entry => 
      new Date(entry.timestamp) >= startDate
    );

    const totalSitting = filteredHistory
      .filter(entry => entry.posture === 'sitting')
      .reduce((sum, entry) => sum + entry.duration, 0);

    const totalStanding = filteredHistory
      .filter(entry => entry.posture === 'standing')
      .reduce((sum, entry) => sum + entry.duration, 0);

    const totalTime = totalSitting + totalStanding;
    const sittingPercentage = totalTime > 0 ? (totalSitting / totalTime) * 100 : 0;
    const standingPercentage = totalTime > 0 ? (totalStanding / totalTime) * 100 : 0;

    const switchCount = filteredHistory.length;
    const averageSession = switchCount > 0 ? totalTime / switchCount : 0;

    const longestSession = filteredHistory.reduce(
      (longest, entry) => 
        entry.duration > longest.duration ? entry : longest,
      { posture: 'sitting' as PostureType, duration: 0 }
    );

    const recentEntries = filteredHistory
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);

    return {
      totalSitting,
      totalStanding,
      sittingPercentage,
      standingPercentage,
      switchCount,
      averageSession,
      longestSession,
      recentEntries,
    };
  }, [history, timeRange]);

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const formatTime = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const getTimeRangeLabel = (range: TimeRange): string => {
    switch (range) {
      case 'today':
        return 'Today';
      case 'week':
        return 'Last 7 Days';
      case 'month':
        return 'This Month';
      default:
        return '';
    }
  };

  const hasData = processedData.totalSitting > 0 || processedData.totalStanding > 0;

  return (
    <Card elevation={2} sx={{ maxWidth: 400, mx: 'auto', mt: 2 }}>
      <CardContent sx={{ p: 0 }}>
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
            <TrendingUp color="action" />
            <Typography variant="h6">Posture History</Typography>
          </Stack>
          <IconButton size="small">
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>

        <Collapse in={isExpanded}>
          <Box sx={{ p: 2, pt: 1 }}>
            {/* Time Range Selector */}
            <Box mb={3} textAlign="center">
              <ToggleButtonGroup
                value={timeRange}
                exclusive
                onChange={handleTimeRangeChange}
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    px: 2,
                    py: 0.5,
                    fontSize: '0.875rem',
                  },
                }}
              >
                <ToggleButton value="today">Today</ToggleButton>
                <ToggleButton value="week">Week</ToggleButton>
                <ToggleButton value="month">Month</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {!hasData ? (
              <Box textAlign="center" py={4}>
                <CalendarToday sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  No posture data for {getTimeRangeLabel(timeRange).toLowerCase()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Start using the timer to track your posture habits
                </Typography>
              </Box>
            ) : (
              <>
                {/* Overview Stats */}
                <Box mb={3}>
                  <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                    {getTimeRangeLabel(timeRange)} Overview
                  </Typography>
                  
                  <Stack spacing={2}>
                    {/* Sitting Progress */}
                    <Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Chair fontSize="small" color="primary" />
                          <Typography variant="body2">Sitting</Typography>
                        </Stack>
                        <Typography variant="body2" fontWeight="bold" color="primary.main">
                          {formatDuration(processedData.totalSitting)} ({Math.round(processedData.sittingPercentage)}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={processedData.sittingPercentage}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: 'action.hover',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 3,
                            backgroundColor: 'primary.main',
                          },
                        }}
                      />
                    </Box>

                    {/* Standing Progress */}
                    <Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Accessibility fontSize="small" color="secondary" />
                          <Typography variant="body2">Standing</Typography>
                        </Stack>
                        <Typography variant="body2" fontWeight="bold" color="secondary.main">
                          {formatDuration(processedData.totalStanding)} ({Math.round(processedData.standingPercentage)}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={processedData.standingPercentage}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: 'action.hover',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 3,
                            backgroundColor: 'secondary.main',
                          },
                        }}
                      />
                    </Box>
                  </Stack>
                </Box>

                {/* Additional Stats */}
                <Box mb={3}>
                  <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                    Statistics
                  </Typography>
                  
                  <Stack spacing={1}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        Position Changes
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {processedData.switchCount}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        Average Session
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {formatDuration(processedData.averageSession)}
                      </Typography>
                    </Box>
                    
                    {processedData.longestSession.duration > 0 && (
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                          Longest Session
                        </Typography>
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <Typography variant="body2" fontWeight="bold">
                            {formatDuration(processedData.longestSession.duration)}
                          </Typography>
                          <Avatar
                            sx={{
                              width: 16,
                              height: 16,
                              bgcolor: processedData.longestSession.posture === 'sitting' ? 'primary.main' : 'secondary.main',
                            }}
                          >
                            {processedData.longestSession.posture === 'sitting' ? 
                              <Chair sx={{ fontSize: 10 }} /> : 
                              <Accessibility sx={{ fontSize: 10 }} />
                            }
                          </Avatar>
                        </Stack>
                      </Box>
                    )}
                  </Stack>
                </Box>

                {/* Recent Activity */}
                {processedData.recentEntries.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                      Recent Activity
                    </Typography>
                    
                    <Stack spacing={1}>
                      {processedData.recentEntries.map((entry) => (
                        <Box key={entry.id} display="flex" alignItems="center" justifyContent="space-between">
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Chip
                              icon={entry.posture === 'sitting' ? <Chair /> : <Accessibility />}
                              label={entry.posture}
                              size="small"
                              color={entry.posture === 'sitting' ? 'primary' : 'secondary'}
                              variant="outlined"
                            />
                            <Stack>
                              <Typography variant="caption" color="text.primary" sx={{ opacity: 0.7 }}>
                                <Schedule sx={{ fontSize: 12, mr: 0.5 }} />
                                {formatTime(new Date(entry.timestamp))}
                              </Typography>
                            </Stack>
                          </Stack>
                          <Typography variant="caption" fontWeight="bold">
                            {formatDuration(entry.duration)}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                )}
              </>
            )}

            {/* Health Tip */}
            <Box mt={3} p={2} bgcolor="background.paper" borderRadius={1} sx={{ border: 1, borderColor: 'divider' }}>
              <Typography variant="caption" color="text.secondary">
                💡 Health experts recommend a 50/50 split between sitting and standing throughout the day.
              </Typography>
            </Box>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default HistoryChart;