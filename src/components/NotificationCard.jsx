import { Box, Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import { formatNotificationTimestamp } from '../utils/prioritySort';

const getTypeColor = (type) => {
  const value = String(type || '').toLowerCase();

  if (value === 'placement') {
    return 'error';
  }

  if (value === 'result') {
    return 'warning';
  }

  return 'info';
};

const NotificationCard = ({ notification, onClick, compact = false }) => (
  <Card
    elevation={0}
    variant="outlined"
    sx={(theme) => ({
      borderRadius: 4,
      borderColor: notification.viewed ? alpha(theme.palette.divider, 0.9) : alpha(theme.palette.primary.main, 0.35),
      background: notification.viewed
        ? theme.palette.background.paper
        : alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.08 : 0.05),
      opacity: notification.viewed ? 0.88 : 1,
      transition: 'transform 160ms ease, box-shadow 160ms ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: theme.shadows[6],
      },
    })}
  >
    <CardActionArea onClick={() => onClick(notification)} sx={{ alignItems: 'stretch' }}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
            <Box sx={{ pr: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <NotificationsActiveRoundedIcon fontSize="small" color="action" />
                <Typography variant={compact ? 'subtitle1' : 'h6'} sx={{ fontWeight: 700 }}>
                  {notification.type}
                </Typography>
              </Stack>
              <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                {notification.message}
              </Typography>
            </Box>
            <Stack spacing={1} alignItems="flex-end">
              <Chip label={notification.viewed ? 'Viewed' : 'Unviewed'} size="small" color={notification.viewed ? 'success' : 'warning'} variant="outlined" />
              <Chip label={notification.type} size="small" color={getTypeColor(notification.type)} />
            </Stack>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {formatNotificationTimestamp(notification.timestamp)}
          </Typography>
        </Stack>
      </CardContent>
    </CardActionArea>
  </Card>
);

export default NotificationCard;