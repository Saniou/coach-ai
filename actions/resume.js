"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { generateText } from "@/lib/gemini";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { cleanTheme, templateOrDefault } from "@/lib/resume-templates";

async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const user = await db.user.findUnique({ where: { clerkUserId: userId }, select: { id: true } });
  if (!user) throw new Error("User not found");
  return user;
}

// withData: full content for previews (index page); the sub-menu only needs titles
export async function getResumes({ withData = false } = {}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  return db.resume.findMany({
    where: { user: { clerkUserId: userId } },
    select: { id: true, title: true, template: true, updatedAt: true, ...(withData && { theme: true, data: true, content: true, atsScore: true }) },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getResume(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  return db.resume.findFirst({ where: { id, user: { clerkUserId: userId } } });
}

// Used as a <form action>: creates an empty resume and opens it.
export async function createResume() {
  const user = await requireUser();
  const count = await db.resume.count({ where: { userId: user.id } });
  const resume = await db.resume.create({
    data: { userId: user.id, content: "", title: count ? `Resume ${count + 1}` : "My resume" },
    select: { id: true },
  });
  revalidatePath("/resume", "layout");
  redirect(`/resume/${resume.id}`);
}

export async function saveResume(id, { content, title, template, theme, data }) {
  const user = await requireUser();

  // trust boundary: data is rendered as text (React escapes it), but cap its size
  if (data != null && (typeof data !== "object" || JSON.stringify(data).length > 100_000)) {
    throw new Error("Resume is too large");
  }
  const tpl = templateOrDefault(template);

  // updateMany + userId filter = only the owner can write
  const { count } = await db.resume.updateMany({
    where: { id, userId: user.id },
    data: {
      content: String(content ?? "").slice(0, 100_000),
      title: title?.trim().slice(0, 80) || "Untitled resume",
      template: tpl,
      theme: cleanTheme(tpl, theme), // only valid overrides; empty = defaults
      ...(data != null && { data }),
    },
  });
  if (!count) throw new Error("Resume not found");

  revalidatePath("/resume", "layout");
  return { id };
}

// Public read-only link: on = new unguessable id (turning it off and on again
// invalidates old links), off = null.
export async function setResumeSharing(id, enabled) {
  const user = await requireUser();
  const shareId = enabled ? randomBytes(12).toString("base64url") : null;
  const { count } = await db.resume.updateMany({ where: { id, userId: user.id }, data: { shareId } });
  if (!count) throw new Error("Resume not found");
  revalidatePath(`/resume/${id}`);
  return { shareId };
}

// Copy of the saved resume (e.g. to tailor it for one job); the copy is private
export async function duplicateResume(id) {
  const user = await requireUser();
  const src = await db.resume.findFirst({
    where: { id, userId: user.id },
    select: { title: true, template: true, theme: true, data: true, content: true },
  });
  if (!src) throw new Error("Resume not found");
  const copy = await db.resume.create({
    data: { ...src, theme: src.theme ?? undefined, data: src.data ?? undefined, title: `${src.title} (copy)`.slice(0, 80), userId: user.id },
    select: { id: true },
  });
  revalidatePath("/resume", "layout");
  redirect(`/resume/${copy.id}`);
}

export async function deleteResume(id) {
  const user = await requireUser();
  await db.resume.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/resume", "layout");
  return { id };
}

export async function improveWithAI({ current, type }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: { industry: true },
  });

  if (!user) throw new Error("User not found");

  const prompt = `
    As an expert resume writer, improve the following ${type} description for a ${user.industry} professional.
    Make it more impactful, quantifiable, and aligned with industry standards.
    Current content: "${current}"

    Requirements:
    1. Use action verbs
    2. Include metrics and results where possible
    3. Highlight relevant technical skills
    4. Keep it concise but detailed
    5. Focus on achievements over responsibilities
    6. Use industry-specific keywords

    Format the response as a single paragraph without any additional text or explanations.
  `;

  try {
    return await generateText(prompt);
  } catch (error) {
    console.error("Error improving content:", error);
    throw new Error("Failed to improve content");
  }
}
