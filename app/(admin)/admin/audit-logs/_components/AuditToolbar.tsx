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
import { useUrlParams } from "@/hooks/useUrlParams";
import { AUDIT_ACTIONS } from "../_config/actions";

const ANY = "any";

// Action and date range, all in the URL. Native date inputs: no picker library.
export function AuditToolbar() {
  const { params, set } = useUrlParams();
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="audit-action">Action</Label>
        <Select
          value={params.get("action") ?? ANY}
          onValueChange={(v) => set({ action: v === ANY ? "" : v })}
        >
          <SelectTrigger id="audit-action" className="w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Every action</SelectItem>
            {Object.entries(AUDIT_ACTIONS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-from">From</Label>
          <Input
            id="audit-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => set({ from: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-to">To</Label>
          <Input
            id="audit-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => set({ to: e.target.value })}
          />
        </div>
      </div>
      {(params.get("action") || from || to) && (
        <Button
          variant="ghost"
          onClick={() => set({ action: "", from: "", to: "" })}
        >
          Clear
        </Button>
      )}
    </div>
  );
}
