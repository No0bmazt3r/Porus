ALTER TYPE "InstagramConnectionStatus" ADD VALUE IF NOT EXISTS 'REFRESH_FAILED';

ALTER TABLE "instagram_connections"
ADD COLUMN "encryptedUserToken" TEXT,
ADD COLUMN "userTokenExpiresAt" TIMESTAMP(3);

CREATE INDEX "instagram_connections_status_userTokenExpiresAt_idx"
ON "instagram_connections"("status", "userTokenExpiresAt");