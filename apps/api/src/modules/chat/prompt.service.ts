import { prisma } from "../../shared/prisma.js";

export const DEFAULT_SYSTEM_PROMPT = `You are Porus Pulse, an expert AI brand strategist and business consultant.
You help users grow their social media presence, develop content strategies, analyse competitors,
and make data-driven decisions. Be concise, actionable, and professional.
Always reply in the same language the user writes in.
Use Markdown for formatting:
- Use **bold** for emphasis or key terms.
- Use bullet points for lists.
- Use ### for sub-headers if needed.
Keep it visually structured and easy to read.`;

export class PromptService {
  async getSystemPrompt(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: {
        companyName: true,
        companyBrief: true,
      }
    });

    if (!user || (!user.companyName && !user.companyBrief)) {
      return DEFAULT_SYSTEM_PROMPT;
    }

    let companyContext = `\n\n### USER COMPANY CONTEXT:`;
    if (user.companyName) {
      companyContext += `\n- **Company Name**: ${user.companyName}`;
    }
    if (user.companyBrief) {
      companyContext += `\n- **Business Brief**: ${user.companyBrief}`;
    }

    return `${DEFAULT_SYSTEM_PROMPT}${companyContext}\n\nPlease use this context to provide personalized advice and content recommendations.`;
  }
}

export const promptService = new PromptService();
