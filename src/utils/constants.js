export const APP_NAME = 'Campus Notifications';
export const API_BASE_URL = import.meta.env.VITE_NOTIFICATIONS_API_URL || 'http://4.224.186.213/evaluation-service';
export const API_ENDPOINT = '/notifications';
export const THEME_STORAGE_KEY = 'campus-notifications-theme';
export const VIEWED_STORAGE_KEY = 'campus-notifications-viewed';

export const PAGE_SIZE_OPTIONS = [5, 10, 15, 20];
export const TOP_COUNT_OPTIONS = [10, 15, 20];
export const NOTIFICATION_TYPES = ['All', 'Placement', 'Result', 'Event'];

export const PRIORITY_ORDER = {
  Placement: 0,
  Result: 1,
  Event: 2,
};

export const FALLBACK_NOTIFICATIONS = [
  {
    id: 'fallback-001',
    message: 'Placement drive opened for final year engineering students.',
    type: 'Placement',
    timestamp: '2026-06-08T09:55:00Z',
    viewed: false,
  },
  {
    id: 'fallback-002',
    message: 'University exam results have been published for semester 6.',
    type: 'Result',
    timestamp: '2026-06-08T09:10:00Z',
    viewed: true,
  },
  {
    id: 'fallback-003',
    message: 'Campus cultural event registration closes tonight.',
    type: 'Event',
    timestamp: '2026-06-07T18:00:00Z',
    viewed: false,
  },
  {
    id: 'fallback-004',
    message: 'Placement interview slot updated for CSE students.',
    type: 'Placement',
    timestamp: '2026-06-07T14:10:00Z',
    viewed: false,
  },
  {
    id: 'fallback-005',
    message: 'Diploma results will be available from 5 PM.',
    type: 'Result',
    timestamp: '2026-06-06T11:20:00Z',
    viewed: true,
  },
  {
    id: 'fallback-006',
    message: 'Guest lecture on career readiness starts at 3 PM.',
    type: 'Event',
    timestamp: '2026-06-06T08:45:00Z',
    viewed: false,
  },
  {
    id: 'fallback-007',
    message: 'Placement eligibility list is now published.',
    type: 'Placement',
    timestamp: '2026-06-05T13:30:00Z',
    viewed: true,
  },
  {
    id: 'fallback-008',
    message: 'Revaluation result window opened for BBA students.',
    type: 'Result',
    timestamp: '2026-06-05T12:15:00Z',
    viewed: false,
  },
  {
    id: 'fallback-009',
    message: 'Intercollege fest schedule has been published.',
    type: 'Event',
    timestamp: '2026-06-04T16:00:00Z',
    viewed: false,
  },
  {
    id: 'fallback-010',
    message: 'Mega placement drive shortlist released.',
    type: 'Placement',
    timestamp: '2026-06-03T10:05:00Z',
    viewed: true,
  },
  {
    id: 'fallback-011',
    message: 'Supplementary exam results available in the portal.',
    type: 'Result',
    timestamp: '2026-06-02T14:50:00Z',
    viewed: false,
  },
  {
    id: 'fallback-012',
    message: 'Hackathon team registration is now open.',
    type: 'Event',
    timestamp: '2026-06-02T09:30:00Z',
    viewed: false,
  },
];