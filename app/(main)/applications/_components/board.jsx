"use client";

import { useRef, useState } from "react";
import { format } from "date-fns";
import Link from "next/link";
import { BellRing, CalendarClock, CalendarDays, Download, ExternalLink, FileText, Link2, Loader2, MapPin, MoreHorizontal, PenBox, Plus, Sparkles, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { createApplication, deleteApplication, extractJob, moveApplication, updateApplication } from "@/actions/applications";
import { RESPONDED, STATUSES, toCsvBytes, upcoming } from "@/lib/applications";
import Insights from "./insights";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const NONE = "none"; // Radix Select can't use "" as an item value
const dateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const errText = (e) => (e?.digest ? "Something went wrong — please try again." : e?.message || "Something went wrong");

export default function Board({ initial, options }) {
  const [apps, setApps] = useState(initial);
  const [editing, setEditing] = useState(null); // null | {} (new) | application
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);

  const [toDelete, setToDelete] = useState(null); // card waiting for delete confirmation
  // column shown on phones: the first one with cards, Applied by default
  const [mobileCol, setMobileCol] = useState(() => (initial.some((a) => a.status === "APPLIED") ? "APPLIED" : initial[0]?.status ?? "APPLIED"));

  const remove = async (app) => {
    const prev = apps;
    setApps((xs) => xs.filter((a) => a.id !== app.id)); // optimistic
    setToDelete(null);
    try {
      await deleteApplication(app.id);
      toast.success(`Deleted ${app.company} — ${app.role}`);
    } catch (e) {
      setApps(prev);
      toast.error(errText(e));
    }
  };

  const move = async (id, status) => {
    const prev = apps;
    if (prev.find((a) => a.id === id)?.status === status) return;
    // optimistic; respondedAt mirrors the server (first answer only) so analytics update at once
    setApps((xs) =>
      xs.map((a) => (a.id === id ? { ...a, status, respondedAt: a.respondedAt ?? (RESPONDED.includes(status) ? new Date() : null) } : a))
    );
    try {
      await moveApplication(id, status);
    } catch (e) {
      setApps(prev);
      toast.error(errText(e));
    }
  };

  // pipeline stats
  const count = (s) => apps.filter((a) => a.status === s).length;
  const sent = apps.length - count("WISHLIST");
  const responses = count("INTERVIEW") + count("OFFER");
  const stats = [
    ["Total", apps.length],
    ["Sent", sent],
    ["Response rate", sent ? `${Math.round((responses / sent) * 100)}%` : "—"],
    ["Offers", count("OFFER")],
  ];

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <dl className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
          {stats.map(([k, v]) => (
            <div key={k} className="bg-background px-5 py-3">
              <dt className="label">{k}</dt>
              <dd className="font-display text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => downloadCsv(apps)} disabled={!apps.length}>
            <Download /> CSV
          </Button>
          <Button onClick={() => setEditing({})}>
            <Plus /> Add application
          </Button>
        </div>
      </div>

      <Upcoming apps={apps} onOpen={setEditing} />

      {/* phones: one column at a time, picked here (cards move via ⋯ → Move to) */}
      <div className="mb-3 md:hidden">
        <Select value={mobileCol} onValueChange={setMobileCol}>
          <SelectTrigger aria-label="Show column" className="h-11 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s.id} value={s.id} className="py-2.5">
                {s.label} · {apps.filter((a) => a.status === s.id).length}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* tablet/desktop: the five columns, scrolling sideways when narrow */}
      <div className="pb-4 md:-mx-4 md:overflow-x-auto md:px-4">
        <div className="grid gap-3 md:min-w-[1000px] md:grid-cols-5">
          {STATUSES.map((col) => {
            const items = apps.filter((a) => a.status === col.id);
            return (
              <section
                key={col.id}
                aria-label={col.label}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverCol(col.id);
                }}
                onDragLeave={() => setOverCol((c) => (c === col.id ? null : c))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOverCol(null);
                  const id = e.dataTransfer.getData("text/plain");
                  if (id) move(id, col.id);
                }}
                className={cn(
                  "flex min-h-[140px] flex-col border border-border bg-white/[0.015] transition-colors md:min-h-[420px]",
                  col.id !== mobileCol && "hidden md:flex",
                  overCol === col.id && "border-foreground/60 bg-white/[0.05]"
                )}
              >
                <header className="hidden items-center justify-between border-b border-border px-3 py-2.5 md:flex">
                  <h2 className="label text-foreground">{col.label}</h2>
                  <span className="font-mono text-[11px] text-muted-foreground">{items.length}</span>
                </header>
                <ul className="flex flex-1 flex-col gap-2 p-2">
                  {items.map((a) => (
                    <li
                      key={a.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", a.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDragId(a.id);
                      }}
                      onDragEnd={() => setDragId(null)}
                      className={cn(
                        "glass group cursor-grab p-3 active:cursor-grabbing",
                        dragId === a.id && "opacity-40"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button type="button" onClick={() => setEditing(a)} className="min-w-0 text-left">
                          <p className="truncate font-medium hover:underline">{a.company}</p>
                          <p className="truncate text-sm text-muted-foreground">{a.role}</p>
                        </button>
                        <CardMenu app={a} onMove={move} onEdit={() => setEditing(a)} onDelete={() => setToDelete(a)} />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {a.appliedAt && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" /> {fmt(a.appliedAt)}
                          </span>
                        )}
                        {a.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {a.location}
                          </span>
                        )}
                        {a.salary && (
                          <span className="inline-flex items-center gap-1">
                            <Wallet className="h-3 w-3" /> {a.salary}
                          </span>
                        )}
                      </div>
                      <DueChips app={a} />
                      {(a.resume || a.coverLetter || a.url) && (
                        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-border pt-2 text-xs">
                          {a.resume && (
                            <Link href={`/resume/${a.resume.id}`} className="inline-flex items-center gap-1 hover:text-foreground">
                              <FileText className="h-3 w-3" /> {a.resume.title}
                            </Link>
                          )}
                          {a.fit && <FitBadge fit={a.fit} />}
                          {a.coverLetter && (
                            <Link href={`/ai-cover-letter/${a.coverLetter.id}`} className="inline-flex items-center gap-1 hover:text-foreground">
                              <PenBox className="h-3 w-3" /> Letter
                            </Link>
                          )}
                          {a.url && (
                            <a href={a.url} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 hover:text-foreground">
                              Job <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                  {!items.length && (
                    <li className="grid flex-1 place-items-center border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground">
                      {!apps.length && col.id === "APPLIED" ? (
                        "Add your first application"
                      ) : (
                        <>
                          <span className="md:hidden">Nothing in {col.label} yet</span>
                          <span className="hidden md:inline">{apps.length ? "Drop here" : "—"}</span>
                        </>
                      )}
                    </li>
                  )}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <Insights apps={apps} />

      <ApplicationDialog
        key={editing ? editing.id ?? "new" : "closed"} // fresh draft state per opened card
        app={editing}
        options={options}
        onClose={() => setEditing(null)}
        onSaved={(saved) => setApps((xs) => (xs.some((a) => a.id === saved.id) ? xs.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...xs]))}
        onDeleted={(id) => setApps((xs) => xs.filter((a) => a.id !== id))}
      />

      {/* one confirm dialog for the board, outside the dropdown (dialogs opened from
          inside a Radix menu can leave the page with pointer-events locked) */}
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this application?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete?.company} — {toDelete?.role} will be removed permanently. Linked resumes and letters are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => remove(toDelete)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// Keyboard/touch alternative to drag & drop
function CardMenu({ app, onMove, onEdit, onDelete }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="-mr-1 -mt-1 h-9 w-9 shrink-0 md:h-7 md:w-7" aria-label={`Actions for ${app.company}`}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEdit}>Edit</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="label">Move to</DropdownMenuLabel>
        {STATUSES.filter((s) => s.id !== app.status).map((s) => (
          <DropdownMenuItem key={s.id} onSelect={() => onMove(app.id, s.id)}>
            {s.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onDelete} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
          <Trash2 className="h-4 w-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// "Paste a link → AI fills the form" (or paste the ad text when a site blocks bots)
function Autofill({ onFill }) {
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [pasteMode, setPasteMode] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const res = await extractJob({ url, text: pasteMode ? text : "" });
      if (res.error) {
        toast.error(res.error);
        if (!pasteMode) setPasteMode(true); // most failures = site blocks bots
        return;
      }
      onFill(res);
      toast.success(
        res.source === "page"
          ? "Filled from the page's job data (no AI used) — review and edit before saving"
          : "Filled from the job ad — review and edit before saving"
      );
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2 border border-dashed border-border p-3">
      <p className="label flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5" /> Autofill from a job link
      </p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), url && run())}
            placeholder="https://company.com/careers/frontend-engineer"
            aria-label="Job link"
            className="pl-9"
          />
        </div>
        <Button type="button" variant="outline" onClick={run} disabled={busy || (pasteMode ? text.trim().length < 50 : !url)}>
          {busy ? <Loader2 className="animate-spin" /> : <Sparkles />} {busy ? "Reading…" : "Fill"}
        </Button>
      </div>
      {pasteMode ? (
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={20000}
          className="min-h-28"
          placeholder="Some sites (LinkedIn, Djinni…) block bots — paste the job description here instead."
          aria-label="Job description text"
        />
      ) : (
        <button type="button" onClick={() => setPasteMode(true)} className="text-xs text-muted-foreground underline-offset-2 hover:underline">
          Site blocks bots? Paste the job text instead
        </button>
      )}
    </div>
  );
}

function ApplicationDialog({ app: opened, options, onClose, onSaved, onDeleted }) {
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [app, setApp] = useState(opened); // draft: autofill merges into it
  const [fillCount, setFillCount] = useState(0);
  const formRef = useRef(null);
  const isNew = app && !app.id;

  const readForm = () =>
    Object.fromEntries([...new FormData(formRef.current)].map(([k, v]) => [k, v === NONE ? "" : v]));

  // keeps what the user already typed; AI only fills fields it found
  const fill = (job) => {
    const found = Object.fromEntries(Object.entries(job).filter(([, v]) => v));
    setApp((a) => ({ ...a, ...readForm(), ...found }));
    setFillCount((n) => n + 1); // remount the uncontrolled form with the new defaults
  };

  const close = () => {
    setConfirmDelete(false);
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const input = readForm();
    try {
      const saved = isNew ? await createApplication(input) : await updateApplication(app.id, input);
      onSaved(saved);
      toast.success(isNew ? "Application added" : "Application updated");
      close();
    } catch (err) {
      toast.error(errText(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirmDelete) return setConfirmDelete(true);
    setSaving(true);
    try {
      await deleteApplication(app.id);
      onDeleted(app.id);
      toast.success("Application deleted");
      close();
    } catch (err) {
      toast.error(errText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!app} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isNew ? "Add application" : `${app?.company} — ${app?.role}`}</DialogTitle>
          <DialogDescription>Only company and role are required.</DialogDescription>
        </DialogHeader>
        {app && <Autofill onFill={fill} />}
        {app && (
          <form key={fillCount} ref={formRef} onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <Field label="Company *">
              <Input name="company" required maxLength={120} defaultValue={app.company} />
            </Field>
            <Field label="Role *">
              <Input name="role" required maxLength={120} defaultValue={app.role} />
            </Field>
            <Field label="Status">
              <FormSelect name="status" defaultValue={app.status ?? "APPLIED"} items={STATUSES.map((s) => [s.id, s.label])} />
            </Field>
            <Field label="Applied on">
              <DatePicker
                name="appliedAt"
                defaultValue={app.appliedAt ? dateInput(app.appliedAt) : isNew ? format(new Date(), "yyyy-MM-dd") : ""}
              />
            </Field>
            <Field label="Interview on">
              <DatePicker name="interviewAt" defaultValue={dateInput(app.interviewAt)} placeholder="Not scheduled" />
            </Field>
            <Field label="Follow up on">
              <DatePicker name="followUpAt" defaultValue={dateInput(app.followUpAt)} placeholder="No reminder" />
            </Field>
            <Field label="Location">
              <Input name="location" maxLength={120} defaultValue={app.location ?? ""} placeholder="Remote / Kyiv" />
            </Field>
            <Field label="Salary">
              <Input name="salary" maxLength={60} defaultValue={app.salary ?? ""} placeholder="$4–5k" />
            </Field>
            <Field label="Job link" className="sm:col-span-2">
              <Input name="url" type="url" maxLength={500} defaultValue={app.url ?? ""} placeholder="https://…" />
            </Field>
            <Field label="Resume sent">
              <FormSelect name="resumeId" defaultValue={app.resumeId} items={options.resumes.map((r) => [r.id, r.title])} />
            </Field>
            <Field label="Cover letter">
              <FormSelect
                name="coverLetterId"
                defaultValue={app.coverLetterId}
                items={options.letters.map((l) => [l.id, `${l.companyName} — ${l.jobTitle}`])}
              />
            </Field>
            <Field label="Notes" className="sm:col-span-2">
              <Textarea name="notes" maxLength={5000} defaultValue={app.notes ?? ""} className="min-h-24" placeholder="Recruiter, next steps, interview dates…" />
            </Field>

            <DialogFooter className="gap-2 sm:col-span-2 sm:justify-between">
              {!isNew ? (
                <Button type="button" variant="ghost" onClick={remove} disabled={saving} className="text-muted-foreground hover:text-destructive">
                  {confirmDelete ? "Click again to delete" : "Delete"}
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="animate-spin" />} {isNew ? "Add" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

// shadcn Select inside an uncontrolled form: `name` makes Radix render a hidden native
// select, so FormData picks it up. Optional fields get a "—" (NONE) item.
function FormSelect({ name, defaultValue, items }) {
  const optional = name !== "status";
  return (
    <Select name={name} defaultValue={defaultValue || (optional ? NONE : undefined)}>
      <SelectTrigger>{/* named by the wrapping <label> */}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {optional && <SelectItem value={NONE}>—</SelectItem>}
        {items.map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Field({ label, className, children }) {
  return (
    <label className={cn("space-y-1.5", className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

// Offline keyword match (lib/job-fit.js): attached resume vs role + notes
function FitBadge({ fit }) {
  const tone = fit.score >= 70 ? "text-emerald-400" : fit.score >= 40 ? "text-amber-400" : "text-red-400";
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={cn("inline-flex items-center gap-1 font-mono hover:underline", tone)} aria-label={`Resume fit ${fit.score}%, show keywords`}>
          {fit.score}% fit
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 space-y-3 p-3 text-xs" align="start">
        <p className="text-muted-foreground">Skills from the role and notes found in the attached resume. Checked offline, no AI.</p>
        {[["In your resume", fit.matched, "border-emerald-400/40 text-emerald-300"], ["Missing", fit.missing, "border-red-400/40 text-red-300"]].map(
          ([label, list, cls]) =>
            list.length > 0 && (
              <div key={label}>
                <p className="label mb-1.5">
                  {label} · {list.length}
                </p>
                <div className="flex flex-wrap gap-1">
                  {list.map((k) => (
                    <span key={k} className={cn("border px-1.5 py-0.5", cls)}>
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )
        )}
      </PopoverContent>
    </Popover>
  );
}

const when = (inDays) => (inDays < 0 ? `${-inDays}d overdue` : inDays === 0 ? "today" : inDays === 1 ? "tomorrow" : `in ${inDays}d`);
const dueTone = (inDays) => (inDays < 0 ? "text-red-400" : inDays === 0 ? "text-amber-400" : "text-muted-foreground");
const DueIcon = ({ kind, className }) => (kind === "interview" ? <CalendarClock className={className} /> : <BellRing className={className} />);
const dueLabel = (kind) => (kind === "interview" ? "Interview" : "Follow up");

// Interview / follow-up dates on a card; overdue and today are highlighted
function DueChips({ app }) {
  const rows = upcoming([app], new Date(), 365);
  if (!rows.length) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {rows.map((r) => (
        <span key={r.kind} className={cn("inline-flex items-center gap-1", dueTone(r.inDays))}>
          <DueIcon kind={r.kind} className="h-3 w-3" /> {dueLabel(r.kind)} {fmt(r.date)}
          {r.inDays <= 1 && ` · ${when(r.inDays)}`}
        </span>
      ))}
    </div>
  );
}

// "This week": overdue follow-ups + interviews and follow-ups in the next 7 days
function Upcoming({ apps, onOpen }) {
  const rows = upcoming(apps);
  if (!rows.length) return null;
  return (
    <section aria-label="This week" className="mb-6 border border-border">
      <h2 className="label border-b border-border px-4 py-2.5 text-foreground">This week · {rows.length}</h2>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.app.id + r.kind}>
            <button
              type="button"
              onClick={() => onOpen(r.app)}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/[0.03]"
            >
              <DueIcon kind={r.kind} className="h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">
                {dueLabel(r.kind)} — <span className="font-medium">{r.app.company}</span>
                <span className="text-muted-foreground"> · {r.app.role}</span>
              </span>
              <span className={cn("shrink-0 font-mono text-xs", dueTone(r.inDays))}>
                {fmt(r.date)} · {when(r.inDays)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function downloadCsv(apps) {
  const url = URL.createObjectURL(new Blob([toCsvBytes(apps)], { type: "text/csv;charset=utf-16le" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `applications-${format(new Date(), "yyyy-MM-dd")}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}
