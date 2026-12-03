import type { ReactNode } from "react";

// The centred result card used by the payment success and cancel pages.
export function PaymentPanel({
  icon,
  tone = "neutral",
  title,
  text,
  children,
}: {
  icon: ReactNode;
  tone?: "neutral" | "bad";
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <section
      aria-live="polite"
      className="flex flex-col items-center gap-4 rounded-xl border p-6 text-center"
    >
      <span
        className={
          tone === "bad"
            ? "flex size-12 items-center justify-center rounded-full bg-destructive/10"
            : "flex size-12 items-center justify-center rounded-full bg-muted"
        }
      >
        {icon}
      </span>
      <h1 className="text-2xl font-bold tracking-[-0.02em]">{title}</h1>
      <p className="text-sm text-muted-foreground">{text}</p>
      {children && (
        <div className="grid w-full gap-2 sm:grid-cols-2">{children}</div>
      )}
    </section>
  );
}
