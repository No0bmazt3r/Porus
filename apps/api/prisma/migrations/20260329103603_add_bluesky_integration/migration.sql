-- CreateEnum
CREATE TYPE "BlueskyConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED');

-- CreateEnum
CREATE TYPE "BlueskyMediaType" AS ENUM ('TEXT', 'IMAGE');

-- CreateEnum
CREATE TYPE "BlueskyPostStatus" AS ENUM ('DRAFT', 'POSTED', 'FAILED');

-- CreateTable
CREATE TABLE "bluesky_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bskyDid" TEXT NOT NULL,
    "handle" TEXT,
    "encryptedToken" TEXT NOT NULL,
    "encryptedRefreshToken" TEXT,
    "tokenExpiresAt" TIMESTAMP(3),
    "followersCount" INTEGER,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "BlueskyConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bluesky_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bluesky_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "bskyUri" TEXT,
    "bskyCid" TEXT,
    "caption" TEXT NOT NULL,
    "mediaUrls" JSONB NOT NULL,
    "mediaType" "BlueskyMediaType" NOT NULL,
    "status" "BlueskyPostStatus" NOT NULL DEFAULT 'DRAFT',
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bluesky_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bluesky_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bluesky_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "bluesky_connections_userId_status_idx" ON "bluesky_connections"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "bluesky_connections_userId_bskyDid_key" ON "bluesky_connections"("userId", "bskyDid");

-- CreateIndex
CREATE INDEX "bluesky_posts_connectionId_status_idx" ON "bluesky_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "bluesky_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "bluesky_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- AddForeignKey
ALTER TABLE "bluesky_posts" ADD CONSTRAINT "bluesky_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "bluesky_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bluesky_insight_snapshots" ADD CONSTRAINT "bluesky_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "bluesky_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
