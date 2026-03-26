import { Request, Response, NextFunction, Router } from "express";
import { onboardingService } from "./onboarding.service.js";
import { getRequestAuth } from "../../middleware/auth.js";
import { requireAuth } from "../../middleware/auth.js";

export class OnboardingController {
  async completeOnboarding(req: Request, res: Response, next: NextFunction) {
    const auth = getRequestAuth(req);
    const userId = auth?.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const { companyName, companyLogoKey, companyBrief, companyBriefKey } = req.body;
      
      if (!companyName) {
        res.status(400).json({ error: "Company name is required" });
        return;
      }

      const user = await onboardingService.completeOnboarding(userId, {
        companyName,
        companyLogoKey,
        companyBrief,
        companyBriefKey
      });

      res.status(200).json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  }

  async getProfile(req: Request, res: Response, next: NextFunction) {
    const auth = getRequestAuth(req);
    const userId = auth?.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const profile = await onboardingService.getUserProfile(userId);
      res.status(200).json({ success: true, data: profile ?? {} });
    } catch (err) {
      next(err);
    }
  }

  async getStatus(req: Request, res: Response, next: NextFunction) {
    const auth = getRequestAuth(req);
    const userId = auth?.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const isOnboarded = await onboardingService.getUserOnboardingStatus(userId);
      res.status(200).json({ success: true, data: { isOnboarded } });
    } catch (err) {
      next(err);
    }
  }
}

const controller = new OnboardingController();
const router = Router();

router.post("/", requireAuth, (req, res, next) => controller.completeOnboarding(req, res, next));
router.get("/status", requireAuth, (req, res, next) => controller.getStatus(req, res, next));
router.get("/profile", requireAuth, (req, res, next) => controller.getProfile(req, res, next));

export { router as onboardingRouter };
