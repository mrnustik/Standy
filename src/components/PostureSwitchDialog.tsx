import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Avatar,
} from '@mui/material';
import { Chair, Accessibility } from '@mui/icons-material';
import type { PostureType } from '../types';

interface PostureSwitchDialogProps {
  open: boolean;
  currentPosture: PostureType;
  onConfirm: () => void;
  onCancel: () => void;
}

const PostureSwitchDialog: React.FC<PostureSwitchDialogProps> = ({
  open,
  currentPosture,
  onConfirm,
  onCancel,
}) => {
  const nextPosture: PostureType = currentPosture === 'sitting' ? 'standing' : 'sitting';
  
  const getPostureIcon = (posture: PostureType) => {
    return posture === 'sitting' ? <Chair /> : <Accessibility />;
  };
  
  const getPostureLabel = (posture: PostureType) => {
    return posture === 'sitting' ? 'Sitting' : 'Standing';
  };
  
  const getPostureColor = (posture: PostureType) => {
    return posture === 'sitting' ? 'primary.main' : 'secondary.main';
  };

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          textAlign: 'center',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Time's up! 🕐
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Did you switch to {getPostureLabel(nextPosture).toLowerCase()}?
        </Typography>
      </DialogTitle>
      
      <DialogContent sx={{ pt: 2, pb: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" gap={3}>
          {/* Current Posture */}
          <Box textAlign="center">
            <Avatar
              sx={{
                bgcolor: getPostureColor(currentPosture),
                width: 56,
                height: 56,
                mx: 'auto',
                mb: 1,
              }}
            >
              {getPostureIcon(currentPosture)}
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              Was {getPostureLabel(currentPosture).toLowerCase()}
            </Typography>
          </Box>
          
          {/* Arrow */}
          <Typography variant="h4" color="text.secondary" sx={{ opacity: 0.5 }}>
            →
          </Typography>
          
          {/* Next Posture */}
          <Box textAlign="center">
            <Avatar
              sx={{
                bgcolor: getPostureColor(nextPosture),
                width: 56,
                height: 56,
                mx: 'auto',
                mb: 1,
              }}
            >
              {getPostureIcon(nextPosture)}
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              Now {getPostureLabel(nextPosture).toLowerCase()}
            </Typography>
          </Box>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          Confirming will start a new timer for your {getPostureLabel(nextPosture).toLowerCase()} session.
        </Typography>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={onCancel}
          variant="outlined"
          color="inherit"
          fullWidth
        >
          Not yet
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color="primary"
          fullWidth
          sx={{
            bgcolor: getPostureColor(nextPosture),
            '&:hover': {
              bgcolor: getPostureColor(nextPosture),
              opacity: 0.9,
            },
          }}
        >
          Yes, switched to {getPostureLabel(nextPosture).toLowerCase()}!
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PostureSwitchDialog;