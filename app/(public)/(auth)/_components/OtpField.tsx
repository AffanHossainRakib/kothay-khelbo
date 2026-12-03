"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  disabled?: boolean;
};

// Six boxes over one real input, so pasting the whole code and the phone's
// "one-time-code" autofill both work.
export function OtpField({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  disabled,
}: Props) {
  return (
    <InputOTP
      id={id}
      maxLength={6}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
      aria-invalid={invalid}
      containerClassName="w-full"
    >
      <InputOTPGroup className="w-full">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <InputOTPSlot
            key={i}
            index={i}
            aria-invalid={invalid}
            className="h-12 flex-1 font-mono text-lg"
          />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
