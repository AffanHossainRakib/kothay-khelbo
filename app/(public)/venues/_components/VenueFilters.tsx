"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addDays, todayInDhaka } from "@/lib/dhaka-date";
import { activeFilterCount, type VenueSearch } from "@/lib/schemas/venue";
import type { Area, Sport } from "@/types/venue";
import { useVenueSearch } from "./useVenueSearch";

const toggle = (list: string[], slug: string) =>
  list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];

// Area, sport and price filters. Shown as a sidebar on wide screens and inside
// a bottom sheet on phones; both write straight to the URL.
export function VenueFilters({
  areas,
  sports,
  idPrefix,
}: {
  areas: Area[];
  sports: Sport[];
  idPrefix: string;
}) {
  const { search, update } = useVenueSearch();
  const today = todayInDhaka();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="sr-only">Filters</h2>
        {activeFilterCount(search) > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              update({
                area: [],
                sport: [],
                minPrice: undefined,
                maxPrice: undefined,
                date: undefined,
              })
            }
          >
            Clear all
          </Button>
        )}
      </div>
      <CheckList
        legend="Area"
        idPrefix={`${idPrefix}-area`}
        items={areas}
        selected={search.area}
        onToggle={(slug) => update({ area: toggle(search.area, slug) })}
      />
      <CheckList
        legend="Sport"
        idPrefix={`${idPrefix}-sport`}
        items={sports}
        selected={search.sport}
        onToggle={(slug) => update({ sport: toggle(search.sport, slug) })}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-date`} className="text-base font-semibold">
          Free on date
        </Label>
        <Input
          id={`${idPrefix}-date`}
          type="date"
          min={today}
          max={addDays(today, 13)}
          value={search.date ?? ""}
          onChange={(e) => update({ date: e.target.value || undefined })}
        />
        <p className="text-xs text-muted-foreground">
          Shows venues with at least one free hour that day.
        </p>
      </div>
      <PriceRange
        // Remount when the URL changes, so the inputs show the applied values.
        key={`${search.minPrice}-${search.maxPrice}`}
        idPrefix={idPrefix}
        search={search}
        onApply={(minPrice, maxPrice) => update({ minPrice, maxPrice })}
      />
    </div>
  );
}

function CheckList({
  legend,
  idPrefix,
  items,
  selected,
  onToggle,
}: {
  legend: string;
  idPrefix: string;
  items: { slug: string; name: string }[];
  selected: string[];
  onToggle: (slug: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-2 font-semibold">{legend}</legend>
      {items.map((item) => (
        <div key={item.slug} className="flex min-h-9 items-center gap-2.5">
          <Checkbox
            id={`${idPrefix}-${item.slug}`}
            checked={selected.includes(item.slug)}
            onCheckedChange={() => onToggle(item.slug)}
          />
          <Label htmlFor={`${idPrefix}-${item.slug}`} className="font-normal">
            {item.name}
          </Label>
        </div>
      ))}
    </fieldset>
  );
}

const toNumber = (v: string) => {
  const n = Number(v);
  return v.trim() !== "" && Number.isInteger(n) && n >= 0 ? n : undefined;
};

function PriceRange({
  idPrefix,
  search,
  onApply,
}: {
  idPrefix: string;
  search: VenueSearch;
  onApply: (min?: number, max?: number) => void;
}) {
  const [min, setMin] = useState(search.minPrice?.toString() ?? "");
  const [max, setMax] = useState(search.maxPrice?.toString() ?? "");

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(toNumber(min), toNumber(max));
      }}
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-semibold">
          Regular price per hour (৳)
        </legend>
        <div className="flex items-center gap-2">
          <Label htmlFor={`${idPrefix}-min`} className="sr-only">
            Minimum price
          </Label>
          <Input
            id={`${idPrefix}-min`}
            inputMode="numeric"
            placeholder="Min"
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Label htmlFor={`${idPrefix}-max`} className="sr-only">
            Maximum price
          </Label>
          <Input
            id={`${idPrefix}-max`}
            inputMode="numeric"
            placeholder="Max"
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
          />
        </div>
      </fieldset>
      <Button type="submit" variant="outline" className="self-start">
        Apply price
      </Button>
    </form>
  );
}
