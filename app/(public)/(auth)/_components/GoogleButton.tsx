"use client";

import Script from "next/script";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

// The parts of Google Identity Services (accounts.google.com/gsi/client) used here.
type GoogleId = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      theme: "outline" | "filled_black";
      size: "large";
      text: "continue_with" | "signup_with";
      shape: "rectangular";
      logo_alignment: "center";
      width: number;
      locale: string;
    },
  ): void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

type Props = {
  text: "continue_with" | "signup_with";
  // Google's ID token; the Server Action sends it to POST /auth/google.
  onCredential: (idToken: string) => void;
};

// Google draws its own button (required by its brand rules) inside our box.
// No package: the script is loaded once and reused across pages.
export function GoogleButton({ text, onCredential }: Props) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const box = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  const [ready, setReady] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const google = window.google;
    const el = box.current;
    if (!ready || !google || !el || !clientId) return;
    google.accounts.id.initialize({
      client_id: clientId,
      callback: (res) => callback.current(res.credential),
    });
    el.replaceChildren();
    google.accounts.id.renderButton(el, {
      theme: resolvedTheme === "dark" ? "filled_black" : "outline",
      size: "large",
      text,
      shape: "rectangular",
      logo_alignment: "center",
      width: Math.min(el.offsetWidth, 400),
      // Match the rest of the site; otherwise Google uses the browser's language.
      locale: "en",
    });
  }, [ready, resolvedTheme, text, clientId]);

  if (!clientId) return null;
  return (
    <>
      <Script
        // hl=en: Google first draws a quick placeholder button in the script's
        // language (the browser's, e.g. Bangla) before its iframe arrives.
        src="https://accounts.google.com/gsi/client?hl=en"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      {/* Google's iframe page is light. In dark mode the page is dark, and a
          browser paints an iframe whose colour scheme differs from its parent
          with a white background. Light here keeps it transparent. */}
      <div
        ref={box}
        className="flex h-10 w-full justify-center [color-scheme:light]"
      />
    </>
  );
}
