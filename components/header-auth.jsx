"use client";

// Client-side auth switch: reads the session from ClerkProvider, so it works on
// every page — including 404s that the Clerk middleware skips.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import NavLinks from "./nav-links";

export default function HeaderAuth() {
  // public shared resume (/r/…): the viewer is a recruiter, not a user — no app menu
  if (usePathname()?.startsWith("/r/")) {
    return (
      <Link href="/" className="label transition-colors hover:text-foreground">
        Powered by SensAI
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 md:gap-3">
      <SignedIn>
        <NavLinks />
        <UserButton appearance={{ elements: { avatarBox: "w-8 h-8" } }} />
      </SignedIn>
      <SignedOut>
        <SignInButton>
          <Button variant="outline">Sign in</Button>
        </SignInButton>
        <Link href="/dashboard" className="hidden sm:block">
          <Button>Get started</Button>
        </Link>
      </SignedOut>
    </div>
  );
}
