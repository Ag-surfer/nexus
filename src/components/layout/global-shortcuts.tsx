"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const NAV_SHORTCUTS: Record<string, string> = {
  "1": "/",
  "2": "/learn",
  "3": "/labs",
  "4": "/progress",
  "5": "/review",
  "6": "/achievements",
  "7": "/notes",
  "8": "/digest",
  "9": "/challenge",
};

export function GlobalShortcuts() {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      // Skip if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) return;

      const href = NAV_SHORTCUTS[e.key];
      if (href) {
        e.preventDefault();
        router.push(href);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return null;
}
