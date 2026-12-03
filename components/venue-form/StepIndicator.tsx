import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// "Step 3 of 5" plus the step names; done steps get a tick.
export function StepIndicator({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <nav aria-label="Progress" className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Step {current + 1} of {steps.length}
      </p>
      <ol className="flex gap-1.5">
        {steps.map((name, i) => (
          <li
            key={name}
            aria-current={i === current ? "step" : undefined}
            className="flex min-w-0 flex-1 flex-col gap-1.5"
          >
            <span
              className={cn(
                "h-1.5 rounded-full bg-input",
                i <= current && "bg-foreground",
              )}
            />
            <span
              className={cn(
                "hidden items-center gap-1 truncate text-xs sm:flex",
                i === current
                  ? "font-medium text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {i < current && <CheckIcon aria-hidden className="size-3" />}
              {name}
              {i < current && <span className="sr-only">(done)</span>}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
