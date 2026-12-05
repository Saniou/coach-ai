import { db } from "@/lib/prisma";
import { inngest } from "./client";
import { generateAIInsights } from "@/actions/dashboard";

export const generateIndustryInsights = inngest.createFunction(
  { id: "generate-industry-insights", name: "Generate Industry Insights" },
  { cron: "0 0 * * 0" }, // Every Sunday at midnight
  async ({ step }) => {
    const industries = await step.run("Fetch industries", () =>
      db.industryInsight.findMany({ select: { industry: true } })
    );

    for (const { industry } of industries) {
      const insights = await step.run(`Generate ${industry}`, () =>
        generateAIInsights(industry)
      );

      await step.run(`Update ${industry} insights`, () =>
        db.industryInsight.update({
          where: { industry },
          data: {
            ...insights,
            lastUpdated: new Date(),
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        })
      );
    }
  }
);
