"use client";

import { useEffect, useState } from "react";

const CURRENT = process.env.NEXT_PUBLIC_APP_VERSION;
const CHECK_EVERY_MS = 5 * 60 * 1000;

// The Android app keeps the page alive in the background, so a new deploy would
// only show up after a full restart. This reloads it when a newer version is live.
export default function UpdateChecker() {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (!CURRENT || CURRENT === "dev") return;
    let stopped = false;

    async function check(reloadNow: boolean) {
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        const { version } = (await res.json()) as { version?: string };
        if (stopped || !version || version === CURRENT) return;
        // Returning to the app with nothing half-filled: just reload quietly.
        // Otherwise (symptom sheet open, or the check ran mid-use) ask first.
        const editing = document.querySelector(".sheet") !== null;
        if (reloadNow && !editing) window.location.reload();
        else setAvailable(true);
      } catch {
        // Offline or a hiccup: try again next time.
      }
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") check(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") check(false);
    }, CHECK_EVERY_MS);

    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(timer);
    };
  }, []);

  if (!available) return null;
  return (
    <div className="update-banner" role="status">
      <span>✨ Є нова версія</span>
      <button onClick={() => window.location.reload()}>Оновити</button>
    </div>
  );
}
