"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  BasicsInput,
  FieldsStepInput,
  LocationInput,
} from "@/lib/schemas/venue";

// The "Add venue" wizard's draft. Zustand because the data crosses five step
// components; each step saves here, so Back never loses anything. The text
// parts survive a reload (sessionStorage); photo files can't be stored there,
// so they live in memory only.
type Draft = {
  step: number;
  basics?: BasicsInput;
  location?: LocationInput;
  fields?: FieldsStepInput["fields"];
  photos: File[];
};

type DraftStore = Draft & {
  setStep: (step: number) => void;
  save: (patch: Partial<Omit<Draft, "step">>, nextStep?: number) => void;
  reset: () => void;
};

const empty: Draft = { step: 0, photos: [] };

export const useVenueDraft = create<DraftStore>()(
  persist(
    (set) => ({
      ...empty,
      setStep: (step) => set({ step }),
      save: (patch, nextStep) =>
        set((s) => ({ ...patch, step: nextStep ?? s.step })),
      reset: () => set(empty),
    }),
    {
      name: "venue-draft",
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ photos: _photos, ...rest }) => rest,
      // Read sessionStorage only after the page mounts (VenueWizard), so the
      // server HTML and the first client render match.
      skipHydration: true,
    },
  ),
);
