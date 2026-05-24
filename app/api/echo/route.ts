// Plain Next.js App Router route handler. No Arcis-specific code here.
// The whole app is already protected by the Edge Middleware at
// middleware.ts; this handler only ever runs on requests that Arcis
// has already let through.

export async function GET(request: Request) {
  const url = new URL(request.url);
  return Response.json({ query: Object.fromEntries(url.searchParams) });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return Response.json({ received: body });
}
