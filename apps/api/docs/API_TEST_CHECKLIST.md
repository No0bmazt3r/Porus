# API Test Checklist

This checklist is focused on the new backend endpoint families and worker flow.

## Preconditions

1. Infrastructure is running:
   - postgres
   - minio
   - redis
2. Migrations are applied.
3. API is running on port 4000.
4. Use header `x-user-id: ACC001` for authenticated endpoints.
5. For quota/plan-specific tests, optionally set `x-user-plan` to `free`, `pro`, or `enterprise`.

## 1) Media Endpoints

### 1.1 Create presigned upload URL

- Request: `POST /v1/media/presign`
- Body example:
  - filename: sample.jpg
  - mimeType: image/jpeg
  - size: 120000

Expected:
- 200 response
- response contains `assetId`, `presignedUrl`, and `key`
- DB record created in `media_assets` with status `UPLOADING`

### 1.2 Confirm upload

- Upload test file to returned presigned URL.
- Request: `PATCH /v1/media/:assetId/confirm`

Expected:
- 200 response
- media asset status becomes `READY`

### 1.3 List media

- Request: `GET /v1/media`

Expected:
- 200 response
- includes previously uploaded assets

### 1.4 Delete media

- Request: `DELETE /v1/media/:assetId`

Expected:
- 204 response
- object removed from MinIO
- DB status set to `DELETED`

### 1.5 Free plan video restriction

- Set header `x-user-plan: free`
- Request: `POST /v1/media/presign` with `mimeType: video/mp4`

Expected:
- 403 response
- error indicates video uploads require higher plan

## 2) Library Endpoints

### 2.1 Create library item

- Request: `POST /v1/library`
- Body example:
  - assetId: existing READY asset id
  - caption: Test caption
  - hashtags: ["#one", "#two"]
  - platforms: ["instagram"]

Expected:
- 201 response
- item created with status `DRAFT`

### 2.2 List library items

- Request: `GET /v1/library`

Expected:
- 200 response with created item

### 2.3 Filter by platform

- Request: `GET /v1/library?platform=instagram`

Expected:
- 200 response
- only items with matching platform

### 2.4 Update draft item

- Request: `PATCH /v1/library/:id`
- Body example:
  - caption: Updated caption

Expected:
- 200 response
- caption updated

### 2.5 Delete draft item

- Request: `DELETE /v1/library/:id`

Expected:
- 204 response
- item removed

## 3) Planner / Scheduler Endpoints

### 3.1 Schedule a post

- Request: `POST /v1/planner/schedule`
- Body example:
  - libraryItemId: existing DRAFT item id
  - platform: instagram
  - scheduledAt: ISO timestamp at least 10 minutes in the future

Expected:
- 201 response
- scheduled post status is `PENDING`
- `jobId` is present
- linked library item status becomes `SCHEDULED`

### 3.2 Validate schedule window

- Use `scheduledAt` less than 10 minutes in the future.

Expected:
- 422 response

### 3.3 Calendar query

- Request: `GET /v1/planner/calendar?year=2026&month=3`

Expected:
- 200 response
- includes scheduled entries for the month

### 3.4 Reschedule pending post

- Request: `PATCH /v1/planner/:id/reschedule`
- Body:
  - scheduledAt: new valid ISO time

Expected:
- 200 response
- schedule and queue delay updated

### 3.5 Status endpoint

- Request: `GET /v1/planner/:id/status`

Expected:
- 200 response
- includes DB status and `liveQueueStatus`

### 3.6 Cancel pending post

- Request: `DELETE /v1/planner/:id`

Expected:
- 204 response
- scheduled post status becomes `CANCELLED`
- linked library item returns to `DRAFT`

## 4) Worker Flow (BullMQ + Strategy)

### 4.1 End-to-end publish path

- Create READY media asset
- Create DRAFT library item
- Schedule a post for near-future time
- Wait for worker execution

Expected:
- scheduled post transitions `PENDING -> PROCESSING -> DONE`
- library item transitions to `POSTED`

### 4.2 Failure path

- Force strategy failure (e.g., invalid Instagram token)

Expected:
- BullMQ retries up to configured attempts
- on terminal failure:
  - scheduled post status `FAILED`
  - `errorMessage` populated
  - library item status `FAILED`

## 5) Cross-Cutting Checks

### 5.1 Auth middleware

- Call protected routes without `x-user-id`

Expected:
- 401 response

### 5.2 General rate limiter

- Burst repeated requests to same route

Expected:
- eventually 429 response

### 5.3 Error middleware

- Send invalid payloads to Zod-validated endpoints

Expected:
- 400 with validation details
