"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { DateStrip } from "@/components/shared/DateStrip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import { dateAtNoon, nextDays } from "@/lib/dhaka-date";
import { formatDate, formatHour, formatHourRange } from "@/lib/format";
import { type HourRange, inRange, toggleHour } from "@/lib/slot-selection";
import { cn } from "@/lib/utils";
import type { FieldSlots, SlotBlock } from "@/types/booking";
import type { VenueDetail } from "@/types/venue";

const REASONS = {
  MAINTENANCE: "Maintenance",
  OFFLINE_BOOKING: "Offline booking",
} as const;

// Take hours off sale (maintenance, or a booking taken by phone). Blocks use
// the same taken-hours table as bookings, so a blocked hour can't be booked
// and a booked hour can't be blocked.
export function BlocksTab({ venue }: { venue: VenueDetail }) {
  const queryClient = useQueryClient();
  const days = nextDays(14);
  const [fieldId, setFieldId] = useState(venue.fields[0]?.id ?? "");
  const [date, setDate] = useState(days[0] as string);
  const [range, setRange] = useState<HourRange>(null);
  const [reason, setReason] = useState<keyof typeof REASONS>("MAINTENANCE");
  const [note, setNote] = useState("");

  const slots = useQuery({
    queryKey: ["slots", fieldId, date],
    queryFn: () =>
      clientFetch<FieldSlots>(`/fields/${fieldId}/slots?date=${date}`).then(
        (r) => r.data,
      ),
    enabled: Boolean(fieldId),
  });
  const blocks = useQuery({
    queryKey: ["blocks", fieldId],
    queryFn: () =>
      clientFetch<SlotBlock[]>(`/fields/${fieldId}/blocks`).then((r) => r.data),
    enabled: Boolean(fieldId),
  });
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["slots", fieldId] });
    queryClient.invalidateQueries({ queryKey: ["blocks", fieldId] });
  };

  const create = useMutation({
    mutationFn: () =>
      clientFetch(`/fields/${fieldId}/blocks`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          date,
          startHour: range?.start,
          hours: range?.hours,
          reason,
          ...(note.trim() && { note: note.trim() }),
        }),
      }),
    onSuccess: () => {
      toast.success("Hours blocked");
      setRange(null);
      setNote("");
      refresh();
    },
    onError: (err) => {
      toast.error("Hours not blocked", { description: err.message });
      refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) =>
      clientFetch(`/blocks/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Hours unblocked");
      refresh();
    },
    onError: (err) =>
      toast.error("Not unblocked", { description: err.message }),
  });

  const pick = (next: { fieldId?: string; date?: string }) => {
    if (next.fieldId) setFieldId(next.fieldId);
    if (next.date) setDate(next.date);
    setRange(null);
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_1fr]">
      <section className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6">
        <fieldset className="flex flex-wrap gap-1.5">
          <legend className="sr-only">Field</legend>
          {venue.fields.map((f) => (
            <Button
              key={f.id}
              size="sm"
              variant={f.id === fieldId ? "secondary" : "outline"}
              aria-pressed={f.id === fieldId}
              onClick={() => pick({ fieldId: f.id })}
            >
              {f.name}
            </Button>
          ))}
        </fieldset>
        <DateStrip
          days={days}
          value={date}
          onChange={(d) => pick({ date: d })}
        />
        {slots.isPending ? (
          <Skeleton className="h-48 w-full" />
        ) : slots.isError ? (
          <p className="text-sm text-destructive">{slots.error.message}</p>
        ) : (
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {slots.data.slots.map((s) => {
              const free = s.status === "free";
              const picked = inRange(range, s.hour);
              return (
                <li key={s.hour}>
                  <button
                    type="button"
                    disabled={!free}
                    aria-pressed={picked}
                    aria-label={`${formatHourRange(s.hour, 1)}, ${s.status}`}
                    onClick={() => setRange((r) => toggleHour(r, s.hour, 24))}
                    className={cn(
                      "flex min-h-12 w-full flex-col items-center justify-center rounded-xl border border-input text-xs focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                      free && "hover:border-foreground",
                      picked &&
                        "border-primary bg-primary text-primary-foreground",
                      s.status === "blocked" &&
                        "border-dashed bg-muted/50 text-muted-foreground",
                      (s.status === "booked" || s.status === "held") &&
                        "bg-muted text-muted-foreground line-through",
                      s.status === "past" && "text-muted-foreground/60",
                    )}
                  >
                    <span className="font-bold tabular-nums">
                      {formatHour(s.hour)}
                    </span>
                    <span className="capitalize">{free ? "" : s.status}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          Click free hours next to each other to pick a block. Booked hours
          can't be blocked.
        </p>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6">
        <h2 className="font-semibold">Block selected hours</h2>
        <p className="text-sm tabular-nums" aria-live="polite">
          {range
            ? `${formatDate(dateAtNoon(date))} · ${formatHourRange(range.start, range.hours)}`
            : "No hours picked yet."}
        </p>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Reason</legend>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(REASONS).map(([value, label]) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={reason === value ? "secondary" : "outline"}
                aria-pressed={reason === value}
                onClick={() => setReason(value as keyof typeof REASONS)}
              >
                {label}
              </Button>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="block-note">Note (optional)</Label>
          <Input
            id="block-note"
            value={note}
            maxLength={100}
            autoComplete="off"
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              reason === "OFFLINE_BOOKING"
                ? "Customer name and phone…"
                : "Turf brushing…"
            }
          />
        </div>
        <Button
          disabled={!range || create.isPending}
          onClick={() => create.mutate()}
        >
          {create.isPending && <Spinner data-icon="inline-start" />}
          {range
            ? `Block ${range.hours} ${range.hours === 1 ? "hour" : "hours"}`
            : "Block hours"}
        </Button>

        <div className="flex flex-col gap-2 border-t pt-4">
          <h3 className="text-sm font-medium">Upcoming blocks on this field</h3>
          {blocks.isPending ? (
            <Skeleton className="h-16 w-full" />
          ) : !blocks.data?.length ? (
            <p className="text-sm text-muted-foreground">None.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {blocks.data.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="tabular-nums">
                    {formatDate(dateAtNoon(b.date))} ·{" "}
                    {formatHourRange(b.startHour, b.hours)} ·{" "}
                    {REASONS[b.reason]}
                    {b.note && (
                      <span className="text-muted-foreground"> · {b.note}</span>
                    )}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(b.id)}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
