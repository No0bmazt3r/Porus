# AI Caption Generation Feature — Full Implementation Guide

## Overview

This guide walks you through adding AI-powered caption generation to your post upload modal using the **Gemini 2.0 Flash API (free tier)**. When a user uploads an image or video to MinIO, a "Generate caption" button will appear in the Post Metadata modal. Clicking it sends the media to Gemini and returns 3 caption suggestions the user can pick from.

---

## Prerequisites

- MinIO running in Docker locally
- A backend (Node.js/Express assumed — adapt if different)
- A Gemini API key → get one free at [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)
- `@google/generative-ai` npm package

---

## Step 1 — Install the Gemini SDK

```bash
npm install @google/generative-ai
```

---

## Step 2 — Add Your API Key to Environment Variables

In your `.env` file:

```env
GEMINI_API_KEY=your_api_key_here
```

Never commit this to version control. Add `.env` to your `.gitignore` if it isn't already.

---

## Step 3 — Backend: Caption Generation Endpoint

Create a new route `POST /api/generate-caption`. This endpoint:

1. Receives the MinIO object key from the frontend
2. Fetches the file bytes from MinIO
3. Sends them to Gemini as base64
4. Returns 3 caption suggestions as JSON

### `routes/caption.js`

```js
import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { minioClient } from '../lib/minio.js'; // your existing MinIO client
import { Readable } from 'stream';

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper: stream MinIO object to Buffer
async function getMinioFileBuffer(bucketName, objectKey) {
  return new Promise((resolve, reject) => {
    minioClient.getObject(bucketName, objectKey, (err, stream) => {
      if (err) return reject(err);
      const chunks = [];
      stream.on('data', chunk => chunks.push(chunk));
      stream.on('end', () => resolve(Buffer.concat(chunks)));
      stream.on('error', reject);
    });
  });
}

// Detect MIME type from file extension
function getMimeType(objectKey) {
  const ext = objectKey.split('.').pop().toLowerCase();
  const map = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    mkv: 'video/x-matroska',
  };
  return map[ext] || 'image/jpeg';
}

router.post('/generate-caption', async (req, res) => {
  const { bucketName, objectKey } = req.body;

  if (!bucketName || !objectKey) {
    return res.status(400).json({ error: 'bucketName and objectKey are required' });
  }

  try {
    const mimeType = getMimeType(objectKey);
    const isVideo = mimeType.startsWith('video/');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    let contentParts;

    if (isVideo) {
      // For video: use the Gemini File API (handles files up to 2GB)
      const buffer = await getMinioFileBuffer(bucketName, objectKey);
      const uploadResponse = await genAI.uploadFile(buffer, {
        mimeType,
        displayName: objectKey,
      });

      contentParts = [
        { fileData: { mimeType, fileUri: uploadResponse.file.uri } },
        { text: buildPrompt() },
      ];
    } else {
      // For images: inline base64
      const buffer = await getMinioFileBuffer(bucketName, objectKey);
      contentParts = [
        { inlineData: { data: buffer.toString('base64'), mimeType } },
        { text: buildPrompt() },
      ];
    }

    const result = await model.generateContent(contentParts);
    const text = result.response.text().trim();

    // Strip markdown code fences if Gemini wraps the JSON
    const cleaned = text.replace(/```json|```/g, '').trim();
    const suggestions = JSON.parse(cleaned);

    res.json({ suggestions });
  } catch (err) {
    console.error('Caption generation error:', err);
    res.status(500).json({ error: 'Failed to generate captions' });
  }
});

function buildPrompt() {
  return `
Analyze this image/video and generate 3 different Instagram caption suggestions.
Return ONLY a valid JSON array with no extra text, no markdown, no explanation.

Format:
[
  { "style": "short", "caption": "A punchy caption under 12 words." },
  { "style": "descriptive", "caption": "A more detailed caption 1-3 sentences long." },
  { "style": "hashtags", "caption": "A caption with 5-8 relevant hashtags at the end." }
]
  `.trim();
}

export default router;
```

### Register the route in your main app file

```js
import captionRouter from './routes/caption.js';
app.use('/api', captionRouter);
```

---

## Step 4 — Frontend: Update the Post Metadata Modal

Add a "Generate caption" button and a suggestion picker beneath the Caption textarea.

### What to add to your modal component

Below is the logic to add. Adapt to your framework (React example shown):

