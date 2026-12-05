"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#07140c", color: "#e8f6ec", padding: "3rem" }}>
        <p style={{ color: "#3dbe6a", letterSpacing: "0.12em", textTransform: "uppercase" }}>Sport Minute</p>
        <h1>The lane desk hit an unexpected error.</h1>
        <p>{error.message || "Reload the page to try again."}</p>
        <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.5rem 0.8rem" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
