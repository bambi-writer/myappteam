// Step 3: confirmation with date/time in ET, what happens next and the .ics download.
// Owner: frontend-developer · Requirements: G3, N1, N3
import type { CreateBookingResponse } from "../../shared/types";
import { formatEasternRange } from "../../shared/time";
import { FocusHeading } from "../components/FocusHeading";
import { t } from "../content";
import { locationLabel } from "../lib/format";

export function Confirmation({ result, onAgain }: { result: CreateBookingResponse; onAgain: () => void }) {
  const b = result.booking;
  return (
    <section>
      <FocusHeading focusOnMount>{t("confirm.title")}</FocusHeading>
      <p role="status" className="banner banner-success">
        {t("confirm.status")}
      </p>
      <p className="lead">
        <strong>{formatEasternRange(b.start, b.durationMinutes)}</strong>
        <br />
        {locationLabel(b.location)}
      </p>
      <p>{t("confirm.session")}</p>
      <h2>{t("confirm.nextTitle")}</h2>
      <ul>
        <li>{t("confirm.next.details")}</li>
        <li>{t("confirm.next.reminder")}</li>
        <li>{t("confirm.next.camera")}</li>
      </ul>
      <p>{result.emailSent ? t("confirm.emailSent") : t("confirm.emailOff")}</p>
      <p className="actions">
        <a className="button primary" href={b.icsUrl} download="office-hours-recording.ics">
          {t("confirm.ics")}
        </a>
        <button type="button" className="button secondary" onClick={onAgain}>
          {t("confirm.again")}
        </button>
      </p>
    </section>
  );
}
