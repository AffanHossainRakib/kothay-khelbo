import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  description?: React.ReactNode;
  // Multi-step flows: the step names and the current one (0-based).
  steps?: { labels: string[]; current: number };
  footer?: React.ReactNode;
  children: React.ReactNode;
};

// The narrow card every auth page sits in.
export function AuthCard({
  title,
  description,
  steps,
  footer,
  children,
}: Props) {
  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-col px-4 py-8 sm:px-6 sm:py-14">
      <Card className="rounded-2xl shadow-float ring-border">
        <CardHeader className="gap-2">
          {steps && <Steps {...steps} />}
          <h1 className="text-2xl font-bold tracking-[-0.02em]">{title}</h1>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>{children}</CardContent>
        {footer && (
          <CardFooter className="flex-col gap-1 text-center text-sm text-muted-foreground">
            {footer}
          </CardFooter>
        )}
      </Card>
    </div>
  );
}

function Steps({ labels, current }: { labels: string[]; current: number }) {
  return (
    <ol
      aria-label={`Step ${current + 1} of ${labels.length}`}
      className="mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold"
    >
      {labels.map((label, i) => (
        <li
          key={label}
          aria-current={i === current ? "step" : undefined}
          className={cn(
            "flex items-center gap-2",
            i === current ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {i > 0 && <span aria-hidden className="h-px w-6 bg-border" />}
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full border tabular-nums",
              i <= current && "border-foreground bg-foreground text-background",
            )}
          >
            {i + 1}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}
