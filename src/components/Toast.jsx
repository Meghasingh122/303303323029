import { Alert, Snackbar } from '@mui/material';

const Toast = ({ open, message, severity = 'info', onClose }) => (
  <Snackbar open={open} autoHideDuration={3500} onClose={onClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
    <Alert onClose={onClose} severity={severity} variant="filled" elevation={6} sx={{ width: '100%' }}>
      {message}
    </Alert>
  </Snackbar>
);

export default Toast;