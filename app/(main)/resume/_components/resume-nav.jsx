"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFormStatus } from "react-dom";
import { FileText, Loader2, Plus } from "lucide-react";
import { createResume } from "@/actions/resume";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function NewResumeButton({ className, variant = "outline", children = "New resume" }) {
  return (
    <form action={createResume} className={className}>
      <Submit variant={variant}>{children}</Submit>
    </form>
  );
}

function Submit({ variant, children }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} className="w-full">
      {pending ? <Loader2 className="animate-spin" /> : <Plus />}
      {pending ? "Creating…" : children}
    </Button>
  );
}

export default function ResumeNav({ resumes }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentId = resumes.find((r) => pathname === `/resume/${r.id}`)?.id;

  return (
    <>
      {/* phones / tablets: one row — resume picker + new */}
      <div className="flex gap-2 lg:hidden">
        <Select value={currentId ?? ALL} onValueChange={(id) => router.push(id === ALL ? "/resume" : `/resume/${id}`)}>
          <SelectTrigger aria-label="Open resume" className="h-11 min-w-0 flex-1 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL} className="py-2.5">
              All resumes · {resumes.length}
            </SelectItem>
            {resumes.map((r, i) => (
              <SelectItem key={r.id} value={r.id} className="py-2.5">
                <span className="mr-2 font-mono text-[11px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                {r.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <NewResumeButton className="shrink-0 [&_button]:h-11">New</NewResumeButton>
      </div>
      <DesktopNav resumes={resumes} pathname={pathname} />
    </>
  );
}

const ALL = "__all"; // Select can't use "" as a value

function DesktopNav({ resumes, pathname }) {
  return (
    <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
      <div className="mb-3 flex items-center justify-between">
        <Link href="/resume" className="label transition-colors hover:text-foreground">
          — My resumes · {resumes.length}
        </Link>
      </div>

      <nav aria-label="Resumes" className="flex flex-col gap-1 pb-2">
        {resumes.map((r, i) => {
          const active = pathname === `/resume/${r.id}`;
          return (
            <Link
              key={r.id}
              href={`/resume/${r.id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex shrink-0 items-center gap-3 border border-transparent px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-border hover:text-foreground",
                active && "glass text-foreground"
              )}
            >
              <span className="font-mono text-[11px]">{String(i + 1).padStart(2, "0")}</span>
              <span className="max-w-[12rem] truncate">{r.title}</span>
            </Link>
          );
        })}
        {!resumes.length && (
          <p className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4" /> No resumes yet
          </p>
        )}
      </nav>

      <NewResumeButton className="mt-3" />
    </aside>
  );
}
