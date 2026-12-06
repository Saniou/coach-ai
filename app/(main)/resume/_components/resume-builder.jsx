"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, Download, FileText, Loader2, Pipette, Plus, RotateCcw, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import ResumeDocument from "@/components/resume-document";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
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
import { deleteResume, duplicateResume, saveResume } from "@/actions/resume";
import { useFormStatus } from "react-dom";
import ShareButton from "./share-button";
import FitWidth from "@/components/fit-width";
import {
  RESUME_TEMPLATES,
  SAMPLE_RESUME,
  cleanTheme,
  getTemplate,
  hasContent,
  resolveTheme,
  templateOrDefault,
} from "@/lib/resume-templates";
import { EntryForm, MoveButtons } from "./entry-form";
import AtsPanel from "./ats-panel";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";
import { cn } from "@/lib/utils";

const EMPTY = {
  contactInfo: {}, summary: "", skills: "", experience: [], education: [], projects: [],
  certifications: [], strengths: [], passions: [],
};

const highlightsMd = (items, title) => {
  const list = (items ?? []).filter((h) => h.title?.trim());
  if (!list.length) return "";
  const lines = list.map(
    (h) => `- **${h.title}**${h.organization ? ` — ${h.organization}` : ""}${h.description ? `: ${h.description}` : ""}`
  );
  return [`## ${title}`, "", ...lines].join("\n");
};
const NO_THEME = { colors: {}, options: {} };

// Plain markdown copy of the resume, stored alongside the structured data.
function toMarkdown(d) {
  const c = d.contactInfo ?? {};
  const contact = [c.email, c.mobile, c.location, c.linkedin, c.twitter].filter(Boolean).join(" | ");
  return [
    c.name && `# ${c.name}`,
    c.headline,
    contact,
    d.summary && `## Summary\n\n${d.summary}`,
    d.skills && `## Skills\n\n${d.skills}`,
    entriesToMarkdown(d.experience, "Experience"),
    entriesToMarkdown(d.education, "Education"),
    entriesToMarkdown(d.projects, "Projects"),
    highlightsMd(d.certifications, "Certifications"),
    highlightsMd(d.strengths, "Strengths"),
    highlightsMd(d.passions, "Passions"),
  ]
    .filter(Boolean)
    .join("\n\n");
}

// copies the last saved version; inside a <form action> so the redirect just works
function DuplicateButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="ghost" size="icon" disabled={pending} aria-label="Duplicate resume" title="Duplicate (last saved version)">
      {pending ? <Loader2 className="animate-spin" /> : <Copy />}
    </Button>
  );
}

function Section({ title, children }) {
  return (
    <section className="glass space-y-4 p-5">
      <h3 className="font-display text-lg">{title}</h3>
      {children}
    </section>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      {children}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
    </div>
  );
}

// Optional list of { title, organization?, description? } rows (certifications, strengths, passions)
function HighlightList({ control, register, name, item, issuer }) {
  const { fields, append, remove, move } = useFieldArray({ control, name });
  return (
    <div className="space-y-3">
      {fields.map((f, i) => (
        <div key={f.id} className="grid gap-2 border border-border p-3 md:grid-cols-2">
          <div className="flex items-center justify-between md:col-span-2">
            <p className="mr-auto text-sm font-medium">
              {item} {i + 1}
            </p>
            <MoveButtons index={i} count={fields.length} label={item.toLowerCase()} onMove={(to) => move(i, to)} />
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(i)} aria-label={`Remove ${item.toLowerCase()} ${i + 1}`}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <Input
            {...register(`${name}.${i}.title`)}
            placeholder={`${item} title`}
            aria-label={`${item} ${i + 1} title`}
            className={issuer ? undefined : "md:col-span-2"}
          />
          {issuer && <Input {...register(`${name}.${i}.organization`)} placeholder={issuer} aria-label={`${item} ${i + 1} ${issuer}`} />}
          <Textarea
            {...register(`${name}.${i}.description`)}
            placeholder="Short description (optional)"
            aria-label={`${item} ${i + 1} description`}
            className="min-h-16 md:col-span-2"
          />
        </div>
      ))}
      <Button type="button" variant="outline" className="w-full" onClick={() => append({ title: "", organization: "", description: "" })}>
        <Plus /> Add {item.toLowerCase()}
      </Button>
    </div>
  );
}

