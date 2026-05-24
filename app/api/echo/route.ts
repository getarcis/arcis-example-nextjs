// Layer 2 of the Arcis-on-Next.js pattern: route-handler payload
// inspection. The Edge Middleware at middleware.ts has already gated
// the request on rate-limit and bot detection. Here we call
// `scanThreats` from `@arcis/node/sanitizers` against the parsed body
// and the query string to catch XSS / SQL / NoSQL / path / command /
// SSTI / XXE / prototype / LDAP / XPath / header-injection payloads.
//
// Returns 403 on the first threat, falls through to the handler
// otherwise. This is the same `scanThreats` function the Express
// adapter calls internally when `arcis({ block: true })` is set; we
// just invoke it explicitly here because Next.js Edge Middleware
// cannot read bodies.

import { scanThreats } from '@arcis/node/sanitizers';

function deny(hit: { vector: string; rule: string }) {
  return Response.json(
    { error: 'request blocked by Arcis', vector: hit.vector, rule: hit.rule },
    { status: 403 },
  );
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams);
  const hit = scanThreats(query);
  if (hit) return deny(hit);
  return Response.json({ query });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams);
  const hit = scanThreats(body) ?? scanThreats(query);
  if (hit) return deny(hit);
  return Response.json({ received: body });
}
