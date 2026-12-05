import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

// Resets ONLY the signed-in user's data. (Previously this wiped every
// user's data in the whole database, with no auth check.)
export async function POST() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: { id: true },
  });
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  try {
    await db.$transaction([
      db.application.deleteMany({ where: { userId: user.id } }),
      db.coverLetter.deleteMany({ where: { userId: user.id } }),
      db.assessment.deleteMany({ where: { userId: user.id } }),
      db.resume.deleteMany({ where: { userId: user.id } }),
      db.user.update({
        where: { id: user.id },
        data: { industry: null, bio: null, experience: null, skills: [] },
      }),
    ]);
    return Response.json({ message: "Data cleared successfully" });
  } catch (error) {
    console.error("Error clearing data:", error);
    return Response.json({ error: "Error clearing data" }, { status: 500 });
  }
}
