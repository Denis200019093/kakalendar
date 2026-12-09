// A page calls signalReady() once its content is on screen; the boot loader
// in the layout then finishes its animation and fades out. The flag covers the
// case where a page is ready before the loader started listening.
declare global {
  interface Window {
    __kkReady?: boolean;
  }
}

export const READY_EVENT = "kk-ready";

export function signalReady() {
  if (window.__kkReady) return;
  window.__kkReady = true;
  window.dispatchEvent(new Event(READY_EVENT));
}
