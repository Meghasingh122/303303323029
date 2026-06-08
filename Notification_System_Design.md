# Notification System Design

## Goal

Design a responsive campus notification system that ranks important notices first, keeps viewed state persistent, and scales to continuous arrivals.

## Architecture

```mermaid
flowchart LR
  API["Notification API"] --> SERVICE["Axios Service"]
  SERVICE --> HOOK["useNotifications"]
  HOOK --> SORT["Priority Sort"]
  HOOK --> STORE["LocalStorage Viewed State"]
  HOOK --> UI1["All Notifications Page"]
  HOOK --> UI2["Priority Inbox Page"]
  UI1 --> CARDS["Notification Cards"]
  UI2 --> CARDS
  HOOK --> LOG["Logging Middleware"]
```

## Priority Rules

1. Placement
2. Result
3. Event

Within each type, newer timestamps appear first.

## Time Complexity

For $n$ notifications, the dominant operation is sorting, which is $O(n \log n)$.

## Space Complexity

The normalized list, filtered list, and sorted list together require $O(n)$ extra space.

## Continuous Arrival Strategy

For a live stream, avoid re-sorting the entire dataset on every update.

Recommended approach:

1. Normalize each new notification once
2. Insert into a priority bucket or append-only queue
3. Maintain a merged view using incremental insertion or a worker thread
4. Virtualize the notification list when volume grows
5. Cache viewed IDs and the latest page slice locally

## Observability

The logging middleware records API requests, responses, errors, page loads, search changes, filter changes, user actions, and state updates in a structured format.

## Persistence

Viewed state is stored in LocalStorage using notification IDs so a refresh does not reset the read/unread state.