"use client";

import { useEffect, useState } from "react";
import Loader from "./Loader";
import { READY_EVENT } from "@/lib/ready";

const CYCLE_MS = 2200; // keep in sync with the pile animation in globals.css
const FACE_DONE = 0.8; // share of the cycle when the pile is complete with a face
const ENJOY_MS = 150; // let the face be seen before fading (pile itself starts fading at 90%)
const FAILSAFE_MS = 8000; // never block a page that forgot to signal

// One loader for the whole start-up: rendered by the layout, so it is on screen
// from the first byte and its animation never restarts while the page loads.
export default function BootLoader() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = () => {
      if (timer) clearTimeout(timer);
      // Wait for the current pile to finish so it never vanishes half-built.
      const body = document.querySelector(".boot .pile-body");
      const anim = body?.getAnimations()[0];
      const t = Number(anim?.currentTime ?? 0) % CYCLE_MS;
      const doneAt = FACE_DONE * CYCLE_MS;
      const wait = t < doneAt ? doneAt - t + ENJOY_MS : 0;
      timer = setTimeout(() => setHidden(true), wait);
    };

    if (window.__kkReady) finish();
    else window.addEventListener(READY_EVENT, finish, { once: true });
    const failsafe = setTimeout(() => setHidden(true), FAILSAFE_MS);

    return () => {
      window.removeEventListener(READY_EVENT, finish);
      if (timer) clearTimeout(timer);
      clearTimeout(failsafe);
    };
  }, []);

  return <Loader hidden={hidden} className="boot" />;
}
