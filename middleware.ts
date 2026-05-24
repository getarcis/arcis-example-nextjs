// Layer 1 of the Arcis-on-Next.js pattern: Edge Middleware. Runs ahead
// of every request before Next.js route matching. Scope here is what
// Edge runtime can do cheaply: rate-limit, bot detection, response
// security headers. Payload-level XSS / SQL / SSTI sanitization happens
// in Layer 2 (the route handler) because the Edge runtime cannot
// consume request bodies without defeating the downstream handler.
//
// See app/api/echo/route.ts for the Layer 2 payload-inspection wiring,
// and the README for the full two-layer pattern.

import { arcisMiddleware } from '@arcis/node/nextjs';
import { NextResponse } from 'next/server';

const arcis = arcisMiddleware({
  rateLimit: { max: 100, windowMs: 60_000 },
  bot: true,
});

export default async function middleware(request: Request) {
  const blocked = await arcis(request);
  if (blocked) return blocked;
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
