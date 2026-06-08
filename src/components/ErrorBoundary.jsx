import { Component } from 'react';
import { Button, Container, Paper, Stack, Typography } from '@mui/material';
import logger from '../middleware/logger';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logger.error('error_boundary', 'render_error', { message: error.message, stack: info.componentStack });
  }

  handleReset = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="sm" sx={{ py: 8 }}>
          <Paper elevation={0} variant="outlined" sx={{ p: 4, borderRadius: 4 }}>
            <Stack spacing={2}>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Something went wrong
              </Typography>
              <Typography variant="body1" color="text.secondary">
                The notification dashboard hit an unexpected error. Reload the data to continue.
              </Typography>
              <Button variant="contained" onClick={this.handleReset}>
                Retry
              </Button>
            </Stack>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;