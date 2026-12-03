"use client";

import { SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";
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
import { Spinner } from "@/components/ui/spinner";
import { useDebounce } from "@/hooks/useDebounce";
import { useUrlParams } from "@/hooks/useUrlParams";

const ANY = "any";

// Search (debounced) and the role / status filters, all in the URL.
export function UsersToolbar() {
  const { params, set, pending } = useUrlParams();
  const current = params.get("searchTerm") ?? "";
  const [term, setTerm] = useState(current);
  const debounced = useDebounce(term.trim());

  // biome-ignore lint/correctness/useExhaustiveDependencies: only react to the typed text
  useEffect(() => {
    if (debounced !== current) set({ searchTerm: debounced });
  }, [debounced]);

  const filter = (
    key: "role" | "status",
    label: string,
    options: string[][],
  ) => (
    <Select
      value={params.get(key) ?? ANY}
      onValueChange={(v) => set({ [key]: v === ANY ? "" : v })}
    >
      <SelectTrigger aria-label={label} className="w-full sm:w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ANY}>
          {label === "Role" ? "Any role" : "Any status"}
        </SelectItem>
        {options.map(([value, text]) => (
          <SelectItem key={value} value={value as string}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <InputGroup className="sm:max-w-sm">
        <InputGroupAddon>
          {pending ? <Spinner /> : <SearchIcon />}
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Name or email"
          aria-label="Search users by name or email"
        />
      </InputGroup>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {filter("role", "Role", [
          ["PLAYER", "Players"],
          ["OWNER", "Owners"],
          ["ADMIN", "Admins"],
        ])}
        {filter("status", "Status", [
          ["ACTIVE", "Active"],
          ["SUSPENDED", "Suspended"],
        ])}
      </div>
    </div>
  );
}
