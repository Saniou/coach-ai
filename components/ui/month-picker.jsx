"use client";

import { useState } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// shadcn-styled replacement for <input type="month">; value/onChange use "yyyy-MM"
export function MonthPicker({ value, onChange, disabled, placeholder = "Pick a month", className, "aria-label": ariaLabel }) {
  const [y, m] = value ? value.split("-").map(Number) : [];
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(y || new Date().getFullYear());

  const pick = (month) => {
    onChange(`${year}-${String(month + 1).padStart(2, "0")}`);
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setYear(y || new Date().getFullYear()); // reopen on the selected year
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn("h-9 w-full justify-start px-3 font-normal shadow-none", !value && "text-muted-foreground", className)}
        >
          <CalendarIcon className="h-4 w-4 opacity-60" />
          {value ? `${MONTHS[m - 1]} ${y}` : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="start">
        <div className="mb-3 flex items-center justify-between">
          <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => setYear((v) => v - 1)} aria-label="Previous year">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium">{year}</span>
          <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => setYear((v) => v + 1)} aria-label="Next year">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {MONTHS.map((label, i) => {
            const selected = y === year && m === i + 1;
            return (
              <Button
                key={label}
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={selected}
                onClick={() => pick(i)}
                className={cn("font-normal", selected && "bg-primary text-primary-foreground shadow-none hover:bg-primary hover:text-primary-foreground")}
              >
                {label}
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
