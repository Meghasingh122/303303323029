import { PRIORITY_ORDER } from './constants';

export const normalizeType = (value) => {
  const text = String(value || '').trim();

  if (!text) {
    return 'Event';
  }

  const lower = text.toLowerCase();
  if (lower === 'placement') {
    return 'Placement';
  }

  if (lower === 'result') {
    return 'Result';
  }

  if (lower === 'event') {
    return 'Event';
  }

  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

export const toTimestamp = (value) => {
  const time = new Date(value || Date.now()).getTime();
  return Number.isFinite(time) ? time : 0;
};

export const getPriorityRank = (value) => PRIORITY_ORDER[normalizeType(value)] ?? 99;

export const sortNotifications = (items = []) =>
  [...items].sort((left, right) => {
    const priorityDelta = getPriorityRank(left.type) - getPriorityRank(right.type);

    if (priorityDelta !== 0) {
      return priorityDelta;
    }

    const timeDelta = toTimestamp(right.timestamp) - toTimestamp(left.timestamp);

    if (timeDelta !== 0) {
      return timeDelta;
    }

    return String(left.id).localeCompare(String(right.id));
  });

export const getTopNotifications = (items = [], limit = 10) => sortNotifications(items).slice(0, limit);

export const formatNotificationTimestamp = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));

export const getCountsByType = (items = []) =>
  items.reduce(
    (accumulator, item) => {
      const key = normalizeType(item.type);
      accumulator.total += 1;
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    },
    { total: 0, Placement: 0, Result: 0, Event: 0 }
  );