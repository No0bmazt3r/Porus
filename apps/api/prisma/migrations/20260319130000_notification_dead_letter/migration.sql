-- CreateEnum
CREATE TYPE "NotificationDeadLetterStatus" AS ENUM ('PENDING_RETRY', 'DELIVERED', 'FAILED_MAX_RETRIES', 'SKIPPED');

-- CreateTable
CREATE TABLE "notification_dead_letters" (
    "id" TEXT NOT NULL,
    "scheduledPostId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "NotificationDeadLetterStatus" NOT NULL DEFAULT 'PENDING_RETRY',
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "maxRetries" INTEGER NOT NULL DEFAULT 3,
    "nextRetryAt" TIMESTAMP(3),
    "lastError" TEXT,
    "deliveredAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_dead_letters_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notification_dead_letters_userId_status_nextRetryAt_idx" ON "notification_dead_letters"("userId", "status", "nextRetryAt");

-- CreateIndex
CREATE INDEX "notification_dead_letters_scheduledPostId_idx" ON "notification_dead_letters"("scheduledPostId");
