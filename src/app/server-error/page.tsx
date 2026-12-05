import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <main id="main" className="narrow section">
      <p className="kicker">Server error</p>
      <h1>The desk could not complete that request.</h1>
      <p className="lede">
        Refresh the page. If a week sum was mid-file, run the pending jobs from the admin button or with npm run jobs.
        Sport Minute does not invent a replacement total.
      </p>
      <div className="cluster" style={{ marginTop: "1rem" }}>
        <Link className="btn" href="/">Home</Link>
        <Link className="btn btn-secondary" href="/login">Sign in</Link>
      </div>
    </main>
  );
}
