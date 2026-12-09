"use client";

import { useEffect } from "react";
import { signalReady } from "@/lib/ready";

// Drop into a page that has nothing to load after it renders.
export default function ReadySignal() {
  useEffect(signalReady, []);
  return null;
}