export default function ResumeBuilder({ resume }) {
  const router = useRouter();
  const { user } = useUser();
  const [title, setTitle] = useState(resume.title);
  // template + overrides; nothing chosen = template defaults
  const [template, setTemplate] = useState(templateOrDefault(resume.template));
  const [theme, setTheme] = useState(cleanTheme(resume.template, resume.theme));
  const [tab, setTab] = useState(hasContent(resume.data) ? "design" : "edit");
  const [deleting, setDeleting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const {
    control,
    register,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: { ...EMPTY, ...resume.data, contactInfo: { ...resume.data?.contactInfo } },
  });

  const { loading: isSaving, fn: saveResumeFn, data: saveResult } = useFetch(saveResume);

  useEffect(() => {
    if (saveResult && !isSaving) toast.success("Resume saved");
  }, [saveResult, isSaving]); // errors are already toasted by useFetch

  const values = watch();
  const data = {
    ...values,
    contactInfo: { ...values.contactInfo, name: values.contactInfo?.name || user?.fullName || "" },
  };
  const filled = hasContent(data);
  const legacy = !filled && resume.content ? resume.content : undefined; // old markdown-only resumes
  const tpl = getTemplate(template);
  const resolved = resolveTheme(template, theme);

  const pickTemplate = (id) => {
    setTemplate(id);
    setTheme(NO_THEME); // colour slots differ per template
  };
  const setColor = (key, value) => setTheme((t) => ({ ...t, colors: { ...t.colors, [key]: value } }));
  const setOption = (key, value) => setTheme((t) => ({ ...t, options: { ...t.options, [key]: value } }));

  const onSubmit = async () => {
    if (!filled) {
      toast.error("Nothing to save yet — fill in the form first");
      return;
    }
    await saveResumeFn(resume.id, { content: toMarkdown(data), title, template, theme, data });
  };

  const onDelete = async () => {
    setDeleting(true);
    try {
      await deleteResume(resume.id);
      toast.success("Resume deleted");
      router.push("/resume");
    } catch {
      toast.error("Failed to delete resume");
      setDeleting(false);
    }
  };

  const fileBase = () => title.trim().replace(/[^\p{L}\p{N}]+/gu, "-") || "resume";

  // Word export: one clean column in the template's colours (lib/resume-docx.js)
  const [isDocx, setIsDocx] = useState(false);
  const downloadDocx = async () => {
    setIsDocx(true);
    try {
      const { resumeToDocx } = await import("@/lib/resume-docx");
      const blob = await resumeToDocx(data, template, theme);
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${fileBase()}.docx` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000); // revoking at once can cancel the download
    } catch (error) {
      console.error("DOCX generation error:", error);
      toast.error("Failed to generate Word document");
    } finally {
      setIsDocx(false);
    }
  };

  const generatePDF = async () => {
    setIsGenerating(true);
    let fixStyle;
    try {
      const html2pdf = (await import("html2pdf.js/dist/html2pdf.min.js")).default;
      // html2canvas measures text baselines with an <img>; Tailwind's preflight
      // `img { display:block }` breaks that and shifts all text down in the PDF.
      fixStyle = Object.assign(document.createElement("style"), { textContent: "img{display:inline-block!important}" });
      document.head.append(fixStyle);
      await html2pdf()
        .set({
          margin: 0, // templates carry their own page padding / full-bleed bands
          filename: `${fileBase()}.pdf`,
          pagebreak: { mode: ["css"], avoid: ".break-inside-avoid" },
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: "px", format: [794, 1123], orientation: "portrait", hotfixes: ["px_scaling"] },
        })
        .from(document.getElementById("resume-pdf"))
        .save();
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF");
    } finally {
      fixStyle?.remove();
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        back={{ href: "/resume", label: "All resumes" }}
        eyebrow={`${tpl.name} template`}
        title={title || "Untitled resume"}
        description="Fill in the form — AI can polish any entry. Choose a design, colours and elements in the Design tab."
        actions={
          <>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Delete resume" className="text-muted-foreground hover:text-destructive">
                  <Trash2 />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete “{title}”?</AlertDialogTitle>
                  <AlertDialogDescription>This resume will be permanently removed.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onDelete}
                    disabled={deleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deleting && <Loader2 className="animate-spin" />} Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button variant="outline" onClick={onSubmit} disabled={isSaving}>
              {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
              {isSaving ? "Saving…" : "Save"}
            </Button>
            <form action={duplicateResume.bind(null, resume.id)}>
              <DuplicateButton />
            </form>
            <ShareButton resumeId={resume.id} initialShareId={resume.shareId} />
            <Button variant="outline" onClick={downloadDocx} disabled={isDocx || !filled}>
              {isDocx ? <Loader2 className="animate-spin" /> : <FileText />}
              Word
            </Button>
            <Button onClick={generatePDF} disabled={isGenerating || (!filled && !legacy)}>
              {isGenerating ? <Loader2 className="animate-spin" /> : <Download />}
              {isGenerating ? "Generating…" : "PDF"}
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="resume-title" className="label shrink-0">Resume name</label>
        <Input
          id="resume-title"
          value={title}
          maxLength={80}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Frontend — Fintech"
          className="sm:max-w-sm"
        />
      </div>

      {legacy && (
        <p className="border border-border p-3 text-sm text-muted-foreground">
          This resume was made with the old markdown editor. Fill in the form to use the new templates — the old text stays until you save.
        </p>
      )}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-11 p-1">
          <TabsTrigger value="edit" className="px-4">Content</TabsTrigger>
          <TabsTrigger value="design" className="px-4">Design</TabsTrigger>
          <TabsTrigger value="ats" className="px-4">ATS check</TabsTrigger>
        </TabsList>

        <TabsContent value="ats">
          <AtsPanel resumeId={resume.id} content={filled ? toMarkdown(data) : legacy ?? ""} saved={resume.feedback} />
        </TabsContent>

        <TabsContent value="edit">
          <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="mt-4 space-y-4">
            <Section title="Personal details">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Full name">
                  <Input {...register("contactInfo.name")} placeholder={user?.fullName || "Your name"} />
                </Field>
                <Field label="Headline">
                  <Input {...register("contactInfo.headline")} placeholder="Senior Frontend Engineer | React" />
                </Field>
                <Field label="Email" error={errors.contactInfo?.email}>
                  <Input {...register("contactInfo.email")} type="email" placeholder="your@email.com" />
                </Field>
                <Field label="Phone">
                  <Input {...register("contactInfo.mobile")} type="tel" placeholder="+380 67 000 0000" />
                </Field>
                <Field label="Location">
                  <Input {...register("contactInfo.location")} placeholder="Kyiv, Ukraine" />
                </Field>
                <Field label="LinkedIn URL">
                  <Input {...register("contactInfo.linkedin")} type="url" placeholder="https://linkedin.com/in/your-profile" />
                </Field>
                <Field label="Twitter / X URL">
                  <Input {...register("contactInfo.twitter")} type="url" placeholder="https://x.com/your-handle" />
                </Field>
              </div>
            </Section>

            <Section title="Professional summary">
              <Textarea {...register("summary")} className="min-h-32" placeholder="Write a compelling professional summary..." />
            </Section>

            <Section title="Skills">
              <Textarea {...register("skills")} className="min-h-24" placeholder="React, TypeScript, Node.js, ... (comma separated)" />
            </Section>

            {[
              ["experience", "Work experience", "Experience"],
              ["education", "Education", "Education"],
              ["projects", "Projects", "Project"],
            ].map(([name, heading, type]) => (
              <Section key={name} title={heading}>
                <Controller
                  name={name}
                  control={control}
                  render={({ field }) => <EntryForm type={type} entries={field.value} onChange={field.onChange} />}
                />
              </Section>
            ))}

            {[
              ["certifications", "Certifications", "Certification", "Issuer (e.g. Coursera)"],
              ["strengths", "Strengths", "Strength"],
              ["passions", "Passions", "Passion"],
            ].map(([name, heading, item, issuer]) => (
              <Section key={name} title={<>{heading} <span className="label ml-2">optional</span></>}>
                <HighlightList control={control} register={register} name={name} item={item} issuer={issuer} />
              </Section>
            ))}
          </form>
        </TabsContent>

        <TabsContent value="design" className="mt-4 space-y-6">
          {/* 1. template — live mini-previews of this resume */}
          <div role="radiogroup" aria-label="Resume template" className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
            {RESUME_TEMPLATES.map((t) => {
              const active = t.id === template;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => pickTemplate(t.id)}
                  className={cn(
                    "w-[168px] shrink-0 border p-2 text-left transition-colors",
                    active ? "border-foreground bg-white/[0.04]" : "border-border hover:border-muted-foreground"
                  )}
                >
                  <div className="relative h-[214px] overflow-hidden bg-white">
                    <ResumeDocument
                      data={filled ? data : SAMPLE_RESUME}
                      template={t.id}
                      theme={active ? theme : NO_THEME}
                      className="pointer-events-none absolute left-0 top-0 origin-top-left scale-[0.1915]"
                    />
                    {active && (
                      <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center bg-foreground text-background">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.note}</p>
                </button>
              );
            })}
          </div>

          {/* 2. per-template colours + unique elements (all optional) */}
          <div className="glass grid gap-6 p-5 md:grid-cols-2">
            {Object.entries(tpl.colors).map(([key, def]) => {
              const current = resolved.colors[key];
              return (
                <fieldset key={key}>
                  <legend className="label mb-2">{def.label}</legend>
                  <div className="flex flex-wrap items-center gap-2">
                    {def.swatches.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`${def.label} ${c}`}
                        aria-pressed={c === current}
                        onClick={() => setColor(key, c)}
                        className={cn(
                          "h-7 w-7 border border-white/15 transition-transform hover:scale-110",
                          c === current && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                        )}
                        style={{ background: c }}
                      />
                    ))}
                    <label
                      title="Custom colour"
                      className="relative grid h-7 w-7 cursor-pointer place-items-center border border-dashed border-white/40 text-muted-foreground hover:text-foreground"
                    >
                      <Pipette className="h-3.5 w-3.5" />
                      <input
                        type="color"
                        aria-label={`Custom ${def.label.toLowerCase()} colour`}
                        value={current}
                        onChange={(e) => setColor(key, e.target.value)}
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                    </label>
                  </div>
                </fieldset>
              );
            })}

            {Object.entries(tpl.options).map(([key, def]) => (
              <fieldset key={key}>
                <legend className="label mb-2">{def.label}</legend>
                <div role="radiogroup" aria-label={def.label} className="inline-flex border border-border">
                  {Object.entries(def.choices).map(([value, label]) => {
                    const active = resolved.options[key] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setOption(key, value)}
                        className={cn(
                          "px-3 py-1.5 text-sm transition-colors",
                          active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="md:col-span-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setTheme(NO_THEME)}>
                <RotateCcw /> Reset to template defaults
              </Button>
            </div>
          </div>

          {/* 3. full-size preview */}
          <div className="border border-border bg-white/[0.02] p-3 md:p-8">
            {!filled && !legacy && <p className="label mb-3 text-center">Sample content — fill in the form to see yours</p>}
            <FitWidth width={794}>
              <ResumeDocument
                data={filled ? data : legacy ? null : SAMPLE_RESUME}
                legacyContent={legacy}
                template={template}
                theme={theme}
                className="shadow-2xl"
              />
            </FitWidth>
          </div>
        </TabsContent>
      </Tabs>

      {/* PDF source: outside the tabs so it exists whichever tab is open */}
      <div className="hidden">
        <ResumeDocument id="resume-pdf" data={filled ? data : null} legacyContent={legacy} template={template} theme={theme} />
      </div>
    </div>
  );
}
