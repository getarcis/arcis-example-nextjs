// Edge Middleware. Runs ahead of every request before Next.js route
// matching. One Arcis line protects every page + every /api route
// without touching the handlers themselves.

import { arcisMiddleware } from '@arcis/node/nextjs';
import { NextResponse } from 'next/server';

const arcis = arcisMiddleware({
  block: true,
  rateLimit: { max: 100, windowMs: 60_000 },
});

export default async function middleware(request: Request) {
  const blocked = await arcis(request);
  if (blocked) return blocked;
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
