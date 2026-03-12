# INTEGRATIONS_UPDATE.md

> **Purpose:** Technical specification for a batch codebase update of the Integrations page in a React/TypeScript project.
> **Target file(s):** Any file referencing the `App[]` integrations data array.
> **Schema reference:**
> ```ts
> type App = {
>   name: string;
>   logo: ReactElement;
>   connected: boolean;
>   desc: string;
> }
> ```

---

## 1. New Integrations List

The following integrations should be **added** to the codebase. Each entry maps directly to the `App` type.

```json
[
  {
    "name": "Instagram",
    "desc": "Connect your Instagram Business account to schedule posts, publish reels and carousels, and pull engagement analytics like likes, saves, and reach.",
    "connected": false
  },
  {
    "name": "Facebook",
    "desc": "Link your Facebook Page to publish posts, manage comments, and retrieve impressions, reactions, and follower growth data via the Meta Graph API.",
    "connected": false
  },
  {
    "name": "YouTube",
    "desc": "Authenticate with YouTube to upload videos, manage playlists, and access detailed watch-time, subscriber, and audience demographic analytics.",
    "connected": false
  },
  {
    "name": "TikTok",
    "desc": "Integrate with TikTok's Content Posting API to publish videos with captions and retrieve organic metrics including views, shares, and follower count.",
    "connected": false
  },
  {
    "name": "LinkedIn",
    "desc": "Connect a LinkedIn Company Page to publish text and media posts and track impressions, clicks, reactions, and follower engagement.",
    "connected": false
  },
  {
    "name": "X (Twitter)",
    "desc": "Link your X account to compose and publish tweets with media, and retrieve engagement data including likes, retweets, replies, and impressions.",
    "connected": false
  },
  {
    "name": "Pinterest",
    "desc": "Authenticate with Pinterest to create Pins with images and descriptions and pull analytics on impressions, saves, and outbound link clicks.",
    "connected": false
  },
  {
    "name": "Threads",
    "desc": "Connect your Threads account via the Meta API to publish posts and track likes, reposts, quotes, and view counts.",
    "connected": false
  },
  {
    "name": "Reddit",
    "desc": "Link a Reddit account to submit posts to subreddits and read engagement data including upvotes, comment counts, and post score.",
    "connected": false
  },
  {
    "name": "Telegram",
    "desc": "Use the Telegram Bot API to publish messages and media to channels or groups, and retrieve view counts, reactions, and forwards.",
    "connected": false
  },
  {
    "name": "Bluesky",
    "desc": "Connect via the AT Protocol to post text and images to Bluesky and retrieve likes, reposts, replies, and follower counts.",
    "connected": false
  },
  {
    "name": "OpenAI",
    "desc": "Integrate the OpenAI API to power AI-assisted caption generation, content suggestions, and automated post scheduling workflows.",
    "connected": false
  },
  {
    "name": "Google Analytics",
    "desc": "Connect Google Analytics to correlate social media post performance with site traffic, conversions, and user behaviour across campaigns.",
    "connected": false
  },
  {
    "name": "Zapier",
    "desc": "Use Zapier to automate cross-platform workflows — trigger posts, sync data, and connect integrations without custom backend code.",
    "connected": false
  }
]
```

---

## 2. Icon Assets (SVG Code)

All icons are optimised for a `24x24` viewBox. Wrap each raw SVG string in a React component using `dangerouslySetInnerHTML` or convert to JSX as needed.

> **Usage pattern:**
> ```tsx
> const InstagramIcon = () => (
>   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
>     {/* paste inner SVG content here */}
>   </svg>
> );
> ```

---

### 2.1 Instagram

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <defs>
    <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f09433"/>
      <stop offset="25%" stop-color="#e6683c"/>
      <stop offset="50%" stop-color="#dc2743"/>
      <stop offset="75%" stop-color="#cc2366"/>
      <stop offset="100%" stop-color="#bc1888"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="20" height="20" rx="6" ry="6" fill="url(#ig-grad)"/>
  <circle cx="12" cy="12" r="4.5" fill="none" stroke="#fff" stroke-width="1.8"/>
  <circle cx="17.5" cy="6.5" r="1.2" fill="#fff"/>
</svg>
```

---

### 2.2 Facebook

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#1877F2"/>
  <path d="M15.5 8H13.5C13.2 8 13 8.2 13 8.5V10.5H15.5L15.1 13H13V20H10.5V13H9V10.5H10.5V8.5C10.5 6.6 11.9 5 13.8 5H15.5V8Z" fill="#fff"/>
</svg>
```

---

### 2.3 YouTube

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="5" fill="#FF0000"/>
  <path d="M9.5 8.5V15.5L16 12L9.5 8.5Z" fill="#fff"/>
