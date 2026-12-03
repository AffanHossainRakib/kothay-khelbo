"use client";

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

const ALL = "all";
const STATUSES = [
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PENDING_PAYMENT", label: "Pending payment" },
  { value: "COMPLETED", label: "Completed" },
  { value: "NO_SHOW", label: "No-show" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "EXPIRED", label: "Expired" },
];

// Date, venue and status filters; each change goes straight to the URL.
export function BookingFilters({
  venues,
  params,
  onChange,
}: {
  venues: { id: string; name: string }[];
  params: URLSearchParams;
  onChange: (patch: Record<string, string>) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-date">Date</Label>
        <Input
          id="filter-date"
          type="date"
          className="h-10 w-44"
          value={params.get("date") ?? ""}
          onChange={(e) => onChange({ date: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-venue">Venue</Label>
        <Select
          value={params.get("venueId") ?? ALL}
          onValueChange={(v) => onChange({ venueId: v === ALL ? "" : v })}
        >
          <SelectTrigger id="filter-venue" className="h-10 w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All venues</SelectItem>
            {venues.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-status">Status</Label>
        <Select
          value={params.get("status") ?? ALL}
          onValueChange={(v) => onChange({ status: v === ALL ? "" : v })}
        >
          <SelectTrigger id="filter-status" className="h-10 w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Any status</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {(params.get("date") ||
        params.get("venueId") ||
        params.get("status")) && (
        <Button
          variant="ghost"
          className="h-10"
          onClick={() => onChange({ date: "", venueId: "", status: "" })}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
