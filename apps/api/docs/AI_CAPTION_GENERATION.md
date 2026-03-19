# AI Caption Generation API

## Endpoint

- Method: `POST`
- Path: `/v1/captions/generate`
- Auth: required (`x-user-id` header)

## Request Body

```json
{
  "assetId": "ckx...", 
  "objectKey": "users/ACC001/abc123.jpg",
  "bucketName": "porus-media",
  "mimeType": "image/jpeg",
  "filename": "my-post.jpg"
}
```

Rules:
- Provide at least one of `assetId` or `objectKey`.
- `assetId` is preferred for safety and traceability.
- If `objectKey` is used, it must start with `users/<x-user-id>/`.
- `bucketName` is optional but must match configured `MINIO_BUCKET` when provided.

## Response

```json
{
  "suggestions": [
    {
      "style": "short",
      "caption": "Sunset fuel for the soul."
    },
    {
      "style": "descriptive",
      "caption": "Golden hour by the coast and everything feels lighter."
    },
    {
      "style": "hashtags",
      "caption": "Golden hour vibes by the water. #sunset #beach #goldenhour #nature #travel"
    }
  ]
}
```

## Environment Variables

Add to `apps/api/.env.local`:

```env
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-2.0-flash
```

If `GEMINI_API_KEY` is missing, this endpoint returns `503` with a configuration message.

## Implementation Notes

- Uses MinIO object bytes as model input.
- Images are sent as inline base64 to Gemini.
- Videos are uploaded through Gemini File API and polled until processing is active.
- Model output is parsed as strict JSON and normalized to exactly 3 suggestions.
- Endpoint is rate-limited (`10 requests/minute` per IP).
