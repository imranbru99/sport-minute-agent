import Link from "next/link";
import { formatDay } from "@/lib/format";

export type MinuteRow = {
  id: string;
  sport: string;
  minutes: number;
  note: string;
  stopLine: string;
  loggedOn: string;
  weekStart: string;
  owner?: { name: string; email: string };
};

export function MinuteTable({
  rows,
  hrefBase,
  showOwner = false,
}: {
  rows: MinuteRow[];
  hrefBase: string;
  showOwner?: boolean;
}) {
  if (rows.length === 0) {
    return <p className="empty">No sport notes in this list yet.</p>;
  }
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Sport</th>
            <th>Minutes</th>
            {showOwner ? <th>Person</th> : null}
            <th>Note</th>
            <th>Stop line</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td><Link href={`${hrefBase}/${row.id}`}>{formatDay(row.loggedOn)}</Link></td>
              <td>{row.sport}</td>
              <td>{row.minutes}</td>
              {showOwner ? <td>{row.owner?.name}</td> : null}
              <td>{row.note || "—"}</td>
              <td>{row.stopLine ? <span className="stop">{row.stopLine}</span> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
