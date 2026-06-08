import { AppBar, Box, Chip, IconButton, Stack, Tab, Tabs, Toolbar, Tooltip, Typography } from '@mui/material';
import Brightness4RoundedIcon from '@mui/icons-material/Brightness4Rounded';
import Brightness7RoundedIcon from '@mui/icons-material/Brightness7Rounded';
import { Link, useLocation } from 'react-router-dom';
import { alpha } from '@mui/material/styles';

const Navbar = ({ mode, onToggleMode, totalCount, viewedCount, source }) => {
  const location = useLocation();
  const value = location.pathname === '/priority' ? '/priority' : '/notifications';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="transparent"
      sx={(theme) => ({
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        background: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.7 : 0.9),
      })}
    >
      <Toolbar sx={{ gap: 2, flexWrap: 'wrap', py: 1.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexGrow: 1, minWidth: 220 }}>
          <Box
            sx={(theme) => ({
              width: 44,
              height: 44,
              borderRadius: 3,
              display: 'grid',
              placeItems: 'center',
              color: theme.palette.common.white,
              fontWeight: 800,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            })}
          >
            CN
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
              Campus Notifications
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Priority Inbox for placement, result, and event updates
            </Typography>
          </Box>
        </Stack>

        <Tabs value={value} variant="scrollable" allowScrollButtonsMobile textColor="inherit" indicatorColor="secondary" sx={{ minHeight: 48 }}>
          <Tab label="All Notifications" value="/notifications" component={Link} to="/notifications" />
          <Tab label="Priority Inbox" value="/priority" component={Link} to="/priority" />
        </Tabs>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Chip label={`${viewedCount}/${totalCount} viewed`} size="small" variant="outlined" />
          <Chip label={source === 'fallback' ? 'Fallback data' : 'Live API'} size="small" color={source === 'fallback' ? 'warning' : 'success'} variant="outlined" />
          <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <IconButton onClick={onToggleMode} color="inherit">
              {mode === 'dark' ? <Brightness7RoundedIcon /> : <Brightness4RoundedIcon />}
            </IconButton>
          </Tooltip>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;