"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, GraduationCap, KanbanSquare, LayoutDashboard, Menu, PenBox, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";

const LINKS = [
  { href: "/dashboard", num: "01", label: "Insights", hint: "Salaries, demand, skills", icon: LayoutDashboard },
  { href: "/resume", num: "02", label: "Resume", hint: "Builder, templates, ATS", icon: FileText },
  { href: "/ai-cover-letter", num: "03", label: "Letters", hint: "Tailored cover letters", icon: PenBox },
  { href: "/interview", num: "04", label: "Interview", hint: "Quizzes & progress", icon: GraduationCap },
  { href: "/applications", num: "05", label: "Tracker", hint: "Applications & reminders", icon: KanbanSquare },
];

// Desktop / tablet: inline links (icons only on md, numbered labels from lg).
// Phones (< md): a burger that opens a dropdown with the same sections.
export default function NavLinks() {
  const pathname = usePathname();
  const isActive = (href) => pathname.startsWith(href);

  return (
    <>
      <nav aria-label="Main" className="hidden items-center md:flex">
        {LINKS.map(({ href, num, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            prefetch // full prefetch: sections open instantly (production only)
            aria-label={label}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "flex h-16 items-center gap-2 border-b border-transparent px-3 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground",
              isActive(href) && "border-foreground text-foreground"
            )}
          >
            <Icon className="h-4 w-4 lg:hidden" />
            <span className="hidden font-mono text-[11px] text-muted-foreground lg:inline">{num}</span>
            <span className="hidden lg:inline">{label}</span>
          </Link>
        ))}
      </nav>
      <MobileMenu isActive={isActive} />
    </>
  );
}

function MobileMenu({ isActive }) {
  const [open, setOpen] = useState(false);
  const current = LINKS.find((l) => isActive(l.href));

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-10 gap-2 px-3 md:hidden" aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span className="max-w-[7rem] truncate text-sm">{current?.label ?? "Menu"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="w-[min(20rem,calc(100vw-2rem))] p-1 md:hidden"
        aria-label="Main"
      >
        {LINKS.map(({ href, num, label, hint, icon: Icon }) => (
          <DropdownMenuItem key={href} asChild className="cursor-pointer p-0">
            <Link
              href={href}
              prefetch
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex min-h-14 items-center gap-3 px-3 py-2.5",
                isActive(href) && "bg-white/[0.06]"
              )}
            >
              <span className="font-mono text-[11px] text-muted-foreground">{num}</span>
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium">{label}</span>
                <span className="truncate text-xs text-muted-foreground">{hint}</span>
              </span>
              {isActive(href) && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" aria-hidden />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
