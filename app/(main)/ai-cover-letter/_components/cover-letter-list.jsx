"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowUpRight, FileText, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteCoverLetter } from "@/actions/cover-letter";

export default function CoverLetterList({ coverLetters }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(null);

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await deleteCoverLetter(id);
      toast.success("Cover letter deleted");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete cover letter");
    } finally {
      setDeleting(null);
    }
  };

  if (!coverLetters?.length) {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-2xl py-16 text-center animate-fade-up">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10">
          <FileText className="h-6 w-6 text-primary" />
        </span>
        <div>
          <p className="text-lg font-semibold">No cover letters yet</p>
          <p className="text-muted-foreground">Create your first one — it takes about 10 seconds.</p>
        </div>
        <Link href="/ai-cover-letter/new">
          <Button>Create cover letter</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {coverLetters.map((letter, i) => (
        <div
          key={letter.id}
          className="glass glow-border group relative flex flex-col rounded-2xl p-5 transition-opacity animate-fade-up"
          style={{ animationDelay: `${Math.min(i, 8) * 50}ms`, opacity: deleting === letter.id ? 0.5 : 1 }}
        >
          <div className="flex items-start justify-between gap-3">
            <Link href={`/ai-cover-letter/${letter.id}`} className="min-w-0 after:absolute after:inset-0 after:rounded-2xl">
              <h3 className="truncate text-lg font-semibold">{letter.jobTitle}</h3>
              <p className="truncate text-sm text-primary">{letter.companyName}</p>
            </Link>
            <div className="relative z-10 flex gap-1">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Delete cover letter" className="text-muted-foreground hover:text-destructive">
                    {deleting === letter.id ? <Loader2 className="animate-spin" /> : <Trash2 />}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete cover letter?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This permanently deletes your letter for {letter.jobTitle} at {letter.companyName}.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDelete(letter.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
          <p className="mt-3 line-clamp-3 flex-1 text-sm text-muted-foreground">{letter.jobDescription}</p>
          <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>{format(new Date(letter.createdAt), "dd MMM yyyy")}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </div>
        </div>
      ))}
    </div>
  );
}
