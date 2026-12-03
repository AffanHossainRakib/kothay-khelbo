"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

// Whole-taka input. An empty box is NaN, which the Zod schema reports as
// "Enter a price in taka" instead of silently becoming 0.
export function PriceInput({
  id,
  value,
  onChange,
  onBlur,
  invalid,
}: {
  id: string;
  value: number;
  onChange: (value: number) => void;
  onBlur: () => void;
  invalid: boolean;
}) {
  return (
    <InputGroup>
      <InputGroupAddon>৳</InputGroupAddon>
      <InputGroupInput
        id={id}
        inputMode="numeric"
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "");
          onChange(digits === "" ? Number.NaN : Number(digits));
        }}
        onBlur={onBlur}
        aria-invalid={invalid}
        className="tabular-nums"
      />
    </InputGroup>
  );
}
