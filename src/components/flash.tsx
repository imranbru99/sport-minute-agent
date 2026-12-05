export function Flash({ notice, error }: { notice?: string; error?: string }) {
  if (!notice && !error) return null;
  return (
    <div className="stack">
      {notice ? <p className="flash good" role="status">{notice}</p> : null}
      {error ? <p className="flash bad" role="alert">{error}</p> : null}
    </div>
  );
}
