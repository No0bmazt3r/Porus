import { createClerkClient } from "@clerk/backend";
import { prisma } from "../../shared/prisma.js";
import { creditsService } from "../image-generator/credits.service.js";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

export interface OnboardingData {
  companyName: string;
  companyLogoKey?: string;
  companyBrief?: string;
  companyBriefKey?: string;
}

export class OnboardingService {
  async completeOnboarding(userId: string, data: OnboardingData) {
    const user = await prisma.user.upsert({
      where: { clerkId: userId },
      update: {
        companyName: data.companyName,
        companyLogoKey: data.companyLogoKey,
        companyBrief: data.companyBrief,
        companyBriefKey: data.companyBriefKey,
        isOnboarded: true,
      },
      create: {
        clerkId: userId,
        companyName: data.companyName,
        companyLogoKey: data.companyLogoKey,
        companyBrief: data.companyBrief,
        companyBriefKey: data.companyBriefKey,
        isOnboarded: true,
      },
    });

    // Update Clerk publicMetadata server-side so the JWT reflects the change.
    // This cannot be done from the client — publicMetadata is backend-only.
    await clerk.users.updateUserMetadata(userId, {
      publicMetadata: { isOnboarded: true },
    });

    // Seed initial image generation credits (no-op if already seeded)
    await creditsService.seedForUser(userId, 'free');

    return user;
  }

  async getUserOnboardingStatus(userId: string) {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { isOnboarded: true },
    });
    return user?.isOnboarded ?? false;
  }

  async getUserProfile(userId: string) {
    return prisma.user.findUnique({
      where: { clerkId: userId },
      select: {
        companyName: true,
        companyBrief: true,
        companyLogoKey: true,
        isOnboarded: true,
      },
    });
  }
}

export const onboardingService = new OnboardingService();
