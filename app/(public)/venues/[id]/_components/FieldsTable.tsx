import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/format";
import type { VenueField } from "@/types/venue";

// Fields with their regular and peak price per hour. The small ink dot is the
// one peak marker used everywhere (DESIGN.md).
export function FieldsTable({ fields }: { fields: VenueField[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border [&_th]:font-semibold [&_th]:text-muted-foreground">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Field</TableHead>
            <TableHead>Sport</TableHead>
            <TableHead className="text-right">Regular</TableHead>
            <TableHead className="text-right">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden className="size-1.5 rounded-full bg-peak" />
                Peak
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fields.map((f) => (
            <TableRow key={f.id}>
              <TableCell className="font-semibold">{f.name}</TableCell>
              <TableCell>{f.sport.name}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatMoney(f.basePrice)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatMoney(f.peakPrice)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