</svg>
```

---

### 2.4 TikTok

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#010101"/>
  <path d="M16.5 5.5C16.5 5.5 16.8 7.8 19 8V10.3C19 10.3 17.1 10.2 16 9.3V14.8C16 17.6 13.9 20 11 20C8.1 20 6 17.6 6 14.8C6 12 8.1 9.6 11 9.6V12C9.6 12 8.7 13.2 8.7 14.8C8.7 16.4 9.7 17.5 11 17.5C12.3 17.5 13.3 16.4 13.3 14.8V4H16V4.1C16.1 4.6 16.3 5.1 16.5 5.5Z" fill="#fff"/>
  <path d="M15.5 4.5C15.5 4.5 15.8 6.8 18 7V9.3C18 9.3 16.1 9.2 15 8.3V13.8C15 16.6 12.9 19 10 19C7.1 19 5 16.6 5 13.8C5 11 7.1 8.6 10 8.6V10.9C8.6 11 7.7 12.2 7.7 13.8C7.7 15.4 8.7 16.5 10 16.5C11.3 16.5 12.3 15.4 12.3 13.8V3H15.3L15.5 4.5Z" fill="#69C9D0"/>
</svg>
```

---

### 2.5 LinkedIn

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="5" fill="#0A66C2"/>
  <path d="M7 9.5H5V18H7V9.5ZM6 8.5C5.4 8.5 5 8 5 7.5C5 7 5.4 6.5 6 6.5C6.6 6.5 7 7 7 7.5C7 8 6.6 8.5 6 8.5ZM19 18H17V13.5C17 12.3 16.3 12 15.8 12C15.3 12 14 12.4 14 13.5V18H12V9.5H14V10.4C14.5 9.7 15.3 9.3 16.2 9.3C17.8 9.3 19 10.4 19 13V18Z" fill="#fff"/>
</svg>
```

---

### 2.6 X (Twitter)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#000000"/>
  <path d="M18 5H15.5L12 9.5L8.8 5H5L9.8 11.5L5 19H7.5L11.5 14L15 19H19L13.8 12L18 5ZM15.5 17.5L7 6.5H8.5L17 17.5H15.5Z" fill="#ffffff"/>
</svg>
```

---

### 2.7 Pinterest

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#E60023"/>
  <path d="M12 3C7 3 4 6.5 4 10C4 12.5 5.3 14.5 7.3 15.3C7.3 15 7.3 14.5 7.4 14.1C7.6 13.3 8.5 9.8 8.5 9.8C8.5 9.8 8.2 9.2 8.2 8.3C8.2 7 8.9 6 9.8 6C10.6 6 11 6.6 11 7.3C11 8.1 10.5 9.3 10.2 10.4C10 11.3 10.6 12.1 11.5 12.1C13.1 12.1 14 10.2 14 7.9C14 6 12.7 4.8 11 4.8C8.9 4.8 7.5 6.3 7.5 8.2C7.5 8.9 7.8 9.7 8.1 10.1C8.2 10.2 8.2 10.3 8.1 10.4L7.8 11.5C7.8 11.7 7.6 11.7 7.5 11.6C6.2 11 5.5 9.4 5.5 8.1C5.5 5.5 7.5 3.1 11.3 3.1C14.4 3.1 16.8 5.3 16.8 8.2C16.8 11.3 14.9 13.7 12.3 13.7C11.3 13.7 10.4 13.2 10.1 12.6L9.5 14.8C9.3 15.6 8.7 16.6 8.3 17.2C9.2 17.5 10.1 17.6 11 17.6C15.4 17.6 19 14 19 9.6C19 6.4 17 3 12 3Z" fill="#fff"/>
</svg>
```

---

### 2.8 Threads

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#000000"/>
  <path d="M15.2 11.1C15.1 11 14.9 11 14.8 11C14.5 10.3 13.9 9.7 13.2 9.4C12.2 9 11 9.1 10.2 9.8C9.3 10.5 9 11.7 9.3 12.8C9.6 13.9 10.5 14.7 11.6 14.9C12.7 15.1 13.8 14.7 14.5 13.9C14.5 14.3 14.4 14.7 14.1 15C13.5 15.6 12.6 15.8 11.7 15.7C10.4 15.5 9.3 14.6 8.9 13.4C8.4 12 8.8 10.4 9.9 9.4C11 8.4 12.6 8.1 14 8.6C15.1 9 15.9 9.9 16.2 11C16 11 15.6 11.1 15.2 11.1ZM12 4C7.6 4 4 7.6 4 12C4 16.4 7.6 20 12 20C16.4 20 20 16.4 20 12C20 7.6 16.4 4 12 4ZM14.3 13.5C13.8 14.2 13 14.6 12.1 14.6C11.4 14.6 10.8 14.3 10.4 13.8C10 13.3 9.9 12.6 10.1 12C10.3 11.4 10.8 11 11.4 10.8C12 10.6 12.7 10.7 13.2 11.1C13.7 11.5 14 12.1 14 12.8C14 13.1 14.2 13.3 14.3 13.5Z" fill="#ffffff"/>
</svg>
```

