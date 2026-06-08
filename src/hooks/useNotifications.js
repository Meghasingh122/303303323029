import { useEffect, useRef, useState } from 'react';
import { getNotifications } from '../services/api';
import logger from '../middleware/logger';
import { FALLBACK_NOTIFICATIONS, NOTIFICATION_TYPES, TOP_COUNT_OPTIONS, VIEWED_STORAGE_KEY } from '../utils/constants';
import { getTopNotifications, normalizeType, sortNotifications } from '../utils/prioritySort';

const readViewedIds = () => {
  if (typeof window === 'undefined') {
    return new Set();
  }

  try {
    const stored = JSON.parse(window.localStorage.getItem(VIEWED_STORAGE_KEY) || '[]');
    return new Set(Array.isArray(stored) ? stored.map(String) : []);
  } catch {
    return new Set();
  }
};

const writeViewedIds = (ids) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(VIEWED_STORAGE_KEY, JSON.stringify([...ids]));
};

const pickValue = (record, keys, fallback) => {
  for (const key of keys) {
    const value = record?.[key];

    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }

  return fallback;
};

const extractRecords = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.notifications)) {
    return payload.notifications;
  }

  if (Array.isArray(payload?.items)) {
    return payload.items;
  }

  if (Array.isArray(payload?.results)) {
    return payload.results;
  }

  if (payload && typeof payload === 'object' && (payload.message || payload.notification_type || payload.type || payload.timestamp)) {
    return [payload];
  }

  return [];
};

const normalizeNotification = (record, index, viewedIds) => {
  const type = normalizeType(pickValue(record, ['notification_type', 'type', 'category', 'priority'], 'Event'));
  const message = String(pickValue(record, ['message', 'notification_message', 'title', 'body', 'description'], 'No message available'));
  const timestamp = pickValue(record, ['timestamp', 'created_at', 'createdAt', 'date', 'sent_at', 'notification_time'], new Date().toISOString());
  const id = String(
    pickValue(
      record,
      ['id', 'notification_id', 'notificationId', 'uuid', 'key'],
      `${type.toLowerCase()}-${index}-${String(timestamp)}-${message}`
    )
  );
  const viewed = Boolean(pickValue(record, ['viewed', 'is_viewed', 'isViewed', 'read'], false)) || viewedIds.has(id);

  return {
    id,
    message,
    type,
    timestamp,
    viewed,
    raw: record,
  };
};

const normalizeNotifications = (records, viewedIds) => records.map((record, index) => normalizeNotification(record, index, viewedIds));

