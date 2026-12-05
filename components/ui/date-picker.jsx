"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// shadcn date picker that works inside plain <form>s: the value is posted
// through a hidden input as "yyyy-MM-dd" (same as <input type="date">).
export function DatePicker({ name, defaultValue, placeholder = "Pick a date", className }) {
  const [date, setDate] = useState(defaultValue ? parseISO(defaultValue) : undefined); // local midnight, no TZ shift
  const [open, setOpen] = useState(false);

  const pick = (d) => {
    setDate(d);
    setOpen(false);
  };

  return (
    <>
      <input type="hidden" name={name} value={date ? format(date, "yyyy-MM-dd") : ""} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn("h-9 w-full justify-start px-3 font-normal shadow-none", !date && "text-muted-foreground", className)}
          >
            <CalendarIcon className="h-4 w-4 opacity-60" />
            {date ? format(date, "d MMM yyyy") : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" selected={date} onSelect={pick} defaultMonth={date} autoFocus />
          <div className="flex justify-between border-t border-border px-3 py-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => pick(undefined)}>
              Clear
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => pick(new Date())}>
              Today
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
