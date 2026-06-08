import { CircularProgress, Stack, Typography } from '@mui/material';

const Loader = ({ label = 'Loading notifications' }) => (
  <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ py: 8 }}>
    <CircularProgress color="inherit" />
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
  </Stack>
);

export default Loader;