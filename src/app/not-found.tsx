import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="narrow section">
      <p className="kicker">Missing lane</p>
      <h1>That page is not on this desk.</h1>
      <p className="lede">The address does not match a public page, a minute note, or an admin screen.</p>
      <div className="cluster" style={{ marginTop: "1rem" }}>
        <Link className="btn" href="/">Home</Link>
        <Link className="btn btn-secondary" href="/blog">Blog</Link>
      </div>
    </main>
  );
}
