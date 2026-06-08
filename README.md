# Campus Notifications Microservice

## Project Overview

This React + Vite + Material UI application consumes the notification API, sorts notifications by priority, preserves viewed state in LocalStorage, and presents a responsive Priority Inbox for campus hiring evaluation.

## Installation Steps

```bash
npm install
npm run dev
```

Optional environment variables:

```bash
VITE_NOTIFICATIONS_API_URL=http://4.224.186.213/evaluation-service
VITE_NOTIFICATIONS_API_TOKEN=your_token_here
```

## Folder Structure

```text
src/
  components/
    ErrorBoundary.jsx
    FilterPanel.jsx
    Loader.jsx
    Navbar.jsx
    NotificationCard.jsx
    NotificationList.jsx
    Pagination.jsx
    SearchBar.jsx
    Toast.jsx
  hooks/
    useNotifications.js
  middleware/
    logger.js
  pages/
    AllNotifications.jsx
    PriorityInbox.jsx
  services/
    api.js
  utils/
    constants.js
    prioritySort.js
  App.jsx
  main.jsx
```

## Logging Middleware Explanation

All cross-cutting logs go through `src/middleware/logger.js`. Each entry is stored with `timestamp`, `stack`, `level`, `package`, and `message`, and the logger is used by the service layer, hook, page handlers, state changes, refresh actions, search updates, and viewed-state updates.

## API Integration Explanation

The Axios client in `src/services/api.js` adds request and response interceptors, injects an optional bearer token from LocalStorage or environment variables, normalizes errors, and supports `page`, `limit`, and `notification_type` query params for `/notifications`.

## Sorting Logic Explanation

Notifications are normalized and sorted by:

1. Priority: Placement, then Result, then Event
2. Timestamp: newest first within the same priority

Viewed status is persisted by ID in LocalStorage, so it survives refreshes.

## Screenshots Section

Capture these UI states from the running app:

1. Raw API Data tab on All Notifications
2. Sorted Notifications tab on All Notifications
3. Top 10 Preview on All Notifications or Priority Inbox

## Run Commands

```bash
npm run dev
npm run build
npm run preview
```

## GitHub Push Commands

```bash
git status
git add .
git commit -m "Build campus notifications microservice"
git push origin main
```