export const dynamic = "force-dynamic";

// Version of the deployment that is live right now.
export function GET() {
  return Response.json(
    { version: process.env.NEXT_PUBLIC_APP_VERSION },
    { headers: { "Cache-Control": "no-store" } }
  );
}