---

### 2.9 Reddit

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#FF4500"/>
  <path d="M20 12C20 10.9 19.1 10 18 10C17.5 10 17 10.2 16.7 10.5C15.6 9.8 14.1 9.3 12.4 9.2L13.1 6.1L15.5 6.6C15.5 7.3 16.1 7.9 16.8 7.9C17.5 7.9 18.1 7.3 18.1 6.6C18.1 5.9 17.5 5.3 16.8 5.3C16.3 5.3 15.8 5.6 15.6 6.1L12.9 5.5C12.8 5.5 12.6 5.6 12.6 5.7L11.8 9.2C10.1 9.3 8.5 9.8 7.4 10.5C7.1 10.2 6.6 10 6.1 10C5 10 4.1 10.9 4.1 12C4.1 12.8 4.6 13.5 5.3 13.8C5.3 13.9 5.3 14 5.3 14.1C5.3 16.3 7.8 18.1 10.9 18.1C14 18.1 16.5 16.3 16.5 14.1C16.5 14 16.5 13.9 16.5 13.8C17.4 13.5 20 13 20 12ZM9 13C9 12.4 9.4 12 10 12C10.6 12 11 12.4 11 13C11 13.6 10.6 14 10 14C9.4 14 9 13.6 9 13ZM13.5 16C12.9 16.6 11.5 16.8 12 16.8C12.5 16.8 11.1 16.6 10.5 16C10.4 15.9 10.4 15.7 10.5 15.6C10.6 15.5 10.8 15.5 10.9 15.6C11.4 16.1 12.6 16.1 13.1 15.6C13.2 15.5 13.4 15.5 13.5 15.6C13.6 15.7 13.6 15.9 13.5 16ZM14 14C13.4 14 13 13.6 13 13C13 12.4 13.4 12 14 12C14.6 12 15 12.4 15 13C15 13.6 14.6 14 14 14Z" fill="#fff"/>
</svg>
```

---

### 2.10 Telegram

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#26A5E4"/>
  <path d="M5.2 11.8L17.5 6.8C18.1 6.6 18.6 6.9 18.4 7.8L16.3 17.6C16.1 18.3 15.7 18.5 15.2 18.2L12.2 16L10.8 17.4C10.6 17.6 10.4 17.7 10 17.7L10.2 14.6L16 9.4C16.3 9.1 15.9 8.9 15.5 9.2L8.3 13.7L5.3 12.8C4.6 12.6 4.6 12.1 5.2 11.8Z" fill="#fff"/>
</svg>
```

---

### 2.11 Bluesky

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#0085FF"/>
  <path d="M12 6C10.5 7.5 8.5 10 8.5 12C8.5 13 9 13.8 9.5 14.3C9 15 8 16.5 7.5 17.5H9C9.5 16.5 10.5 15.3 12 14.5C13.5 15.3 14.5 16.5 15 17.5H16.5C16 16.5 15 15 14.5 14.3C15 13.8 15.5 13 15.5 12C15.5 10 13.5 7.5 12 6Z" fill="#fff"/>
