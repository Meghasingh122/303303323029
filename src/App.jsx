import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Box, Container, CssBaseline, ThemeProvider, alpha, createTheme } from '@mui/material';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import AllNotifications from './pages/AllNotifications';
import PriorityInbox from './pages/PriorityInbox';
import useNotifications from './hooks/useNotifications';
import logger from './middleware/logger';
import { APP_NAME, THEME_STORAGE_KEY } from './utils/constants';

const getInitialMode = () => {
  if (typeof window === 'undefined') {
    return 'dark';
  }

  const storedMode = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (storedMode === 'light' || storedMode === 'dark') {
    return storedMode;
  }

  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
};

const AppShell = ({ mode, onToggleMode, notifications, notify, toast, onCloseToast }) => {
  const location = useLocation();

  useEffect(() => {
    logger.info('app', 'page_load', { path: location.pathname });
  }, [location.pathname]);

  return (
    <Box
      sx={(theme) => ({
        minHeight: '100vh',
        backgroundImage:
          mode === 'dark'
            ? `radial-gradient(circle at top left, ${alpha(theme.palette.primary.main, 0.18)}, transparent 28%), radial-gradient(circle at top right, ${alpha(theme.palette.secondary.main, 0.14)}, transparent 26%), linear-gradient(180deg, #07111d 0%, #0b1727 100%)`
            : `radial-gradient(circle at top left, ${alpha(theme.palette.primary.main, 0.12)}, transparent 28%), radial-gradient(circle at top right, ${alpha(theme.palette.secondary.main, 0.12)}, transparent 26%), linear-gradient(180deg, #f8fafc 0%, #eef4ff 100%)`,
      })}
    >
      <Navbar
        mode={mode}
        onToggleMode={onToggleMode}
        totalCount={notifications.rawNotifications.length}
        viewedCount={notifications.viewedCount}
        source={notifications.source}
      />
      <Container maxWidth="xl" sx={{ py: 4, pb: 8 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/notifications" replace />} />
          <Route path="/notifications" element={<AllNotifications notifications={notifications} notify={notify} />} />
          <Route path="/priority" element={<PriorityInbox notifications={notifications} notify={notify} />} />
          <Route path="*" element={<Navigate to="/notifications" replace />} />
        </Routes>
      </Container>
      <Toast open={toast.open} severity={toast.severity} message={toast.message} onClose={onCloseToast} />
    </Box>
  );
};

const App = () => {
  const [mode, setMode] = useState(getInitialMode);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    logger.info('app', 'theme_change', { mode });
  }, [mode]);

  useEffect(() => {
    logger.info('app', 'application_start', { app: APP_NAME });
  }, []);

  const notify = (message, severity = 'success') => {
    logger.info('app', 'toast', { severity, message });
    setToast({ open: true, message, severity });
  };

  const notifications = useNotifications({ notify });

  const theme = createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'dark' ? '#4dd0e1' : '#0f766e',
      },
      secondary: {
        main: mode === 'dark' ? '#ffb74d' : '#d97706',
      },
      background: {
        default: mode === 'dark' ? '#07111d' : '#f5f7fb',
        paper: mode === 'dark' ? '#0f1a2b' : '#ffffff',
      },
    },
    shape: {
      borderRadius: 18,
    },
    typography: {
      fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 800 },
      h4: { fontWeight: 800 },
      h5: { fontWeight: 800 },
      h6: { fontWeight: 700 },
      button: { textTransform: 'none', fontWeight: 700 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: mode === 'dark' ? '#07111d' : '#f5f7fb',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });

  const handleToggleMode = () => {
    const nextMode = mode === 'dark' ? 'light' : 'dark';
    logger.info('app', 'toggle_theme', { nextMode });
    setMode(nextMode);
  };

  const handleCloseToast = () => {
    setToast((currentToast) => ({ ...currentToast, open: false }));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <ErrorBoundary onReset={notifications.refresh}>
          <AppShell
            mode={mode}
            onToggleMode={handleToggleMode}
            notifications={notifications}
            notify={notify}
            toast={toast}
            onCloseToast={handleCloseToast}
          />
        </ErrorBoundary>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
