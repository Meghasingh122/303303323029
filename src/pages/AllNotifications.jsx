import { useState } from 'react';
import { Alert, Box, Grid, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { getCountsByType, formatNotificationTimestamp, sortNotifications } from '../utils/prioritySort';
import FilterPanel from '../components/FilterPanel';
import NotificationList from '../components/NotificationList';
import NotificationPagination from '../components/Pagination';
import Loader from '../components/Loader';
import logger from '../middleware/logger';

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

const AllNotifications = ({ notifications, notify }) => {
  const [tab, setTab] = useState('raw');

  const handleTabChange = (_, nextTab) => {
    logger.info('page', 'all_notifications_tab_change', { tab: nextTab });
    setTab(nextTab);
  };

  const counts = getCountsByType(notifications.rawNotifications);
  const sortedPreview = sortNotifications(notifications.rawNotifications).slice(0, 10);
  const rawPreview = notifications.apiRecords.slice(0, 25);

  if (notifications.loading && notifications.rawNotifications.length === 0) {
    return <Loader label="Loading all notifications" />;
  }

  return (
    <Stack spacing={3}>
      <Stack spacing={1}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          All Notifications
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Search, filter, and inspect the full notification feed with viewed state persistence.
        </Typography>
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Total" value={counts.total} tone="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Viewed" value={notifications.viewedCount} tone="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Unread" value={notifications.unreadCount} tone="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Updated" value={notifications.lastUpdated ? formatNotificationTimestamp(notifications.lastUpdated) : 'Pending'} tone="secondary" />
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
        rowsPerPage={notifications.rowsPerPage}
        onRowsPerPageChange={notifications.handleRowsPerPageChange}
        onRefresh={notifications.refresh}
      />

      <Paper elevation={0} variant="outlined" sx={{ borderRadius: 4 }}>
        <Tabs value={tab} onChange={handleTabChange} variant="scrollable" allowScrollButtonsMobile sx={{ px: 2, pt: 1 }}>
          <Tab value="raw" label="Raw API Data" />
          <Tab value="sorted" label="Sorted Notifications" />
          <Tab value="top" label="Top 10 Preview" />
        </Tabs>

        <Box sx={{ p: 2 }}>
          {tab === 'raw' ? (
            notifications.loading && rawPreview.length === 0 ? (
              <Loader label="Loading raw API response" />
            ) : rawPreview.length === 0 ? (
              <NotificationList notifications={[]} loading={false} emptyMessage="No raw API data available" onNotificationClick={() => {}} />
            ) : (
              <Paper elevation={0} variant="outlined" sx={{ p: 2, borderRadius: 4, bgcolor: 'background.default', maxHeight: 560, overflow: 'auto' }}>
                <Box component="pre" sx={{ m: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 13, lineHeight: 1.7 }}>
                  {JSON.stringify(rawPreview, null, 2)}
                </Box>
              </Paper>
            )
          ) : null}

          {tab === 'sorted' ? (
            <Stack spacing={2}>
              <NotificationList
                notifications={notifications.paginatedNotifications}
                loading={notifications.loading && notifications.paginatedNotifications.length === 0}
                emptyMessage="No notifications matched your current search or filter"
                onNotificationClick={(notification) => notifications.markAsViewed(notification.id) && notify?.('Notification opened.', 'success')}
              />
              <NotificationPagination
                count={notifications.totalCount}
                page={notifications.page}
                rowsPerPage={notifications.rowsPerPage}
                onPageChange={notifications.handlePageChange}
                onRowsPerPageChange={notifications.handleRowsPerPageChange}
              />
            </Stack>
          ) : null}

          {tab === 'top' ? (
            <Stack spacing={2}>
              <NotificationList
                notifications={sortedPreview}
                loading={notifications.loading && sortedPreview.length === 0}
                emptyMessage="No notifications available for the top 10 preview"
                onNotificationClick={(notification) => notifications.markAsViewed(notification.id) && notify?.('Notification opened.', 'success')}
                compact
              />
            </Stack>
          ) : null}
        </Box>
      </Paper>
    </Stack>
  );
};

export default AllNotifications;