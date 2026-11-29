// Step 1: open slots grouped by Eastern day, as native radio inputs. Owner: frontend-developer · Requirements: G1, G3, N1, N4
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { PublicSlot } from "../../shared/types";
import { easternDateKey, formatEasternDay } from "../../shared/time";
import { api } from "../api/client";
import { FocusHeading } from "../components/FocusHeading";
import { t } from "../content";
import { slotLabel } from "../lib/format";

interface Props {
  focusOnMount: boolean;
  selectedId: string | null;
  banner: string | null;
  refreshKey: number;
  onContinue: (slot: PublicSlot) => void;
}

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; slots: PublicSlot[] };

export function PickTime({ focusOnMount, selectedId, banner, refreshKey, onContinue }: Props) {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [choice, setChoice] = useState<string | null>(selectedId);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoad({ state: "loading" });
    api
      .getSlots()
      .then((r) => alive && setLoad({ state: "ready", slots: r.slots }))
      .catch(() => alive && setLoad({ state: "error" }));
    return () => {
      alive = false;
    };
  }, [refreshKey, retry]);

  const groups = useMemo(() => {
    if (load.state !== "ready") return [];
    const map = new Map<string, PublicSlot[]>();
    for (const s of load.slots) {
      const k = easternDateKey(s.start);
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    return [...map.entries()];
  }, [load]);

  // Drop a selection that is no longer offered (e.g. just taken).
  useEffect(() => {
    if (load.state === "ready" && choice && !load.slots.some((s) => s.id === choice)) setChoice(null);
  }, [load, choice]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (load.state !== "ready") return;
    const slot = load.slots.find((s) => s.id === choice);
    if (!slot) {
      setError(t("pick.error.none"));
      document.querySelector<HTMLInputElement>('input[name="slot"]')?.focus();
      return;
    }
    onContinue(slot);
  };

  return (
    <section>
      <FocusHeading focusOnMount={focusOnMount}>{t("pick.title")}</FocusHeading>
      <p>{t("pick.intro")}</p>
      {banner ? (
        <p className="banner banner-warning" role="alert">
          {banner}
        </p>
      ) : null}

      {load.state === "loading" ? (
        <p role="status">{t("pick.loading")}</p>
      ) : load.state === "error" ? (
        <div role="alert" className="banner banner-error">
          <p>{t("common.networkError")}</p>
          <button type="button" className="button secondary" onClick={() => setRetry((n) => n + 1)}>
            {t("common.retry")}
          </button>
        </div>
      ) : load.slots.length === 0 ? (
        <p role="status" className="banner">
          {t("pick.empty")}
        </p>
      ) : (
        <form onSubmit={submit} noValidate>
          <fieldset className="slot-fieldset" aria-describedby={error ? "slot-error" : undefined}>
            <legend>
              {t("pick.legend")} <span className="req">{t("common.required")}</span>
            </legend>
            {error ? (
              <p id="slot-error" className="field-error">
                <span className="visually-hidden">Error: </span>
                {error}
              </p>
            ) : null}
            {groups.map(([day, slots]) => (
              <div key={day} className="slot-day">
                <h2>{formatEasternDay(slots[0]!.start)}</h2>
                <ul className="slot-list">
                  {slots.map((s) => (
                    <li key={s.id}>
                      <label className="slot-option">
                        <input
                          type="radio"
                          name="slot"
                          value={s.id}
                          checked={choice === s.id}
                          onChange={() => {
                            setChoice(s.id);
                            setError(null);
                          }}
                        />
                        <span>
                          <span className="visually-hidden">{formatEasternDay(s.start)}, </span>
                          {slotLabel(s)}
                          {s.note ? <span className="slot-note">{s.note}</span> : null}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </fieldset>
          <button type="submit" className="button primary">
            {t("pick.continue")}
          </button>
        </form>
      )}
    </section>
  );
}
