[![CI](https://github.com/getarcis/arcis-example-nextjs/actions/workflows/ci.yml/badge.svg)](https://github.com/getarcis/arcis-example-nextjs/actions/workflows/ci.yml)

# arcis-example-nextjs

> Minimal Next.js + Arcis app. One middleware.ts line, 20+ attack vectors blocked.

## What this is

The smallest possible demo of Arcis on Next.js (App Router + Edge Middleware). Four relevant files:

- [`middleware.ts`](./middleware.ts): Edge Middleware with the one Arcis line. Runs ahead of every request.
- [`app/api/echo/route.ts`](./app/api/echo/route.ts): Plain Next.js route handler. Zero Arcis code; protection lives in middleware.
- [`app/page.tsx`](./app/page.tsx): Welcome page.
- [`attack.js`](./attack.js): Fires 8 attack payloads at the dev server and reports which ones Arcis blocks.

Total runtime dependencies: `@arcis/node` + `next` + `react`. Nothing else.

## Run it

```bash
npm install
npm run dev        # listens on http://localhost:3000
npm run attack     # in another shell, fires the demo payloads
```

Expected output:

```
Arcis attack demo against http://localhost:3000
----------------------------------------------------------------
OK     safe     safe input: 200 (passed through, as expected)
BLOCK  xss      <script> in query: 403 (Arcis denied, as expected)
BLOCK  xss      event handler: 403 (Arcis denied, as expected)
BLOCK  sql      '; DROP TABLE users; --: 403 (Arcis denied, as expected)
BLOCK  nosql    { $gt: "" } operator: 403 (Arcis denied, as expected)
BLOCK  path     ../../etc/passwd: 403 (Arcis denied, as expected)
BLOCK  command  ; rm -rf /: 403 (Arcis denied, as expected)
BLOCK  ssti     Jinja2 {{7*7}}: 403 (Arcis denied, as expected)
BLOCK  xxe      DOCTYPE ENTITY: 403 (Arcis denied, as expected)
----------------------------------------------------------------
8 attacks blocked, 1 safe call passed, 0 unexpected
```

## How it works

The whole integration is three lines inside `middleware.ts`:

```ts
import { arcisMiddleware } from '@arcis/node/nextjs';

const arcis = arcisMiddleware({ block: true, rateLimit: { max: 100, windowMs: 60_000 } });

export default async function middleware(request: Request) {
  const blocked = await arcis(request);
  if (blocked) return blocked;
  return NextResponse.next();
}
```

`arcisMiddleware` inspects the request (query params, headers, JSON body) for attack signatures. If it finds one and `block: true` is set, it returns a `403 Response` and the request never reaches your route handler. If the request is clean, the function returns `undefined` and you fall through to `NextResponse.next()`.

The `matcher` config excludes static assets and the Next.js image optimizer so Arcis doesn't run on every CSS chunk fetch.

### App Router route handlers can be Arcis-wrapped too

If you'd rather scope protection to a single API route instead of running it in middleware, use `arcisProtect`:

```ts
import { arcisProtect } from '@arcis/node/nextjs';

export const POST = arcisProtect(
  async (request: Request) => Response.json({ ok: true }),
  { block: true },
);
```

Same pipeline, narrower surface. Useful when you want Arcis on one critical API endpoint but not the whole app.

## What Arcis blocks

Out of the box, with no extra config:

| Category | Examples |
|---|---|
| XSS | `<script>`, event handlers, `javascript:` URLs, encoded variants |
| SQL injection | UNION, OR 1=1, comment markers, encoded payloads |
| NoSQL injection | MongoDB operators (`$gt`, `$ne`, `$where`, ...) |
| Path traversal | `../`, encoded variants, null bytes |
| Command injection | Shell metacharacters, subshells, `${IFS}` |
| SSTI | Jinja2, Twig, ERB, Pug, Handlebars |
| XXE | DOCTYPE declarations, ENTITY definitions |
| Header injection | CRLF, bare CR/LF, null bytes |
| Prompt injection (LLM) | DAN/STAN/DUDE jailbreaks, `<system>` tag forgeries |
| Bot traffic, rate limiting, oversized payloads, prototype pollution, and more |

See the [main Arcis README](https://github.com/Gagancm/arcis#readme) for the full vector list.

## Sister examples

| Framework | Repo |
|---|---|
| Express | [`arcis-example-express`](https://github.com/getarcis/arcis-example-express) |
| FastAPI | [`arcis-example-fastapi`](https://github.com/getarcis/arcis-example-fastapi) |
| Gin (Go) | [`arcis-example-gin`](https://github.com/getarcis/arcis-example-gin) |
| Bun + Hono | [`arcis-example-bun`](https://github.com/getarcis/arcis-example-bun) |
| NestJS | [`arcis-example-nestjs`](https://github.com/getarcis/arcis-example-nestjs) |

## License

MIT. See [`LICENSE`](./LICENSE).