```jsx
import { useState } from 'react';

export function PostMetadataModal({ file, bucketName, objectKey, onClose, onUpload }) {
  const [title, setTitle] = useState(file?.name || '');
  const [caption, setCaption] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loadingCaption, setLoadingCaption] = useState(false);
  const [error, setError] = useState(null);

  async function handleGenerateCaption() {
    setLoadingCaption(true);
    setError(null);
    setSuggestions([]);

    try {
      const res = await fetch('/api/generate-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bucketName, objectKey }),
      });

      if (!res.ok) throw new Error('Generation failed');

      const data = await res.json();
      setSuggestions(data.suggestions);
    } catch (err) {
      setError('Could not generate captions. Please try again.');
    } finally {
      setLoadingCaption(false);
    }
  }

  function handlePickSuggestion(suggestion) {
    setCaption(suggestion.caption);
    setSuggestions([]); // hide suggestions after picking
  }

  return (
    <div className="modal">
      <h2>Post Metadata</h2>

      {/* Title */}
      <label>Title</label>
      <input value={title} onChange={e => setTitle(e.target.value)} />

      {/* Providers */}
      <label>Providers</label>
      <label><input type="checkbox" defaultChecked /> Instagram</label>

      {/* Caption */}
      <label>Caption</label>
      <textarea
        placeholder="Write your caption here or generate one below..."
        value={caption}
        onChange={e => setCaption(e.target.value)}
        rows={4}
      />

      {/* Generate Button */}
      <button
        onClick={handleGenerateCaption}
        disabled={loadingCaption}
        className="btn-generate"
      >
        {loadingCaption ? 'Generating...' : 'Generate caption with AI'}
      </button>

      {/* Error */}
      {error && <p className="error">{error}</p>}

      {/* Suggestion Pills */}
      {suggestions.length > 0 && (
        <div className="suggestions">
          <p className="suggestions-label">Pick a suggestion:</p>
          {suggestions.map((s) => (
            <button
              key={s.style}
              className="suggestion-card"
              onClick={() => handlePickSuggestion(s)}
            >
              <span className="suggestion-style">{s.style}</span>
              <span className="suggestion-text">{s.caption}</span>
            </button>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="actions">
        <button onClick={onClose}>Cancel</button>
        <button onClick={() => onUpload({ title, caption })} className="btn-primary">
          Upload
        </button>
      </div>
    </div>
  );
}
```

---

## Step 5 — Styles for the Suggestion Picker

Add these to your CSS/SCSS:

```css
.btn-generate {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  padding: 8px 14px;
  font-size: 13px;
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  background: #f8f8f8;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-generate:hover:not(:disabled) {
  background: #efefef;
}

.btn-generate:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.suggestions {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.suggestions-label {
  font-size: 12px;
  color: #888;
  margin-bottom: 4px;
}

.suggestion-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 10px 14px;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s, background 0.15s;
}

.suggestion-card:hover {
  border-color: #1a1a1a;
  background: #f9f9f9;
}

.suggestion-style {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #999;
}

.suggestion-text {
  font-size: 13px;
  color: #1a1a1a;
  line-height: 1.5;
}

.error {
  font-size: 13px;
  color: #e53e3e;
  margin-top: 6px;
}
```

---

## Step 6 — Video Support Notes

Gemini 2.0 Flash natively supports video via the **File API** — no need to extract keyframes manually.

**Supported video formats:** MP4, MOV, AVI, MKV, WebM, FLV, MPEG

**File size limits (free tier):**
- Inline (base64): up to ~20MB — images only, not recommended for video
- File API: up to **2GB** per file, stored for 48 hours

The backend code in Step 3 already handles this split automatically based on MIME type.

---

## Step 7 — Gemini Free Tier Limits

| Limit | Value |
|---|---|
| Requests per minute | 15 RPM |
| Requests per day | 1,500 RPD |
| Output tokens per minute | 1,000,000 TPM |
| Cost | Free |

For a local dev environment this is more than sufficient. If you go to production and need higher limits, upgrade to the pay-as-you-go tier — Gemini 2.0 Flash is very cheap ($0.10 / 1M input tokens as of early 2026).

---

## Step 8 — Data Privacy Note

On the **free tier**, Google may use your API inputs to improve their models. If your users are uploading private or sensitive content, consider:

- Switching to the **paid tier** which opts out of data training by default
- Adding a disclosure to your upload UI: _"Captions are generated by Google Gemini AI"_
- Checking Google's current [AI data usage policy](https://ai.google.dev/gemini-api/terms) before launching publicly

---

## Full Request Flow (Summary)

```
User uploads image/video
        ↓
MinIO stores the file → returns object key
        ↓
Post Metadata modal opens
        ↓
User clicks "Generate caption with AI"
        ↓
Frontend: POST /api/generate-caption { bucketName, objectKey }
        ↓
Backend: fetches file from MinIO → base64 encodes
        ↓
Gemini 2.0 Flash: analyzes image/video → returns 3 suggestions
        ↓
Frontend: shows suggestion cards
        ↓
User picks one → caption textarea auto-filled
        ↓
User clicks Upload
```

---

## Troubleshooting

**`JSON.parse` fails on Gemini response**
Gemini sometimes wraps JSON in markdown code fences. The backend already strips these with `.replace(/\`\`\`json|\`\`\`/g, '').trim()`. If it still fails, log `result.response.text()` raw to inspect what's coming back.

**MinIO connection refused**
Make sure your MinIO Docker container is running and your `minioClient` config points to `localhost:9000` (or whichever port you mapped).

**`GEMINI_API_KEY` undefined**
Make sure you're loading `.env` at the top of your app entry point:
```js
import 'dotenv/config'; // or require('dotenv').config()
```

**Rate limit hit (429 error)**
You've exceeded 15 RPM or 1,500 RPD. Add a simple retry with exponential backoff, or just wait — the daily limit resets at midnight Pacific time.
