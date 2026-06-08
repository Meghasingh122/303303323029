import { useEffect } from 'react';
import { Alert, Grid, Paper, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FilterPanel from '../components/FilterPanel';
import NotificationList from '../components/NotificationList';
import Loader from '../components/Loader';
import logger from '../middleware/logger';
import { getCountsByType } from '../utils/prioritySort';

const StatCard = ({ label, value, tone }) => (
  <Paper elevation={0} variant="outlined" sx={(theme) => ({ p: 2, borderRadius: 4, background: alpha(theme.palette[tone]?.main || theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.08 : 0.06) })}>
    <Stack spacing={0.5}>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 800 }}>
        {value}
      </Typography>
    </Stack>
  </Paper>
);

const PriorityInbox = ({ notifications, notify }) => {
  const counts = getCountsByType(notifications.rawNotifications);

  useEffect(() => {
    logger.debug('page', 'priority_inbox_view', { topCount: notifications.topCount, total: notifications.totalCount });
  }, [notifications.topCount, notifications.totalCount]);

  if (notifications.loading && notifications.rawNotifications.length === 0) {
    return <Loader label="Loading priority inbox" />;
  }

  return (
    <Stack spacing={3}>
      <Stack spacing={1}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Priority Inbox
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Placement notifications rank first, then result notices, then event updates. Newer items appear above older ones inside each group.
        </Typography>
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Top Count" value={notifications.topCount} tone="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Placement" value={counts.Placement} tone="error" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Result" value={counts.Result} tone="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Event" value={counts.Event} tone="info" />
        </Grid>
      </Grid>

      {notifications.error ? (
        <Alert severity="warning" variant="outlined">
          {notifications.error}
        </Alert>
      ) : null}

      <FilterPanel
        searchValue={notifications.searchQuery}
        onSearchChange={notifications.handleSearchChange}
        notificationType={notifications.selectedType}
        onNotificationTypeChange={notifications.handleTypeChange}
        topCount={notifications.topCount}
        onTopCountChange={notifications.handleTopCountChange}
        showTopCount
        showRowsPerPage={false}
        onRefresh={notifications.refresh}
      />

      <Paper elevation={0} variant="outlined" sx={{ p: 2, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Top {notifications.topCount} notifications
          </Typography>
          <NotificationList
            notifications={notifications.topNotifications}
            loading={notifications.loading && notifications.topNotifications.length === 0}
            emptyMessage="No priority notifications available"
            onNotificationClick={(notification) => notifications.markAsViewed(notification.id) && notify?.('Priority item opened.', 'success')}
            compact
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default PriorityInbox;