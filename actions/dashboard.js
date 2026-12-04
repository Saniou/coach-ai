"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { generateJSON } from "@/lib/gemini";

const WEEK = 7 * 24 * 60 * 60 * 1000;

export const generateAIInsights = async (industry) => {
  const insights = await generateJSON(`
    Analyze the current state of the ${industry} industry and return JSON in exactly this shape:
    {
      "salaryRanges": [
        { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
      ],
      "growthRate": number,
      "demandLevel": "HIGH" | "MEDIUM" | "LOW",
      "topSkills": ["skill1", "skill2"],
      "marketOutlook": "POSITIVE" | "NEUTRAL" | "NEGATIVE",
      "keyTrends": ["trend1", "trend2"],
      "recommendedSkills": ["skill1", "skill2"]
    }
    Include at least 5 common roles for salary ranges (yearly, USD).
    Growth rate is a percentage number.
    Include at least 5 skills and trends.
  `);

  // Prisma enums are uppercase; guard against model drift.
  return {
    ...insights,
    demandLevel: String(insights.demandLevel).toUpperCase(),
    marketOutlook: String(insights.marketOutlook).toUpperCase(),
  };
};

export async function getIndustryInsights() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: { industryInsight: true },
  });

  if (!user) throw new Error("User not found");
  if (!user.industry) redirect("/onboarding");

  if (user.industryInsight) return user.industryInsight;

  const insights = await generateAIInsights(user.industry);

  return db.industryInsight.upsert({
    where: { industry: user.industry },
    update: {},
    create: {
      industry: user.industry,
      ...insights,
      nextUpdate: new Date(Date.now() + WEEK),
    },
  });
}
