// Guest flow on "/": pick a time → your details → confirmation. Owner: frontend-developer · Requirements: G1, G2, G3
import { useEffect, useState } from "react";
import type { CreateBookingResponse, PublicSlot } from "../../shared/types";
import { t } from "../content";
import { Confirmation } from "./Confirmation";
import { Details, emptyForm, type DetailsForm } from "./Details";
import { PickTime } from "./PickTime";

type Step = "pick" | "details" | "done";

export function GuestFlow() {
  const [step, setStep] = useState<Step>("pick");
  const [slot, setSlot] = useState<PublicSlot | null>(null);
  const [form, setForm] = useState<DetailsForm>(emptyForm);
  const [banner, setBanner] = useState<string | null>(null);
  const [result, setResult] = useState<CreateBookingResponse | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const titles: Record<Step, string> = { pick: t("pick.title"), details: t("details.title"), done: t("confirm.title") };
    document.title = `${titles[step]} · ${t("site.name")}`;
  }, [step]);

  const go = (next: Step) => {
    setMoved(true);
    setStep(next);
    window.scrollTo(0, 0);
  };

  if (step === "done" && result) {
    return (
      <Confirmation
        result={result}
        onAgain={() => {
          setResult(null);
          setSlot(null);
          setForm(emptyForm);
          setBanner(null);
          setRefreshKey((k) => k + 1);
          go("pick");
        }}
      />
    );
  }
  if (step === "details" && slot) {
    return (
      <Details
        slot={slot}
        form={form}
        setForm={setForm}
        onBack={() => {
          setBanner(null);
          go("pick");
        }}
        onSlotTaken={(reason) => {
          setSlot(null);
          setBanner(reason === "taken" ? t("booking.slot.taken") : t("booking.slot.gone"));
          setRefreshKey((k) => k + 1);
          go("pick");
        }}
        onBooked={(r) => {
          setResult(r);
          go("done");
        }}
      />
    );
  }
  return (
    <PickTime
      focusOnMount={moved}
      selectedId={slot?.id ?? null}
      banner={banner}
      refreshKey={refreshKey}
      onContinue={(s) => {
        setSlot(s);
        setBanner(null);
        go("details");
      }}
    />
  );
}
