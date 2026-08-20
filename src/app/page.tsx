export default function Home() {
  return (
    <main style={{ padding: "2rem", maxWidth: 640 }}>
      <h1>Security API</h1>
      <p>Next.js backend is running. Use the API routes below:</p>
      <ul>
        <li>
          <code>GET /api/health</code>
        </li>
        <li>
          <code>POST /api/auth/register</code>
        </li>
        <li>
          <code>POST /api/auth/login</code>
        </li>
        <li>
          <code>GET /api/personnel</code>
        </li>
        <li>
          <code>POST /api/personnel</code>
        </li>
        <li>
          <code>GET /api/personnel/:id</code>
        </li>
        <li>
          <code>PUT /api/personnel/:id</code>
        </li>
        <li>
          <code>DELETE /api/personnel/:id</code>
        </li>
        <li>
          <code>POST /api/personnel/seed</code>
        </li>
      </ul>
    </main>
  );
}
