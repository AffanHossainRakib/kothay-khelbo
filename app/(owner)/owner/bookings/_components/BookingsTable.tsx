"use client";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dateAtNoon, slotStart } from "@/lib/dhaka-date";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import type { BookingStatus, OwnerBooking } from "@/types/booking";

// Scrolls sideways inside its own box on phones, never the whole page.
export function BookingsTable({
  bookings,
  busyId,
  onMark,
}: {
  bookings: OwnerBooking[];
  busyId?: string;
  onMark: (id: string, status: BookingStatus) => void;
}) {
  const now = Date.now();
  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Venue and field</TableHead>
            <TableHead>Player</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((b) => {
            const started = slotStart(b.date, b.startHour).getTime() <= now;
            const canMark = b.status === "CONFIRMED" && started;
            const player = b.player.profile;
            return (
              <TableRow key={b.id}>
                <TableCell className="whitespace-nowrap tabular-nums">
                  <div>{formatDate(dateAtNoon(b.date))}</div>
                  <div className="text-muted-foreground">
                    {formatHourRange(b.startHour, b.hours)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{b.field.venue.name}</div>
                  <div className="text-muted-foreground">
                    {b.field.name} · {b.field.sport.name}
                  </div>
                </TableCell>
                <TableCell>
                  <div>{player?.name ?? b.player.email}</div>
                  {player?.phone && (
                    <a
                      href={`tel:${player.phone}`}
                      className="text-muted-foreground tabular-nums underline-offset-4 hover:underline"
                    >
                      {player.phone}
                    </a>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatMoney(b.amount)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={b.status} />
                </TableCell>
                <TableCell>
                  {canMark && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === b.id}
                        onClick={() => onMark(b.id, "COMPLETED")}
                      >
                        Played
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busyId === b.id}
                        onClick={() => onMark(b.id, "NO_SHOW")}
                      >
                        No-show
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
