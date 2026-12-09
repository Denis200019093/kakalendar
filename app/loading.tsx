// Empty on purpose: this Suspense boundary lets the layout (with the boot
// loader) reach the phone right away while the server checks the session.
export default function Loading() {
  return null;
}
