// Publish availability: add one or many dates at the same time, delete unbooked slots. Owner: frontend-developer · Requirements: A2, N1, N4
import { useState, type FormEvent } from "react";
import type { AdminSlot, Location } from "../../shared/types";
import { formatEasternDay, formatEasternTime } from "../../shared/time";
import { LIMITS } from "../../shared/validation";
import { ApiRequestError, adminApi } from "../api/client";
import { TextField } from "../components/Field";
import { t } from "../content";
import { locationLabel } from "../lib/format";

interface Props {
  password: string;
  slots: AdminSlot[];
  onChanged: () => void;
  onAnnounce: (msg: string) => void;
  onAuthError: () => void;
}

export function Availability({ password, slots, onChanged, onAnnounce, onAuthError }: Props) {
  const [date, setDate] = useState("");
  const [dates, setDates] = useState<string[]>([]);
  const [time, setTime] = useState("14:00");
  const [duration, setDuration] = useState("60");
  const [location, setLocation] = useState<Location>("studio");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const addDate = () => {
    if (!date) return;
    setDates((d) => (d.includes(date) ? d : [...d, date].sort()));
    setDate("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const all = date && !dates.includes(date) ? [...dates, date].sort() : dates;
    if (!all.length) {
      setDateError(t("admin.slots.noDates"));
      document.getElementById("slot-date")?.focus();
      return;
    }
    setDateError(undefined);
    setBusy(true);
    setError(null);
    try {
      const r = await adminApi.createSlots(password, {
        dates: all,
        time,
        durationMinutes: Number(duration) || 60,
        location,
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      setDates([]);
      setDate("");
      setNote("");
      onAnnounce(r.slots.length === 1 ? t("admin.slots.added.one") : t("admin.slots.added", { n: r.slots.length }));
      onChanged();
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) return onAuthError();
      setError(err instanceof ApiRequestError && err.status === 400 ? err.message : t("common.networkError"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (slot: AdminSlot) => {
    try {
      await adminApi.deleteSlot(password, slot.id);
      onAnnounce(t("admin.slots.deleted"));
      onChanged();
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) return onAuthError();
      onAnnounce(err instanceof ApiRequestError && err.code === "slot_booked" ? t("admin.slots.cantDelete") : t("common.networkError"));
    }
  };

  return (
    <section aria-labelledby="availability-title">
      <h2 id="availability-title">{t("admin.slots.title")}</h2>
      <form onSubmit={submit} className="slot-form" noValidate>
        <h3>{t("admin.slots.add")}</h3>
        {error ? (
          <p className="banner banner-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="date-row">
          <TextField id="slot-date" type="date" label={t("admin.slots.date")} required value={date} error={dateError} onChange={(e) => setDate(e.target.value)} />
          <button type="button" className="button secondary" onClick={addDate} disabled={!date}>
            {t("admin.slots.addDate")}
          </button>
        </div>
        {dates.length ? (
          <div>
            <p id="dates-label">
              <strong>{t("admin.slots.dates")}</strong>
            </p>
            <ul className="plain date-chips" aria-labelledby="dates-label">
              {dates.map((d) => (
                <li key={d}>
                  {d}{" "}
                  <button type="button" className="button link-button" onClick={() => setDates((all) => all.filter((x) => x !== d))}>
                    Remove<span className="visually-hidden"> {d}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <TextField id="slot-time" type="time" label={t("admin.slots.time")} required value={time} onChange={(e) => setTime(e.target.value)} />
        <TextField
          id="slot-duration"
          type="number"
          min={15}
          max={240}
          step={15}
          label={t("admin.slots.duration")}
          required
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
        <fieldset className="field">
          <legend>
            {t("admin.slots.location")} <span className="req">{t("common.required")}</span>
          </legend>
          {(["studio", "remote"] as const).map((l) => (
            <label key={l} className="choice">
              <input type="radio" name="slot-location" value={l} checked={location === l} onChange={() => setLocation(l)} />
              {locationLabel(l)}
            </label>
          ))}
        </fieldset>
        <TextField id="slot-note" label={t("admin.slots.note")} maxLength={LIMITS.note} value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="submit" className="button primary" disabled={busy}>
          {t("admin.slots.add")}
        </button>
      </form>

      <div className="table-wrap">
        <table>
          <caption>{t("admin.slots.caption")}</caption>
          <thead>
            <tr>
              <th scope="col">Time (ET)</th>
              <th scope="col">Duration</th>
              <th scope="col">Location</th>
              <th scope="col">Note</th>
              <th scope="col">Status</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {slots.length === 0 ? (
              <tr>
                <td colSpan={6}>{t("admin.slots.none")}</td>
              </tr>
            ) : (
              slots.map((s) => {
                const label = `${formatEasternDay(s.start)}, ${formatEasternTime(s.start)}`;
                return (
                  <tr key={s.id}>
                    <td>{label}</td>
                    <td>{s.durationMinutes} min</td>
                    <td>{locationLabel(s.location)}</td>
                    <td>{s.note ?? ""}</td>
                    <td>{s.booked ? t("admin.slots.booked") : t("admin.slots.open")}</td>
                    <td>
                      {s.booked ? (
                        "—"
                      ) : (
                        <button type="button" className="button link-button" onClick={() => remove(s)}>
                          {t("admin.slots.delete")}
                          <span className="visually-hidden"> slot {label}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
