// /admin: password gate, then every booking (upcoming, then past/cancelled) and availability.
// Owner: frontend-developer · Requirements: A1–A6, N1, N2, N3
import { useCallback, useEffect, useState } from "react";
import type { AdminBooking, AdminSlot } from "../../shared/types";
import { ApiRequestError, adminApi } from "../api/client";
import { FocusHeading } from "../components/FocusHeading";
import { t } from "../content";
import { copyText } from "../lib/clipboard";
import { clearPassword, loadPassword, savePassword } from "../lib/session";
import { Availability } from "./Availability";
import { BookingCard } from "./BookingCard";
import { Login } from "./Login";

interface Data {
  bookings: AdminBooking[];
  slots: AdminSlot[];
  emailEnabled: boolean;
  inviteUrl: string;
}

export function AdminPage() {
  const [password, setPassword] = useState(loadPassword);
  const [data, setData] = useState<Data | null>(null);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [fallbackText, setFallbackText] = useState<string | null>(null);

  useEffect(() => {
    document.title = `${data ? t("admin.title") : t("admin.login.title")} · ${t("site.name")}`;
  }, [data]);

  const signOut = useCallback((message: string | null) => {
    clearPassword();
    setPassword("");
    setData(null);
    setLoginMessage(message);
  }, []);

  const announce = useCallback((msg: string) => {
    setFallbackText(null);
    setStatus("");
    // Clear then set so repeated identical messages are announced again.
    window.setTimeout(() => setStatus(msg), 50);
  }, []);

  const signedIn = data !== null;
  const load = useCallback(
    async (pw: string) => {
      setBusy(true);
      try {
        const [b, s] = await Promise.all([adminApi.listBookings(pw), adminApi.listSlots(pw)]);
        savePassword(pw);
        setPassword(pw);
        setLoginMessage(null);
        setData({ bookings: b.bookings, slots: s.slots, emailEnabled: b.emailEnabled, inviteUrl: b.inviteUrl });
      } catch (err) {
        const code = err instanceof ApiRequestError ? err.status : 0;
        if (code === 401) signOut(signedIn ? t("admin.login.expired") : t("admin.login.wrong"));
        else if (code === 503) signOut(t("admin.login.notSetUp"));
        else if (signedIn) announce(t("common.networkError"));
        else setLoginMessage(t("common.networkError"));
      } finally {
        setBusy(false);
      }
    },
    [signOut, signedIn, announce],
  );

  useEffect(() => {
    if (password && !data) void load(password);
    // Only on first mount with a stored password.
  }, []);

  const onAuthError = () => signOut(t("admin.login.expired"));

  if (!data) return <Login message={loginMessage} busy={busy} onSubmit={(pw) => void load(pw)} />;

  const now = Date.now();
  const upcoming = data.bookings.filter((b) => b.status !== "cancelled" && new Date(b.start).getTime() > now);
  const past = data.bookings.filter((b) => !upcoming.includes(b)).sort((a, b) => b.start.localeCompare(a.start));

  const updateBooking = (nb: AdminBooking) => {
    setData((d) => (d ? { ...d, bookings: d.bookings.map((b) => (b.id === nb.id ? nb : b)) } : d));
    if (nb.status === "cancelled") {
      void refreshSlots();
      // AX-1: the card moves to the collapsed past list; keep the user's place.
      window.setTimeout(() => document.getElementById("upcoming-title")?.focus(), 0);
    }
  };

  const refreshSlots = async () => {
    try {
      const s = await adminApi.listSlots(password);
      setData((d) => (d ? { ...d, slots: s.slots } : d));
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) onAuthError();
    }
  };

  const copyInvite = async () => {
    if (await copyText(data.inviteUrl)) announce(t("admin.copied.invite"));
    else showFallback(data.inviteUrl);
  };

  const showFallback = (text: string) => {
    announce(t("admin.copyFailed"));
    window.setTimeout(() => setFallbackText(text), 60);
  };

  const exportCsv = async () => {
    try {
      const blob = await adminApi.exportCsv(password);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `office-hours-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) return onAuthError();
      announce(t("common.networkError"));
    }
  };

  const card = (b: AdminBooking) => (
    <BookingCard
      key={b.id}
      booking={b}
      password={password}
      emailEnabled={data.emailEnabled}
      onChange={updateBooking}
      onAnnounce={announce}
      onCopyFallback={showFallback}
      onAuthError={onAuthError}
    />
  );

  return (
    <section>
      <FocusHeading focusOnMount>{t("admin.title")}</FocusHeading>
      <div className="toolbar actions">
        <button type="button" className="button secondary" onClick={copyInvite}>
          {t("admin.copyInvite")}
        </button>
        <button type="button" className="button secondary" onClick={exportCsv}>
          {t("admin.export")}
        </button>
        <button type="button" className="button secondary" onClick={() => void load(password)} disabled={busy}>
          {t("admin.refresh")}
        </button>
        <button type="button" className="button link-button" onClick={() => signOut(null)}>
          {t("admin.signOut")}
        </button>
      </div>
      <p role="status" aria-live="polite" className="status-line">
        {status}
      </p>
      {fallbackText ? (
        <div className="field">
          <label htmlFor="copy-fallback">Text to copy</label>
          <textarea id="copy-fallback" readOnly value={fallbackText} rows={3} onFocus={(e) => e.currentTarget.select()} />
        </div>
      ) : null}
      {!data.emailEnabled ? <p className="banner banner-warning">{t("admin.emailOff")}</p> : null}

      <section aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" tabIndex={-1}>
          {t("admin.upcoming")} ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? <p>{t("admin.empty")}</p> : upcoming.map(card)}
      </section>

      <section aria-labelledby="past-title">
        <h2 id="past-title">
          {t("admin.past")} ({past.length})
        </h2>
        {past.length ? (
          <details>
            <summary>Show {past.length} past and cancelled bookings</summary>
            {past.map(card)}
          </details>
        ) : null}
      </section>

      <Availability
        password={password}
        slots={data.slots}
        onChanged={() => void refreshSlots()}
        onAnnounce={announce}
        onAuthError={onAuthError}
      />
    </section>
  );
}
