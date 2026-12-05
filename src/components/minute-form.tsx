import { createMinute, updateMinute } from "@/server/minute-actions";
import { todayIso } from "@/lib/sport";

type Owner = { id: string; name: string; email: string };
type Note = {
  id: string;
  sport: string;
  minutes: number;
  note: string;
  loggedOn: string;
  ownerId: string;
};

export function MinuteForm({
  note,
  owners,
}: {
  note?: Note | null;
  owners: Owner[] | null;
}) {
  const action = note ? updateMinute : createMinute;
  return (
    <form action={action} className="stack form-card">
      {note ? <input type="hidden" name="id" value={note.id} /> : null}
      {owners ? (
        <label className="field">
          <span>Person</span>
          <select name="ownerId" defaultValue={note?.ownerId || owners[0]?.id}>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="field">
        <span>Sport word</span>
        <input name="sport" required minLength={2} maxLength={24} defaultValue={note?.sport || ""} placeholder="run" autoComplete="off" />
      </label>
      <label className="field">
        <span>Whole minutes</span>
        <input name="minutes" required inputMode="numeric" pattern="[0-9]+" defaultValue={note ? String(note.minutes) : ""} placeholder="20" />
      </label>
      <label className="field">
        <span>Date</span>
        <input name="loggedOn" type="date" required defaultValue={note?.loggedOn || todayIso()} />
      </label>
      <label className="field">
        <span>Note</span>
        <textarea name="note" rows={4} maxLength={600} defaultValue={note?.note || ""} placeholder="Where and how the minutes were counted." />
      </label>
      <div className="cluster">
        <button className="btn" type="submit">{note ? "Save note" : "Log minutes"}</button>
      </div>
    </form>
  );
}