const useNotifications = ({ notify } = {}) => {
  const [rawNotifications, setRawNotifications] = useState([]);
  const [apiRecords, setApiRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [source, setSource] = useState('live');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [topCount, setTopCount] = useState(TOP_COUNT_OPTIONS[0]);
  const [reloadKey, setReloadKey] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewedIds, setViewedIds] = useState(() => readViewedIds());
  const [lastUpdated, setLastUpdated] = useState('');
  const viewedIdsRef = useRef(viewedIds);
  const notifyRef = useRef(notify);

  useEffect(() => {
    viewedIdsRef.current = viewedIds;
  }, [viewedIds]);

  useEffect(() => {
    notifyRef.current = notify;
  }, [notify]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim().toLowerCase());
      logger.debug('hook', 'search_debounced', { value: searchQuery.trim().toLowerCase() });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);
      setError('');
      logger.info('hook', 'load_notifications', { type: selectedType, reloadKey });

      try {
        const payload = await getNotifications({
          page: 1,
          limit: 1000,
          notification_type: selectedType === 'All' ? undefined : selectedType,
        });
        const records = extractRecords(payload);
        const normalized = normalizeNotifications(records, viewedIdsRef.current);

        setApiRecords(records);

        if (normalized.length === 0) {
          setRawNotifications([]);
          setSource('live');
          setLastUpdated(new Date().toISOString());
          logger.info('hook', 'load_empty', { type: selectedType });
          return;
        }

        setRawNotifications(normalized);
        setSource('live');
        setLastUpdated(new Date().toISOString());
        logger.info('hook', 'load_success', { count: normalized.length, type: selectedType });
      } catch (requestError) {
        const errorMessage = requestError.message || 'Unable to load notifications';
        const normalized = normalizeNotifications(FALLBACK_NOTIFICATIONS, viewedIdsRef.current);
        setApiRecords(FALLBACK_NOTIFICATIONS);
        setRawNotifications(normalized);
        setSource('fallback');
        setError(errorMessage);
        setLastUpdated(new Date().toISOString());
        logger.error('hook', 'load_failed', { message: errorMessage });
        notifyRef.current?.(`API error: ${errorMessage}. Showing fallback notifications.`, 'error');
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [reloadKey, selectedType]);

  const filteredByType = selectedType === 'All' ? rawNotifications : rawNotifications.filter((item) => item.type === selectedType);
  const filteredBySearch = debouncedSearch
    ? filteredByType.filter(
        (item) =>
          item.message.toLowerCase().includes(debouncedSearch) ||
          item.type.toLowerCase().includes(debouncedSearch) ||
          String(item.timestamp).toLowerCase().includes(debouncedSearch)
      )
    : filteredByType;
  const sortedNotifications = sortNotifications(filteredBySearch);
  const totalCount = sortedNotifications.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const paginatedNotifications = sortedNotifications.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  const topNotifications = getTopNotifications(filteredBySearch, topCount);
  const viewedCount = rawNotifications.filter((item) => item.viewed || viewedIds.has(item.id)).length;
  const unreadCount = rawNotifications.length - viewedCount;

  const markAsViewed = (notificationId) => {
    const nextId = String(notificationId);
    const alreadyViewed = viewedIds.has(nextId);

    if (alreadyViewed) {
      logger.info('hook', 'view_status_unchanged', { id: nextId });
      return false;
    }

    const nextViewedIds = new Set(viewedIds);
    nextViewedIds.add(nextId);
    setViewedIds(nextViewedIds);
    writeViewedIds(nextViewedIds);
    setRawNotifications((currentNotifications) =>
      currentNotifications.map((item) => (item.id === nextId ? { ...item, viewed: true } : item))
    );
    logger.info('hook', 'mark_viewed', { id: nextId });
    notifyRef.current?.('Notification marked as viewed.', 'success');
    return true;
  };

  const handleSearchChange = (value) => {
    logger.info('hook', 'search_change', { value });
    setSearchQuery(value);
    setPage(1);
  };

  const handleTypeChange = (value) => {
    logger.info('hook', 'type_filter_change', { value });
    setSelectedType(value);
    setPage(1);
  };

  const handleRowsPerPageChange = (value) => {
    logger.info('hook', 'page_size_change', { value });
    setRowsPerPage(value);
    setPage(1);
  };

  const handlePageChange = (value) => {
    logger.info('hook', 'page_change', { value });
    setPage(value);
  };

  const handleTopCountChange = (value) => {
    logger.info('hook', 'top_count_change', { value });
    setTopCount(value);
  };

  const refresh = () => {
    logger.info('hook', 'refresh', { type: selectedType });
    notifyRef.current?.('Refreshing notifications.', 'info');
    setReloadKey((currentValue) => currentValue + 1);
  };

  return {
    rawNotifications,
    apiRecords,
    sortedNotifications,
    paginatedNotifications,
    topNotifications,
    loading,
    error,
    source,
    searchQuery,
    selectedType,
    rowsPerPage,
    page: currentPage,
    totalCount,
    totalPages,
    topCount,
    viewedCount,
    unreadCount,
    lastUpdated,
    notificationsAvailable: NOTIFICATION_TYPES,
    handleSearchChange,
    handleTypeChange,
    handleRowsPerPageChange,
    handlePageChange,
    handleTopCountChange,
    markAsViewed,
    refresh,
  };
};

export default useNotifications;