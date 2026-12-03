"use client";

import { create } from "zustand";
import { type HourRange, toggleHour } from "@/lib/slot-selection";

// What the player picked on the venue page: shared by the hour grid, the
// summary card and the phone's sticky bottom bar.
type SlotSelection = {
  venueId?: string;
  fieldId?: string;
  date?: string;
  range: HourRange;
  init: (venueId: string, fieldId: string, date: string) => void;
  setField: (fieldId: string) => void;
  setDate: (date: string) => void;
  toggle: (hour: number) => void;
  clear: () => void;
};

export const useSlotSelection = create<SlotSelection>((set) => ({
  range: null,
  // A different venue starts fresh; the same venue keeps the pick.
  init: (venueId, fieldId, date) =>
    set((s) =>
      s.venueId === venueId ? s : { venueId, fieldId, date, range: null },
    ),
  // Changing field or date clears the hours (they belong to the old grid).
  setField: (fieldId) => set({ fieldId, range: null }),
  setDate: (date) => set({ date, range: null }),
  toggle: (hour) => set((s) => ({ range: toggleHour(s.range, hour) })),
  clear: () => set({ range: null }),
}));
