"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { addDays, dateAtNoon, todayInDhaka } from "@/lib/dhaka-date";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

// Players can pick today up to 13 days ahead (the server's BOOKING_WINDOW_DAYS).
const LAST_DAY_OFFSET = 13;

// "2026-12-04" <-> a local Date for the calendar. Only the day matters, so
// local midnight is fine; the strings stay the Dhaka business dates the API uses.
const toDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y as number, (m as number) - 1, d);
};
const toKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

// Our own calendar instead of the browser's date popup, so it matches the site
// (font, colours, dark mode). `children` is the button that opens it.
// value "" = any day.
export function DatePicker({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (date: string) => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pick = (date: string) => {
    onChange(date);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        {/* Rendered only while open, in the browser, so "today" is never a
            stale build-time date. */}
        <BookableCalendar value={value} onPick={pick} />
      </PopoverContent>
    </Popover>
  );
}

function BookableCalendar({
  value,
  onPick,
}: {
  value: string;
  onPick: (date: string) => void;
}) {
  const first = toDate(todayInDhaka());
  const last = toDate(addDays(todayInDhaka(), LAST_DAY_OFFSET));

  return (
    <div className="flex flex-col">
      <Calendar
        mode="single"
        selected={value ? toDate(value) : undefined}
        onSelect={(date) => onPick(date ? toKey(date) : "")}
        defaultMonth={value ? toDate(value) : first}
        startMonth={first}
        endMonth={last}
        disabled={[{ before: first }, { after: last }]}
        className="p-3 [--cell-size:--spacing(10)]"
      />
      <div className="flex items-center justify-between gap-4 border-t px-3 py-2">
        <p className="text-xs text-muted-foreground">
          Book up to 2 weeks ahead
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!value}
          onClick={() => onPick("")}
        >
          Any day
        </Button>
      </div>
    </div>
  );
}

// A field-style button for forms (phone search sheet, venue filters).
export function DateFieldButton({
  id,
  value,
  className,
  ...props
}: React.ComponentProps<"button"> & { value: string }) {
  return (
    <Button
      id={id}
      type="button"
      variant="outline"
      className={cn("w-full justify-start font-normal", className)}
      {...props}
    >
      <CalendarIcon data-icon="inline-start" />
      <span className={value ? undefined : "text-muted-foreground"}>
        {value ? formatDate(dateAtNoon(value)) : "Any day"}
      </span>
    </Button>
  );
}
