"use client";

import { useState } from "react";
import { Check, Copy, Globe, Loader2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { setResumeSharing } from "@/actions/resume";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Public read-only link to the resume (/r/<shareId>), off by default
export default function ShareButton({ resumeId, initialShareId }) {
  const [shareId, setShareId] = useState(initialShareId ?? null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const link = shareId && typeof window !== "undefined" ? `${window.location.origin}/r/${shareId}` : "";

  const toggle = async (enabled) => {
    setBusy(true);
    try {
      const res = await setResumeSharing(resumeId, enabled);
      setShareId(res.shareId);
      toast.success(enabled ? "Public link created" : "Link turned off — it no longer works");
    } catch {
      toast.error("Couldn't change sharing — please try again");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          {shareId ? <Globe /> : <Share2 />} Share
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 space-y-3 p-4">
        <div>
          <p className="text-sm font-medium">Public link</p>
          <p className="text-xs text-muted-foreground">
            Anyone with the link can view this resume (read-only, hidden from search engines). Shows the last saved version.
          </p>
        </div>
        {shareId ? (
          <>
            <div className="flex gap-2">
              <Input readOnly value={link} aria-label="Public resume link" onFocus={(e) => e.target.select()} className="text-xs" />
              <Button type="button" variant="outline" size="icon" onClick={copy} aria-label="Copy link">
                {copied ? <Check /> : <Copy />}
              </Button>
            </div>
            <div className="flex justify-between">
              <Button type="button" variant="ghost" size="sm" asChild>
                <a href={link} target="_blank" rel="noopener noreferrer">
                  Open
                </a>
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => toggle(false)} disabled={busy} className="text-muted-foreground hover:text-destructive">
                {busy && <Loader2 className="animate-spin" />} Turn off
              </Button>
            </div>
          </>
        ) : (
          <Button type="button" className="w-full" onClick={() => toggle(true)} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Globe />} Create public link
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
