// client/src/components/Common/AlertDialog.jsx

import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  useTheme,
  IconButton,
  Box, // Box is imported but not used in this specific component's JSX. Can be removed if not needed elsewhere.
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

/**
 * AlertDialog component for displaying simple alerts or confirmations.
 *
 * @param {Object} props - The component props.
 * @param {boolean} props.open - Whether the dialog is open or not.
 * @param {string} props.title - The title of the dialog.
 * @param {string} props.message - The main message content of the dialog.
 * @param {string} props.confirmText - Text for the confirm button.
 * @param {Function} props.onConfirm - Callback function when confirm button is clicked.
 * @param {boolean} [props.showCancelButton=false] - Whether to show a cancel button.
 * @param {string} [props.cancelText='Cancel'] - Text for the cancel button.
 * @param {Function} [props.onCancel] - Callback function when cancel button is clicked.
 * @param {string} [props.severity='info'] - 'success', 'error', 'warning', 'info'. Used for title color.
 */
const AlertDialog = ({
  open,
  title,
  message,
  confirmText,
  onConfirm,
  showCancelButton = false,
  cancelText = 'Cancel',
  onCancel,
  severity = 'info', // Default severity
}) => {
  const theme = useTheme();

  // Determine title color based on severity
  const getTitleColor = (severity) => {
    switch (severity) {
      case 'success':
        return theme.palette.success.main; // Green for success
      case 'error':
        return theme.palette.secondary.main; // Yellow for error (as requested)
      case 'warning':
        return theme.palette.warning.main; // Orange for warning
      case 'info':
      default:
        return theme.palette.text.primary; // Default text color
    }
  };

  return (
    <Dialog
      open={open}
      onClose={showCancelButton ? onCancel : onConfirm} // Close on backdrop click if no cancel button
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: theme.shape.borderRadius,
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        },
      }}
    >
      <DialogTitle
        id="alert-dialog-title"
        sx={{
          m: 0,
          p: 2,
          color: getTitleColor(severity), // Apply dynamic color here
          fontWeight: 'bold',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {title}
        <IconButton
          aria-label="close"
          onClick={showCancelButton ? onCancel : onConfirm}
          sx={{
            color: theme.palette.text.secondary,
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: theme.palette.divider }}>
        <DialogContentText id="alert-dialog-description" sx={{ color: theme.palette.text.secondary }}>
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ backgroundColor: theme.palette.background.paper }}>
        {showCancelButton && (
          <Button onClick={onCancel} sx={{ borderRadius: theme.shape.borderRadius }}>
            {cancelText}
          </Button>
        )}
        <Button onClick={onConfirm} variant="contained" color="primary" sx={{ borderRadius: theme.shape.borderRadius }} autoFocus>
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AlertDialog;
