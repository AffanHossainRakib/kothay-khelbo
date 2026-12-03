"use client";

import { SearchIcon, SlidersHorizontalIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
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
import { Spinner } from "@/components/ui/spinner";
import { useDebounce } from "@/hooks/useDebounce";
import {
  activeFilterCount,
  SORT_OPTIONS,
  type SortOption,
} from "@/lib/schemas/venue";
import { cn } from "@/lib/utils";
import type { Area, Sport } from "@/types/venue";
import { useVenueSearch } from "./useVenueSearch";
import { VenueFilters } from "./VenueFilters";

// Search box (debounced into the URL), the Filters sheet (from the bottom on
// phones, from the right on desktop) and sort.
export function SearchToolbar({
  areas,
  sports,
}: {
  areas: Area[];
  sports: Sport[];
}) {
  const { search, update, pending } = useVenueSearch();
  const [term, setTerm] = useState(search.searchTerm);
  const debounced = useDebounce(term.trim());
  const filters = activeFilterCount(search);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only react to the typed text
  useEffect(() => {
    if (debounced !== search.searchTerm) update({ searchTerm: debounced });
  }, [debounced]);

  // The URL changed some other way (Clear filters, back button): show its text.
  useEffect(() => {
    setTerm(search.searchTerm);
  }, [search.searchTerm]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <InputGroup className="h-12 w-full rounded-full px-1.5 sm:w-auto sm:max-w-md sm:flex-1">
        <InputGroupInput
          type="search"
          aria-label="Search by venue name or address"
          placeholder="Search by venue name or address…"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <InputGroupAddon>
          {pending ? <Spinner /> : <SearchIcon />}
        </InputGroupAddon>
      </InputGroup>

      <FilterSheet side="bottom" filters={filters} className="lg:hidden">
        <VenueFilters areas={areas} sports={sports} idPrefix="sheet" />
      </FilterSheet>
      <FilterSheet
        side="right"
        filters={filters}
        className="hidden lg:inline-flex"
      >
        <VenueFilters areas={areas} sports={sports} idPrefix="side" />
      </FilterSheet>

      <div className="ml-auto flex items-center gap-2">
        <span className="hidden text-sm text-muted-foreground sm:inline">
          Sort
        </span>
        <Select
          value={search.sort}
          onValueChange={(v) => update({ sort: v as SortOption })}
        >
          <SelectTrigger
            aria-label="Sort venues"
            className="h-12 w-48 rounded-full px-4"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {Object.entries(SORT_OPTIONS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function FilterSheet({
  side,
  filters,
  className,
  children,
}: {
  side: "bottom" | "right";
  filters: number;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className={cn("h-12 rounded-full px-5", className)}
        >
          <SlidersHorizontalIcon data-icon="inline-start" />
          Filters
          {filters > 0 && (
            <span className="ml-1 flex size-5 items-center justify-center rounded-full bg-foreground text-xs text-background tabular-nums">
              {filters}
              <span className="sr-only"> active</span>
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side={side}
        className={
          side === "bottom"
            ? "max-h-[85svh] overflow-y-auto overscroll-contain rounded-t-2xl"
            : "w-full overflow-y-auto overscroll-contain sm:max-w-sm"
        }
      >
        <SheetHeader>
          <SheetTitle>Filter venues</SheetTitle>
          <SheetDescription>Results update as you choose.</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
