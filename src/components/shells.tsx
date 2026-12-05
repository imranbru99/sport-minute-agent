import type { ReactNode } from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { logout } from "@/server/auth-actions";
import { ThemeToggle } from "./theme-toggle";

const PUBLIC = [
  ["/how-it-works", "How it works"],
  ["/ledger", "Ledger"],
  ["/features", "Features"],
  ["/pricing", "Pricing"],
  ["/blog", "Blog"],
  ["/faq", "FAQ"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

export function SiteShell({ children, signedIn }: { children: ReactNode; signedIn: boolean }) {
  return (
    <>
      <header className="track-bar">
        <div className="lanes" aria-hidden="true" />
        <div className="bar-inner">
          <Link className="brand" href="/">{APP_NAME}</Link>
          <nav className="nav" aria-label="Public">
            {PUBLIC.map(([href, label]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
          <div className="cluster">
            <ThemeToggle />
            {signedIn ? <Link className="btn btn-small" href="/desk">Desk</Link> : <Link className="btn btn-small" href="/login">Sign in</Link>}
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <strong>{APP_NAME}</strong>
            <p>A lane desk for a sport word and whole minutes. It files a week sum. It does not give coaching cues or injury treatment.</p>
          </div>
          <div>
            <p><Link href="/privacy">Privacy</Link></p>
            <p><Link href="/terms">Terms</Link></p>
            <p><Link href="/contact">Contact</Link></p>
          </div>
          <div>
            <p>Imran Ahmed</p>
            <p><a href="mailto:me@imrandev.bd">me@imrandev.bd</a></p>
            <p><a href="https://github.com/imranbru99">github.com/imranbru99</a></p>
          </div>
        </div>
      </footer>
    </>
  );
}

export function DeskShell({
  children,
  name,
  role,
  showAdmin,
}: {
  children: ReactNode;
  name: string;
  role: string;
  showAdmin: boolean;
}) {
  return (
    <>
      <header className="track-bar">
        <div className="lanes" aria-hidden="true" />
        <div className="bar-inner">
          <Link className="brand" href="/desk">{APP_NAME}</Link>
          <nav className="nav" aria-label="Desk">
            <Link href="/desk">Desk</Link>
            <Link href="/desk/minutes">Minutes</Link>
            <Link href="/desk/weeks">Week sums</Link>
            <Link href="/desk/export">Export</Link>
            <Link href="/desk/account">Account</Link>
            {showAdmin ? <Link href="/admin">Admin</Link> : null}
          </nav>
          <div className="cluster">
            <ThemeToggle />
            <span className="who">{name} · {role}</span>
            <form action={logout}><button className="btn btn-secondary btn-small" type="submit">Sign out</button></form>
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
    </>
  );
}

export function AdminShell({
  children,
  name,
}: {
  children: ReactNode;
  name: string;
}) {
  const links = [
    ["/admin", "Overview"],
    ["/admin/minutes", "Minutes"],
    ["/admin/weeks", "Week sums"],
    ["/admin/users", "People"],
    ["/admin/jobs", "Jobs"],
    ["/admin/audit", "Audit"],
    ["/admin/settings", "Settings"],
    ["/admin/blog", "Blog"],
    ["/admin/contacts", "Messages"],
    ["/admin/plans", "Plans"],
  ];
  return (
    <>
      <header className="track-bar">
        <div className="lanes" aria-hidden="true" />
        <div className="bar-inner">
          <Link className="brand" href="/admin">Admin</Link>
          <nav className="nav" aria-label="Admin">
            {links.map(([href, label]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
            <Link href="/desk">Desk</Link>
          </nav>
          <div className="cluster">
            <ThemeToggle />
            <span className="who">{name}</span>
            <form action={logout}><button className="btn btn-secondary btn-small" type="submit">Sign out</button></form>
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
    </>
  );
}
