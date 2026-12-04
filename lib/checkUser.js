import { auth, currentUser } from "@clerk/nextjs/server";
import { unstable_rethrow } from "next/navigation";
import { db } from "./prisma";

// Runs in the root layout on every full page load. auth() reads the session
// locally; the Clerk API call (currentUser) only happens on the first visit,
// when the user still has to be created in our DB.
export const checkUser = async () => {
  try {
    // auth() throws on paths the Clerk middleware skips (e.g. a 404 for /sw.js);
    // treat those as signed-out instead of turning a 404 into a 500.
    const { userId } = await auth();
    if (!userId) return null;

    const existing = await db.user.findUnique({ where: { clerkUserId: userId } });
    if (existing) return existing;

    const user = await currentUser();
    return await db.user.create({
      data: {
        clerkUserId: user.id,
        name: [user.firstName, user.lastName].filter(Boolean).join(" ") || null,
        imageUrl: user.imageUrl,
        email: user.emailAddresses[0].emailAddress,
      },
    });
  } catch (error) {
    unstable_rethrow(error); // let Next's internal dynamic/redirect signals through
    console.error("checkUser:", error.message);
    return null;
  }
};
