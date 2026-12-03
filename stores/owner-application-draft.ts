"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { OwnerDetailsInput } from "@/lib/schemas/owner-application";
import type {
  BasicsInput,
  FieldsStepInput,
  LocationInput,
} from "@/lib/schemas/venue";

// Draft of the /list-your-venue form, kept across its seven steps and a reload
// (sessionStorage). Files (licence, photos) can't be stored there, so they
// live in memory only.
type Draft = {
  step: number;
  email?: string;
  token?: string;
  tokenExpiresAt?: number;
  owner?: OwnerDetailsInput;
  basics?: BasicsInput;
  location?: LocationInput;
  fields?: FieldsStepInput["fields"];
  licence: File[];
  photos: File[];
};

type DraftStore = Draft & {
  setStep: (step: number) => void;
  save: (patch: Partial<Omit<Draft, "step">>, nextStep?: number) => void;
  reset: () => void;
};

const empty: Draft = { step: 0, licence: [], photos: [] };

export const useApplicationDraft = create<DraftStore>()(
  persist(
    (set) => ({
      ...empty,
      setStep: (step) => set({ step }),
      save: (patch, nextStep) =>
        set((s) => ({ ...patch, step: nextStep ?? s.step })),
      reset: () => set(empty),
    }),
    {
      name: "owner-application-draft",
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ licence: _l, photos: _p, ...rest }) => rest,
      skipHydration: true,
    },
  ),
);
