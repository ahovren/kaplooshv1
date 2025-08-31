"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: any) => string;
      reset: (id?: string) => void;
      remove: (id: string) => void;
    };
    __turnstileLoader?: Promise<void>;
  }
}

type Props = {
  siteKey: string;                       // hard-required
  action?: string;
  cData?: string;
  theme?: "auto" | "light" | "dark";
  className?: string;
  onVerify?: (token: string) => void;
  onExpire?: () => void;
  onError?: (err?: unknown) => void;
};

// Load the script exactly once
function loadTurnstile(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.__turnstileLoader) return window.__turnstileLoader;

  window.__turnstileLoader = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = (e) => reject(e);
    document.head.appendChild(s);
  });

  return window.__turnstileLoader;
}

export default function Turnstile({
  siteKey,
  action = "login",
  cData,
  theme = "auto",
  className,
  onVerify,
  onExpire,
  onError,
}: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function mount() {
      if (!rootRef.current) return;
      try {
        await loadTurnstile();
        if (cancelled || !window.turnstile || !rootRef.current) return;

        if (widgetId.current) {
          try { window.turnstile.remove(widgetId.current); } catch {}
          widgetId.current = null;
        }

        widgetId.current = window.turnstile.render(rootRef.current, {
          sitekey: siteKey,
          theme,
          action,
          "c-data": cData,
          callback: (token: string) => onVerify?.(token),
          "expired-callback": () => onExpire?.(),
          "error-callback": () => onError?.(),
        });
      } catch (e) {
        onError?.(e);
      }
    }

    mount();

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) {
        try { window.turnstile.remove(widgetId.current); } catch {}
        widgetId.current = null;
      }
    };
  }, [siteKey, theme, action, cData]); // keep deps minimal

  return <div ref={rootRef} className={className} />;
}
