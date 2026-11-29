// One booking: details, email status, room link + questions, send details, copy room request, cancel.
// Owner: frontend-developer · Requirements: A1, A3, A4, A5, G4, N1, N3
import { useEffect, useState } from "react";
import type { AdminBooking } from "../../shared/types";
import { formatEasternDay, formatEasternShort, formatEasternTime } from "../../shared/time";
import { LIMITS } from "../../shared/validation";
import { ApiRequestError, adminApi } from "../api/client";
import { TextArea, TextField } from "../components/Field";
import { t, type StringKey } from "../content";
import { copyText } from "../lib/clipboard";
import { locationLabel } from "../lib/format";

interface Props {
  booking: AdminBooking;
  password: string;
  emailEnabled: boolean;
  onChange: (b: AdminBooking) => void;
  onAnnounce: (msg: string) => void;
  onCopyFallback: (text: string) => void;
  onAuthError: () => void;
}

export function roomRequestText(b: AdminBooking): string {
  return t("admin.roomRequest", {
    date: formatEasternDay(b.start),
    time: formatEasternTime(b.start),
    minutes: b.durationMinutes,
    name: b.name,
  });
}

function sentLine(label: string, at: string | undefined, emailEnabled: boolean): string {
  if (at) return `${label}: ${t("admin.email.sentAt", { time: formatEasternShort(at) })}`;
  return `${label}: ${emailEnabled ? t("admin.email.notSent") : t("admin.email.notConfigured")}`;
}

export function BookingCard({ booking: b, password, emailEnabled, onChange, onAnnounce, onCopyFallback, onAuthError }: Props) {
  const [roomLink, setRoomLink] = useState(b.roomLink ?? "");
  const [questions, setQuestions] = useState(b.questions ?? "");
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRoomLink(b.roomLink ?? "");
    setQuestions(b.questions ?? "");
  }, [b.roomLink, b.questions]);

  const cancelled = b.status === "cancelled";
  const isPast = new Date(b.start).getTime() <= Date.now();
  const dirty = roomLink !== (b.roomLink ?? "") || questions !== (b.questions ?? "");
  const canSend = !cancelled && Boolean(b.roomLink) && !dirty;
  const title = `${b.name} — ${formatEasternDay(b.start)}, ${formatEasternTime(b.start)}`;

  const handle = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) return onAuthError();
      if (err instanceof ApiRequestError && err.code === "validation") {
        setFieldError(t("admin.roomLink.invalid"));
        return;
      }
      onAnnounce(err instanceof ApiRequestError && err.status && err.message !== "error" ? err.message : t("common.networkError"));
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    handle(async () => {
      setFieldError(undefined);
      const r = await adminApi.updateBooking(password, b.id, { roomLink, questions });
      onChange(r.booking);
      onAnnounce(t("admin.saved"));
    });

  const send = () =>
    handle(async () => {
      const resend = Boolean(b.detailsSentAt);
      if (resend && !window.confirm(t("admin.resendConfirm"))) return;
      const r = await adminApi.sendDetails(password, b.id, resend);
      onChange(r.booking);
      onAnnounce(r.emailSent && r.booking.detailsSentAt ? t("admin.detailsSent", { time: formatEasternShort(r.booking.detailsSentAt) }) : t("admin.detailsNotEmailed"));
    });

  const cancel = () =>
    handle(async () => {
      if (!window.confirm(t("admin.cancelConfirm"))) return;
      const r = await adminApi.cancelBooking(password, b.id);
      onChange(r.booking);
      onAnnounce(t("admin.cancelled"));
    });

  const copyRoom = async () => {
    const text = roomRequestText(b);
    if (await copyText(text)) onAnnounce(t("admin.copied.room"));
    else onCopyFallback(text);
  };

  const ids = (name: string) => `${name}-${b.id}`;

  return (
    <article className={`booking-card${cancelled ? " is-cancelled" : ""}`} aria-labelledby={ids("title")}>
      <h3 id={ids("title")}>{title}</h3>
      <dl className="booking-facts">
        <div>
          <dt>Status</dt>
          <dd>{t(`admin.status.${b.status}` as StringKey)}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{locationLabel(b.location)}</dd>
        </div>
        <div>
          <dt>Connection</dt>
          <dd>{t(`details.connection.${b.connection}` as StringKey)}</dd>
        </div>
        <div>
          <dt>Topic</dt>
          <dd className="pre">{b.topic}</dd>
        </div>
        {b.introduction ? (
          <div>
            <dt>Introduce as</dt>
            <dd>{b.introduction}</dd>
          </div>
        ) : null}
        {b.pronunciation ? (
          <div>
            <dt>Pronunciation</dt>
            <dd>{b.pronunciation}</dd>
          </div>
        ) : null}
        {b.needs ? (
          <div>
            <dt>Needs</dt>
            <dd className="pre">{b.needs}</dd>
          </div>
        ) : null}
        <div>
          <dt>Email</dt>
          <dd>{b.email}</dd>
        </div>
        {b.phone ? (
          <div>
            <dt>Phone</dt>
            <dd>{b.phone}</dd>
          </div>
        ) : null}
        <div>
          <dt>{t("admin.emails")}</dt>
          <dd>
            <ul className="plain">
              <li>{sentLine(t("admin.email.confirmation"), b.confirmationSentAt, emailEnabled)}</li>
              <li>{sentLine(t("admin.email.details"), b.detailsSentAt, emailEnabled)}</li>
              <li>{sentLine(t("admin.email.reminder"), b.reminderSentAt, emailEnabled)}</li>
            </ul>
          </dd>
        </div>
        {b.cancelledAt ? (
          <div>
            <dt>Cancelled</dt>
            <dd>{formatEasternShort(b.cancelledAt)}</dd>
          </div>
        ) : null}
      </dl>

      {!cancelled ? (
        <div className="booking-edit">
          <TextField
            id={ids("room")}
            type="url"
            label={t("admin.roomLink")}
            inputMode="url"
            maxLength={LIMITS.roomLink}
            value={roomLink}
            error={fieldError}
            onChange={(e) => setRoomLink(e.target.value)}
          />
          <TextArea id={ids("questions")} label={t("admin.questions")} maxLength={LIMITS.questions} value={questions} onChange={(e) => setQuestions(e.target.value)} />
          <div className="actions">
            <button type="button" className="button secondary" onClick={save} disabled={busy || !dirty}>
              {t("admin.save")}
              <span className="visually-hidden"> for {b.name}</span>
            </button>
            <button
              type="button"
              className="button primary"
              onClick={send}
              disabled={busy || !canSend || isPast}
              aria-describedby={!canSend ? ids("send-reason") : undefined}
            >
              {b.detailsSentAt ? t("admin.resendDetails") : t("admin.sendDetails")}
              <span className="visually-hidden"> to {b.name}</span>
            </button>
          </div>
          {!canSend ? (
            <p id={ids("send-reason")} className="hint">
              {t("admin.sendDisabled")}
            </p>
          ) : null}
          {b.detailsSentAt ? <p className="hint">{t("admin.detailsSent", { time: formatEasternShort(b.detailsSentAt) })}</p> : null}
        </div>
      ) : null}

      <div className="actions">
        <button type="button" className="button secondary" onClick={copyRoom}>
          {t("admin.copyRoom")}
          <span className="visually-hidden"> for {b.name}</span>
        </button>
        {!cancelled ? (
          <button type="button" className="button danger" onClick={cancel} disabled={busy}>
            {t("admin.cancel")}
            <span className="visually-hidden"> for {b.name}</span>
          </button>
        ) : null}
      </div>
    </article>
  );
}
