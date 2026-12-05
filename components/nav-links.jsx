"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, GraduationCap, KanbanSquare, LayoutDashboard, PenBox } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", num: "01", label: "Insights", icon: LayoutDashboard },
  { href: "/resume", num: "02", label: "Resume", icon: FileText },
  { href: "/ai-cover-letter", num: "03", label: "Letters", icon: PenBox },
  { href: "/interview", num: "04", label: "Interview", icon: GraduationCap },
  { href: "/applications", num: "05", label: "Tracker", icon: KanbanSquare },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex items-center">
      {LINKS.map(({ href, num, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            prefetch // full prefetch: sections open instantly (production only)
            aria-label={label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-16 items-center gap-2 border-b border-transparent px-3 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground",
              active && "border-foreground text-foreground"
            )}
          >
            <Icon className="h-4 w-4 lg:hidden" />
            <span className="hidden font-mono text-[11px] text-muted-foreground lg:inline">{num}</span>
            <span className="hidden lg:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
