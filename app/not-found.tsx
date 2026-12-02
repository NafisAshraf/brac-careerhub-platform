// Any address that isn't a page: say so plainly and offer the way home.
export default function NotFound() {
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px 16px", background: "#fffaf7", fontFamily: "system-ui, sans-serif", color: "#2b1830" }}>
    <div style={{ maxWidth: 420, textAlign: "center" }}>
      <img src="/careerhub-logo.png" alt="BRAC Career Hub" width={74} height={66} style={{ marginBottom: 20 }} />
      <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>পেজটি পাওয়া যায়নি</h1>
      <p style={{ margin: "0 0 4px", color: "#594c58" }}>This page doesn’t exist.</p>
      <a href="/" style={{ display: "inline-block", marginTop: 20, padding: "12px 22px", borderRadius: 12, background: "#d02070", color: "#fff", textDecoration: "none", fontWeight: 600 }}>হোম পেজে যান · Go to the home page</a>
    </div>
  </main>;
}
