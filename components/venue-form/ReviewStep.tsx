import { formatHourRange, formatMoney } from "@/lib/format";
import type {
  BasicsInput,
  FieldsStepInput,
  LocationInput,
} from "@/lib/schemas/venue";
import type { Area, Sport } from "@/types/venue";

// Step 5: everything the owner entered, in the order of the steps, with an
// Edit link back to each step.
export function ReviewStep({
  basics,
  location,
  fields,
  photoCount,
  areas,
  sports,
  onEdit,
}: {
  basics: BasicsInput;
  location: LocationInput;
  fields: FieldsStepInput["fields"];
  photoCount: number;
  areas: Area[];
  sports: Sport[];
  onEdit: (step: number) => void;
}) {
  const area = areas.find((a) => a.id === location.areaId)?.name ?? "";
  const sportName = (id: string) => sports.find((s) => s.id === id)?.name ?? "";

  return (
    <dl className="flex flex-col divide-y rounded-xl border">
      <Row label="Basics" onEdit={() => onEdit(0)}>
        <p className="font-medium">{basics.name}</p>
        {basics.description && (
          <p className="text-muted-foreground">{basics.description}</p>
        )}
        <p className="text-muted-foreground">
          {basics.facilities.length
            ? basics.facilities.join(", ")
            : "No facilities listed"}
        </p>
      </Row>
      <Row label="Location and hours" onEdit={() => onEdit(1)}>
        <p>
          {location.address}, {area}
        </p>
        <p className="text-muted-foreground tabular-nums">
          Open{" "}
          {formatHourRange(
            location.openHour,
            location.closeHour - location.openHour,
          )}
          , every day
        </p>
      </Row>
      <Row label="Fields" onEdit={() => onEdit(2)}>
        <ul>
          {fields.map((f) => (
            <li key={f.name} className="tabular-nums">
              {f.name} · {sportName(f.sportId)} · {formatMoney(f.basePrice)}{" "}
              regular, {formatMoney(f.peakPrice)} peak
            </li>
          ))}
        </ul>
      </Row>
      <Row label="Photos" onEdit={() => onEdit(3)}>
        <p>
          {photoCount} {photoCount === 1 ? "photo" : "photos"}
        </p>
      </Row>
    </dl>
  );
}

function Row({
  label,
  onEdit,
  children,
}: {
  label: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 p-4 text-sm">
      <div className="flex min-w-0 flex-col gap-1">
        <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="flex flex-col gap-0.5">{children}</dd>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 rounded-md px-2 py-1 font-semibold text-foreground underline hover:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        Edit<span className="sr-only"> {label.toLowerCase()}</span>
      </button>
    </div>
  );
}
