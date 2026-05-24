export default function Home() {
  return (
    <main>
      <h1>arcis-example-nextjs</h1>
      <p>
        Arcis is live as Edge Middleware. Every request passes through{' '}
        <code>middleware.ts</code> before reaching a route handler. Safe input
        passes through; attack payloads return 403.
      </p>

      <h2>Try it</h2>
      <p>From a second shell:</p>
      <pre>npm run attack</pre>
      <p>
        Or hit the echo API directly. Safe call:
        <br />
        <code>curl http://localhost:3000/api/echo?q=hello</code>
      </p>
      <p>
        Attack payload (returns 403):
        <br />
        <code>
          {'curl "http://localhost:3000/api/echo?q=<script>alert(1)</script>"'}
        </code>
      </p>

      <h2>The whole integration</h2>
      <p>
        Two relevant files. <code>middleware.ts</code> at the project root has
        the one Arcis line. <code>app/api/echo/route.ts</code> is a plain
        Next.js route handler with no Arcis-specific code, because the
        protection lives in middleware.
      </p>
    </main>
  );
}
