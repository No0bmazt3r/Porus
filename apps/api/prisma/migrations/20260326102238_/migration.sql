-- AlterTable
ALTER TABLE "users" ADD COLUMN     "companyBrief" TEXT,
ADD COLUMN     "companyBriefKey" TEXT,
ADD COLUMN     "companyLogoKey" TEXT,
ADD COLUMN     "companyName" TEXT,
ADD COLUMN     "isOnboarded" BOOLEAN NOT NULL DEFAULT false;
