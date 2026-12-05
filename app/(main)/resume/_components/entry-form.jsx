// app/resume/_components/entry-form.jsx
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MonthPicker } from "@/components/ui/month-picker";
import { entrySchema } from "@/app/lib/schema";
import { Sparkles, PlusCircle, X, Loader2, Check, ChevronUp, ChevronDown } from "lucide-react";
import { improveWithAI } from "@/actions/resume";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";

const formatDisplayDate = (dateString) => {
  if (!dateString) return "";
  const date = parse(dateString, "yyyy-MM", new Date());
  return format(date, "MMM yyyy");
};

export function EntryForm({ type, entries, onChange }) {
  const [isAdding, setIsAdding] = useState(false);

  const {
    register,
    handleSubmit: handleValidation,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      title: "",
      organization: "",
      startDate: "",
      endDate: "",
      location: "",
      description: "",
      current: false,
    },
  });

  const current = watch("current");

  const handleAdd = handleValidation((data) => {
    const formattedEntry = {
      ...data,
      startDate: formatDisplayDate(data.startDate),
      endDate: data.current ? "" : formatDisplayDate(data.endDate),
    };

    onChange([...entries, formattedEntry]);

    reset();
    setIsAdding(false);
  });

  const handleDelete = (index) => {
    const newEntries = entries.filter((_, i) => i !== index);
    onChange(newEntries);
  };

  const {
    loading: isImproving,
    fn: improveWithAIFn,
    data: improvedContent,
  } = useFetch(improveWithAI);

  // Add this effect to handle the improvement result
  useEffect(() => {
    if (improvedContent && !isImproving) {
      setValue("description", improvedContent);
      toast.success("Description improved successfully!");
    }
  }, [improvedContent, isImproving, setValue]); // errors are already toasted by useFetch

  // Replace handleImproveDescription with this
  const handleImproveDescription = async () => {
    const description = watch("description");
    if (!description) {
      toast.error("Please enter a description first");
      return;
    }

    await improveWithAIFn({
      current: description,
      type: type.toLowerCase(), // 'experience', 'education', or 'project'
    });
  };

  const cancel = () => {
    reset();
    setIsAdding(false);
  };
  const err = (e) => e && <p className="text-sm text-destructive">{e.message}</p>;

  // same box style as the Certifications/Passions/Strengths blocks
  return (
    <div className="space-y-3">
      {entries.map((item, index) => (
        <div key={index} className="flex items-start gap-2 border border-border p-3">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-medium">
              {item.title} @ {item.organization}
              {item.location && <span className="ml-2 font-normal text-muted-foreground">· {item.location}</span>}
            </p>
            <p className="text-sm text-muted-foreground">
              {item.startDate} - {item.current ? "Present" : item.endDate}
            </p>
            {item.description && <p className="whitespace-pre-wrap text-sm">{item.description}</p>}
          </div>
          <MoveButtons
            index={index}
            count={entries.length}
            label={type.toLowerCase()}
            onMove={(to) => {
              const next = [...entries];
              next.splice(to, 0, next.splice(index, 1)[0]);
              onChange(next);
            }}
          />
          <Button variant="ghost" size="icon" type="button" onClick={() => handleDelete(index)} aria-label={`Remove ${type.toLowerCase()} ${index + 1}`}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}

      {isAdding && (
        <div className="grid gap-2 border border-border p-3 md:grid-cols-2">
          <div className="flex items-center justify-between md:col-span-2">
            <p className="text-sm font-medium">Add {type.toLowerCase()}</p>
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={cancel} aria-label="Cancel">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-1">
            <Input placeholder="Title/Position" aria-label="Title/Position" {...register("title")} />
            {err(errors.title)}
          </div>
          <div className="space-y-1">
            <Input placeholder="Organization/Company" aria-label="Organization/Company" {...register("organization")} />
            {err(errors.organization)}
          </div>
          <Input
            placeholder="Location (optional), e.g. Kyiv, Ukraine"
            aria-label="Location"
            className="md:col-span-2"
            {...register("location")}
          />
          <div className="space-y-1">
            <MonthPicker
              aria-label="Start date"
              placeholder="Start date"
              value={watch("startDate")}
              onChange={(v) => setValue("startDate", v, { shouldValidate: true })}
            />
            {err(errors.startDate)}
          </div>
          <div className="space-y-1">
            <MonthPicker
              aria-label="End date"
              placeholder={current ? "Present" : "End date"}
              value={current ? "" : watch("endDate")}
              disabled={current}
              onChange={(v) => setValue("endDate", v, { shouldValidate: true })}
            />
            {err(errors.endDate)}
          </div>
          <label className="flex w-fit cursor-pointer items-center gap-2 py-1 text-sm md:col-span-2">
            <span className="relative grid h-4 w-4 place-items-center">
              <input
                type="checkbox"
                className="peer absolute inset-0 cursor-pointer appearance-none border border-input bg-transparent transition-colors checked:border-foreground checked:bg-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              {...register("current")}
              onChange={(e) => {
                setValue("current", e.target.checked);
                  if (e.target.checked) setValue("endDate", "");
                }}
              />
              <Check className="pointer-events-none relative h-3 w-3 text-background opacity-0 peer-checked:opacity-100" />
            </span>
            Current {type.toLowerCase()}
          </label>
          <div className="space-y-1 md:col-span-2">
            <Textarea
              placeholder={`Description of your ${type.toLowerCase()}. Start lines with "-" for bullet points.`}
              aria-label="Description"
              className="min-h-28"
              {...register("description")}
            />
            {err(errors.description)}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleImproveDescription}
              disabled={isImproving || !watch("description")}
            >
              {isImproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {isImproving ? "Improving..." : "Improve with AI"}
            </Button>
            <Button type="button" variant="outline" onClick={handleAdd}>
              <PlusCircle className="h-4 w-4" /> Save {type.toLowerCase()}
            </Button>
          </div>
        </div>
      )}

      {!isAdding && (
        <Button
          type="button" // inside the resume <form>: without this it submitted (saved) the resume
          className="w-full"
          variant="outline"
          onClick={() => setIsAdding(true)}
        >
          <PlusCircle className="h-4 w-4" /> Add {type.toLowerCase()}
        </Button>
      )}
    </div>
  );
}
// Up/down reordering for resume list items (buttons, so it works by keyboard and touch)
export function MoveButtons({ index, count, label, onMove }) {
  if (count < 2) return null;
  return (
    <div className="flex">
      <Button type="button" variant="ghost" size="icon" className="h-7 w-7" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`Move ${label} ${index + 1} up`}>
        <ChevronUp className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className="h-7 w-7" disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label={`Move ${label} ${index + 1} down`}>
        <ChevronDown className="h-4 w-4" />
      </Button>
    </div>
  );
}
