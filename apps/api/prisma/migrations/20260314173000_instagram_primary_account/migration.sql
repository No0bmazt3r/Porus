ALTER TABLE "instagram_connections"
ADD COLUMN "isPrimary" BOOLEAN NOT NULL DEFAULT false;

WITH ranked_connections AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY "userId"
      ORDER BY
        CASE WHEN status = 'CONNECTED' THEN 0 ELSE 1 END,
        "connectedAt" DESC
    ) AS row_num
  FROM "instagram_connections"
)
UPDATE "instagram_connections" connections
SET "isPrimary" = ranked_connections.row_num = 1
FROM ranked_connections
WHERE connections.id = ranked_connections.id;
