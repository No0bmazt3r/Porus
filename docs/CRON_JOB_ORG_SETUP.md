# cron-job.org Setup Guide

Sign up free at [cron-job.org](https://cron-job.org) then create each job below.

---

## Job 1 — Process Due Posts

| Field | Value |
|-------|-------|
| **Title** | `Porus - Process Due Posts` |
| **URL** | `https://porus-api.vercel.app/v1/internal/scheduler/process-due` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `*` |
| **Minutes** | `*` |
| **Crontab expression** | `* * * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `POST` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 2 — Status Sync

| Field | Value |
|-------|-------|
| **Title** | `Porus - Status Sync` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/status-sync` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `*` |
| **Minutes** | `*/5` |
| **Crontab expression** | `*/5 * * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 3 — Quota Check

| Field | Value |
|-------|-------|
| **Title** | `Porus - Quota Check` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/quota-check` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `*` |
| **Minutes** | `0` |
| **Crontab expression** | `0 * * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 4 — Analytics Refresh

| Field | Value |
|-------|-------|
| **Title** | `Porus - Analytics Refresh` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/analytics-refresh` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `*/6` |
| **Minutes** | `0` |
| **Crontab expression** | `0 */6 * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 5 — Reddit Token Refresh

| Field | Value |
|-------|-------|
| **Title** | `Porus - Reddit Token Refresh` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/reddit-token-refresh` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `*` |
| **Minutes** | `*/30` |
| **Crontab expression** | `*/30 * * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 6 — Instagram Token Refresh

| Field | Value |
|-------|-------|
| **Title** | `Porus - Instagram Token Refresh` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/instagram-token-refresh` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `3` |
| **Minutes** | `0` |
| **Crontab expression** | `0 3 * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 7 — Mastodon Token Refresh

| Field | Value |
|-------|-------|
| **Title** | `Porus - Mastodon Token Refresh` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/mastodon-token-refresh` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `3` |
| **Minutes** | `0` |
| **Crontab expression** | `0 3 * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 8 — Bluesky Token Refresh

| Field | Value |
|-------|-------|
| **Title** | `Porus - Bluesky Token Refresh` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/bluesky-token-refresh` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `*` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `4` |
| **Minutes** | `0` |
| **Crontab expression** | `0 4 * * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## Job 9 — Credits Reset

| Field | Value |
|-------|-------|
| **Title** | `Porus - Credits Reset` |
| **URL** | `https://porus-api.vercel.app/v1/internal/cron/credits-reset` |
| **Enable job** | ✅ On |
| **Save responses in job history** | ✅ On |
| **Execution schedule** | Custom |
| **Days of month** | `1` |
| **Days of week** | `*` |
| **Months** | `*` |
| **Hours** | `0` |
| **Minutes** | `0` |
| **Crontab expression** | `0 0 1 * *` |
| **Schedule expires** | Leave unchecked |
| **Execution of the cronjob fails** | ✅ checked |
| **Notify after** | `1` failure |
| **Execution succeeds after it failed before** | ✅ checked |
| **Cronjob will be disabled because of too many failures** | ✅ checked |

**Advanced tab:**

| Field | Value |
|-------|-------|
| **Requires HTTP authentication** | Leave unchecked |
| **Username** | Leave empty |
| **Password** | Leave empty |
| **Headers → Name** | `x-scheduler-token` |
| **Headers → Value** | `ff2f340078222a5d3b1a93dd4e6f81d1` |
| **Time zone** | Leave as Asia/Singapore |
| **Request method** | `GET` |
| **Request body** | Leave empty |
| **Timeout** | `30` seconds |
| **Treat redirects as success** | Leave unchecked |

---

## After creating each job — test it

1. Open the job → click **Execute now**
2. Click **Job history** → should show `200 OK`
3. Response body should look like `{ "data": { ... } }`

**If you see 401** → the header is wrong. Go to Advanced tab → Headers and re-check the name and value.  
**If you see 500** → check Vercel logs at `https://vercel.com/sharvin-kanesans-projects/porus-api/logs`
