import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="narrow section">
      <p className="kicker">Forbidden</p>
      <h1>This lane is closed to your role.</h1>
      <p className="lede">Members stay on their own desk. Staff cannot edit roles or delete users. Administrators keep those two actions.</p>
      <div className="cluster" style={{ marginTop: "1rem" }}>
        <Link className="btn" href="/desk">Back to the desk</Link>
        <Link className="btn btn-secondary" href="/">Home</Link>
      </div>
    </main>
  );
}
