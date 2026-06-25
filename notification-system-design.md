# Notification Management System Design

## 1. Overview
A production-ready Notification Management System designed for scalability, real-time updates, and professional standards.

## 2. REST API Design

### Base URL: `/api/v1`

### Headers
- `Content-Type: application/json`
- `x-user-id`: Mocked authenticated user ID.

### Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/notifications` | List all notifications (supports pagination, filtering, sorting). |
| GET | `/notifications/:id` | Get details of a specific notification. |
| POST | `/notifications` | Create a new notification. |
| PUT | `/notifications/:id/read` | Mark a notification as read. |
| PUT | `/notifications/read-all` | Mark all notifications as read. |
| DELETE | `/notifications/:id` | Delete a notification. |

### Status Codes
- `200 OK`: Success
- `201 Created`: Successfully created
- `400 Bad Request`: Validation errors
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server errors

### Request/Response JSON Examples

**POST /notifications**
```json
{
  "userId": "uuid-123",
  "typeId": "type-uuid",
  "title": "Welcome",
  "message": "Thank you for joining!",
  "priority": "HIGH"
}
```

**Response (Success)**
```json
{
  "status": "success",
  "data": {
    "id": "notif-uuid",
    "title": "Welcome",
    "message": "Thank you for joining!",
    "status": "UNREAD",
    "createdAt": "2023-10-27T10:00:00Z"
  }
}
```

## 3. Database Design & Optimization (Stage 3)

### Choice: PostgreSQL
PostgreSQL is chosen for its ACID compliance, support for complex queries, and robust indexing capabilities.

### Schema & Optimized Indexing
We use Prisma to manage the schema. Key optimizations include:

- **Indexes**: 
  - `idx_notifications_user_id` on `userId`: Speeds up retrieval of notifications for a specific user.
  - `idx_notifications_created_at` on `createdAt`: Optimized for sorting by time.
- **Composite Indexes**:
  - `(userId, status, createdAt)`: Essential for the most common query: "Get unread notifications for this user, sorted by date."
- **Partial Indexes**:
  - Index on `userId` WHERE `status = 'UNREAD'`: Smaller index size, extremely fast for fetching unread counts.
- **Covering Indexes**:
  - Including specific columns in the index to avoid table lookups (Index-Only Scans).

### Optimization Principles
- **Avoid `SELECT *`**: We explicitly select required fields (Title, Message, Status) to reduce I/O and memory overhead.
- **Index Tradeoffs**: We do not index every column because:
  - Indexes increase storage requirements.
  - Every `INSERT`, `UPDATE`, and `DELETE` becomes slower as indexes must be updated.
  - The Query Planner might ignore indexes if too many exist.

## 4. Performance & Scaling (Stage 4)

### Redis Cache Layer
- **Read-Aside Caching**: Often-requested notifications or unread counts are cached in Redis.
- **TTL**: Cache entries expire after 5 minutes to maintain eventual consistency.
- **Invalidation**: Cache is cleared when a new notification is posted or marked as read.

### Pagination Strategy
- **Cursor-based Pagination**: Instead of `OFFSET`, we use `created_at` or `id` as a cursor. This prevents the "Late Page Fetch" performance degradation in large datasets.
- **Infinite Scroll Support**: The API returns a `nextCursor` for seamless frontend integration.

### Efficiency Improvements
- **Rate Limiting**: `express-rate-limit` prevents API abuse.
- **Response Compression**: Gzip/Brotli compression reduces payload size for faster transmission.

## 5. High-Volume Notifications (Stage 5)

### Problem: Synchronous Processing
When HR sends a notification to 50,000 students, a synchronous `foreach` loop would:
1. Block the event loop, making the API unresponsive.
2. Risk timeout at the Load Balancer level.
3. Fail partially without an easy way to retry.

### Solution: Asynchronous Queue Architecture
We use **BullMQ** (Redis-backed queue) to handle this load.

- **Notification Queue**: Stores individual notification jobs.
- **Worker**: Dedicated process consumes jobs and interacts with the DB/Socket.IO.
- **Email Queue**: Separate queue for external email delivery (if applicable).
- **Retry Logic**: Automatic retries with exponential backoff.
- **Dead Letter Queue (DLQ)**: Failed jobs are moved here for manual inspection.
- **Idempotency**: We generate a unique `deduplicationKey` for each notification to prevent duplicate sends if a worker restarts.

## 6. Priority Inbox Algorithm (Stage 6)

### Top N Selection
The Priority Inbox uses a "Top N" algorithm to show the most relevant notifications (High/Medium priority) without overwhelming the user.

- **Algorithm Choice**: Index-based Ordered Fetching.
- **Logic**: 
  - Instead of fetching all records and sorting in memory (O(N log N)), we use a composite index `(priority, createdAt DESC)`.
  - The database uses an **Index Scan** to retrieve exactly the Top N rows in O(N_limit) time.
- **Efficiency**: No full table scans. Minimal memory footprint on the server.

## 7. Frontend Design & UX (Stage 7)

### Cinematic Dashboard
The UI is built with React and Material UI, following a cinematic dark theme.

- **Visual Style**: Glassmorphism on the Sidebar and StatCards. Accent color: Netflix Red (#E50914).
- **Infinite Scroll**: Implemented in the Notifications list to handle thousands of alerts without performance lag.
- **Real-time Sync**: Socket.io ensures that new notifications appear instantly with a "NEW" badge, without requiring a page refresh.
- **Accessibility**: ARIA labels on all interactive elements and high-contrast text ratios for readability.

---
*This documentation concludes the technical design for the Notification Management System.*
