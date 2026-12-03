"use client";

import "./globals.css";

// Last-resort screen when the root layout itself fails. It replaces the whole
// document, so it renders its own <html> and <body> and uses no providers.
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-background p-6 font-sans text-foreground">
        <main className="flex max-w-md flex-col gap-4 text-center">
          <h1 className="text-2xl font-bold tracking-[-0.02em]">
            Kothay Khelbo couldn't load
          </h1>
          <p className="text-muted-foreground">
            Something went wrong on our side. Try again, and if it keeps
            happening, come back in a few minutes.
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => retry()}
              className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Try again
            </button>
            <a
              href="/"
              className="inline-flex h-9 items-center rounded-lg border px-4 text-sm font-medium focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Go to the home page
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
