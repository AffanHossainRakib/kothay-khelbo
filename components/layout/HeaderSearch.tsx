"use client";

import { SearchIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate } from "@/lib/format";
import { parseVenueSearch, venueSearchQuery } from "@/lib/schemas/venue";
import { cn } from "@/lib/utils";
import type { Area, Sport } from "@/types/venue";

const ANY = "any";
type Lists = { areas: Area[]; sports: Sport[] };
type Values = { area: string; sport: string; date: string };

// The header's segmented search (Where, Sport, When) → /venues?area=…&sport=…&date=…
// Desktop: one pill. Phones: a pill that opens the same three fields in a
// bottom sheet. On /venues it starts from the URL's first area and sport.
export function HeaderSearch(lists: Lists) {
  const params = useSearchParams();
  const s = parseVenueSearch(Object.fromEntries(params));
  const initial = {
    area: s.area[0] ?? ANY,
    sport: s.sport[0] ?? ANY,
    date: s.date ?? "",
  };
  // A new key when the URL changes, so the fields show what was applied.
  return (
    <HeaderSearchForm
      key={`${initial.area}|${initial.sport}|${initial.date}`}
      initial={initial}
      {...lists}
    />
  );
}

// Same form without the URL: the Suspense fallback and prerendered shell.
export function HeaderSearchForm({
  initial = { area: ANY, sport: ANY, date: "" },
  areas,
  sports,
}: Lists & { initial?: Values }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<Values>) => setV((old) => ({ ...old, ...patch }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    const q = venueSearchQuery({
      area: v.area === ANY ? [] : [v.area],
      sport: v.sport === ANY ? [] : [v.sport],
      date: v.date || undefined,
    });
    router.push(q ? `/venues?${q}` : "/venues");
  };

  const areaName = areas.find((a) => a.slug === v.area)?.name;
  const sportName = sports.find((x) => x.slug === v.sport)?.name;
  const summary = [
    areaName ?? "Any area",
    sportName ?? "Any sport",
    v.date ? formatDate(dateAtNoon(v.date)) : "Any day",
  ].join(" · ");

  return (
    <>
      {/* Desktop pill */}
      <search className="hidden lg:block">
        <form
          aria-label="Find a venue"
          onSubmit={submit}
          className="grid w-[min(720px,52vw)] grid-cols-[1.1fr_1fr_1fr_auto] items-center rounded-full border border-input bg-background p-1.5 shadow-float"
        >
          <Segment label="Where" divider>
            <PlainSelect
              label="Where, area"
              value={v.area}
              onChange={(area) => set({ area })}
              anyLabel="Any area"
              items={areas}
            />
          </Segment>
          <Segment label="Sport" divider>
            <PlainSelect
              label="Sport"
              value={v.sport}
              onChange={(sport) => set({ sport })}
              anyLabel="Any sport"
              items={sports}
            />
          </Segment>
          <Segment label="When">
            <span
              aria-hidden
              className="truncate text-sm text-muted-foreground"
            >
              {v.date ? formatDate(dateAtNoon(v.date)) : "Any day"}
            </span>
            {/* The native date input covers the segment, invisible, so the
                browser's own picker opens on click and typing still works.
                No min/max: this renders at build time, so "today" would be
                stale. The API checks the date. */}
            <input
              type="date"
              aria-label="When, date (optional)"
              value={v.date}
              onChange={(e) => set({ date: e.target.value })}
              onClick={(e) => e.currentTarget.showPicker?.()}
              className="absolute inset-0 cursor-pointer rounded-full opacity-0"
            />
          </Segment>
          <Button
            type="submit"
            size="icon-lg"
            className="rounded-full"
            aria-label="Search venues"
          >
            <SearchIcon className="size-[18px]" strokeWidth={3} />
          </Button>
        </form>
      </search>

      {/* Phone pill + sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-full border border-input bg-background py-2 pr-4 pl-4 text-left shadow-float outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
          >
            <SearchIcon aria-hidden className="size-5 shrink-0" />
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-semibold">
                Where do you want to play?
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {summary}
              </span>
            </span>
          </button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>Find a venue</SheetTitle>
            <SheetDescription>
              Pick an area, a sport and a day, or leave any of them open.
            </SheetDescription>
          </SheetHeader>
          <search className="px-4 pb-6">
            <form
              aria-label="Find a venue"
              onSubmit={submit}
              className="flex flex-col gap-4"
            >
              <Field id="hs-area" label="Where">
                <FieldSelect
                  id="hs-area"
                  value={v.area}
                  onChange={(area) => set({ area })}
                  anyLabel="Any area"
                  items={areas}
                />
              </Field>
              <Field id="hs-sport" label="Sport">
                <FieldSelect
                  id="hs-sport"
                  value={v.sport}
                  onChange={(sport) => set({ sport })}
                  anyLabel="Any sport"
                  items={sports}
                />
              </Field>
              <Field id="hs-date" label="When (optional)">
                <Input
                  id="hs-date"
                  type="date"
                  value={v.date}
                  onChange={(e) => set({ date: e.target.value })}
                  className="h-12"
                />
              </Field>
              <Button type="submit" size="lg" className="mt-2 w-full">
                <SearchIcon data-icon="inline-start" />
                Search venues
              </Button>
            </form>
          </search>
        </SheetContent>
      </Sheet>
    </>
  );
}

function Segment({
  label,
  divider = false,
  children,
}: {
  label: string;
  divider?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-col rounded-full px-6 py-1.5 transition-colors hover:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring",
        divider &&
          "after:absolute after:top-1/4 after:right-0 after:h-1/2 after:w-px after:bg-border",
      )}
    >
      <span aria-hidden className="text-xs font-bold">
        {label}
      </span>
      {children}
    </div>
  );
}

type SelectProps = {
  value: string;
  onChange: (v: string) => void;
  anyLabel: string;
  items: { slug: string; name: string }[];
};

function Options({ anyLabel, items }: Pick<SelectProps, "anyLabel" | "items">) {
  return (
    <SelectContent>
      <SelectItem value={ANY}>{anyLabel}</SelectItem>
      {items.map((i) => (
        <SelectItem key={i.slug} value={i.slug}>
          {i.name}
        </SelectItem>
      ))}
    </SelectContent>
  );
}

// A select with no box of its own: the segment around it is the control.
function PlainSelect({
  label,
  value,
  onChange,
  ...opts
}: SelectProps & { label: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        className="h-auto w-full border-0 bg-transparent p-0 text-muted-foreground data-[size=default]:h-5 shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent [&>svg]:hidden"
      >
        <SelectValue />
      </SelectTrigger>
      <Options {...opts} />
    </Select>
  );
}

function FieldSelect({
  id,
  value,
  onChange,
  ...opts
}: SelectProps & { id: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="h-12 w-full">
        <SelectValue />
      </SelectTrigger>
      <Options {...opts} />
    </Select>
  );
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="font-semibold">
        {label}
      </Label>
      {children}
    </div>
  );
}