</svg>
```

---

### 2.12 OpenAI

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#10A37F"/>
  <path d="M18.4 10.3C18.7 9.4 18.6 8.4 18.1 7.6C17.3 6.3 15.7 5.7 14.3 6.1C13.7 5.4 12.9 5 12 5C10.5 5 9.2 6 8.8 7.4C7.9 7.6 7.1 8.2 6.7 9C6 10.4 6.3 12.1 7.3 13.1C7 14 7.1 15 7.6 15.8C8.4 17.1 10 17.7 11.4 17.3C12 18 12.8 18.4 13.7 18.4C15.2 18.4 16.5 17.4 16.9 16C17.8 15.8 18.6 15.2 19 14.4C19.7 13 19.4 11.3 18.4 10.3ZM13.7 17.4C13.1 17.4 12.6 17.2 12.2 16.8L12.3 16.8L14.8 15.3C14.9 15.3 15 15.2 15 15.1V11.7L16.1 12.3V15.2C16 16.4 15 17.4 13.7 17.4ZM7.7 15.2C7.4 14.6 7.3 13.9 7.6 13.3L7.6 13.4L10.1 14.9V15C10.1 15.1 10.2 15.2 10.3 15.2L12.8 13.7V14.9L10.3 16.4C9.2 17 7.9 16.7 7.7 15.2ZM7.1 9.4C7.6 8.8 8.3 8.4 9.1 8.4V8.5L9.1 11.5C9.1 11.6 9.2 11.7 9.2 11.7L11.7 13.2L10.6 13.8L8.1 12.3C7 11.7 6.6 10.3 7.1 9.4ZM17.3 13C17.2 13.7 16.8 14.2 16.2 14.5L16.2 14.4L16.2 11.5C16.2 11.4 16.1 11.3 16.1 11.3L13.6 9.8L14.7 9.2L17.2 10.7C18 11.2 18.1 12.2 17.3 13ZM11 9.1L13.5 7.6C14.6 7 15.9 7.3 16.5 8.3C16.8 8.8 16.9 9.5 16.6 10.1L16.6 10L14.1 8.5C14 8.4 13.9 8.4 13.8 8.5L11.3 10V8.8L11 9.1ZM11.2 10.5L12 10L12.8 10.5V11.5L12 12L11.2 11.5V10.5Z" fill="#fff"/>
</svg>
```

---

### 2.13 Google Analytics

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#F9AB00"/>
  <rect x="5" y="13" width="4" height="6" rx="2" fill="#fff" opacity="0.9"/>
  <rect x="10" y="9" width="4" height="10" rx="2" fill="#fff"/>
  <rect x="15" y="5" width="4" height="14" rx="2" fill="#fff"/>
</svg>
```

---

### 2.14 Zapier

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <rect width="24" height="24" rx="6" fill="#FF4A00"/>
  <path d="M12 4L14.5 9H20L15.5 12.5L17.5 18L12 14.5L6.5 18L8.5 12.5L4 9H9.5L12 4Z" fill="#ffffff"/>
</svg>
```

---

## 3. Removal List

The following integrations from the **current set** should be **removed** from the codebase:

```json
[
  "Medium",
  "Skype",
  "Trello",
  "Zoom"
]
```

> **Retain** the following existing integrations (do **not** remove):
> `Telegram`, `Notion`, `Figma`, `Slack`, `Stripe`, `Gmail`, `Docker`, `GitHub`, `GitLab`, `Discord`, `WhatsApp`

> **Note:** `Telegram` is listed in both the existing set and the new additions list. If a `Telegram` entry already exists in the codebase, **update** its `desc` and `logo` rather than creating a duplicate entry.

---

## 4. Category Mapping

Group all integrations (existing retained + new additions) into the following categories. Use this mapping to render category headers or filter tabs on the Integrations page.

```json
{
  "Social Media": [
    "Instagram",
    "Facebook",
    "YouTube",
    "TikTok",
    "X (Twitter)",
    "Pinterest",
    "Threads",
    "Reddit",
    "Bluesky"
  ],
  "Messaging & Community": [
    "Telegram",
    "WhatsApp",
    "Discord",
    "Slack"
  ],
  "Productivity": [
    "Notion",
    "Figma",
    "Gmail",
    "Google Analytics",
    "Zapier"
  ],
  "AI Tools": [
    "OpenAI"
  ],
  "Developer & DevOps": [
    "GitHub",
    "GitLab",
    "Docker"
  ],
  "Payments & Commerce": [
    "Stripe"
  ]
}
```

---

## 5. Implementation Notes for the Agent

1. **Logo field:** Each integration's `logo` field must be a `ReactElement`. Wrap each SVG from Section 2 in a functional React component and assign the JSX to the `logo` field, e.g.:
   ```tsx
   logo: <InstagramIcon />
   ```

2. **Duplicate guard:** Before inserting any new entry, check that no entry with the same `name` already exists in the data array. If it does, perform an **update** (merge), not an insert.

3. **Removal:** When processing the Removal List, perform a filter on the array, excluding items whose `name` matches any entry in the removal list. This is a hard delete from the data source.

4. **Category rendering:** If the UI renders categories, use the mapping in Section 4 as the source of truth. Add a `category` field to the `App` type if it does not already exist:
   ```ts
   type App = {
     name: string;
     logo: ReactElement;
     connected: boolean;
     desc: string;
     category?: string;
   }
   ```

5. **SVG safety:** All SVG strings in Section 2 are self-contained and safe for direct JSX use. No `dangerouslySetInnerHTML` is required if converting to JSX — simply copy the inner elements as JSX children.

6. **Initial `connected` state:** All new integrations default to `connected: false`. Do not override any existing `connected: true` states for retained integrations during the update.

---

*End of specification.*
