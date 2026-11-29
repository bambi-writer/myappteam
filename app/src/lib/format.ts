// Display helpers over the shared Eastern-time functions. Owner: frontend-developer · Requirements: G1, G3, A1
import type { Location, PublicSlot } from "../../shared/types";
import { formatEasternDay, formatEasternTime } from "../../shared/time";
import { t } from "../content";

export function locationLabel(location: Location): string {
  return location === "studio" ? t("pick.location.studio") : t("pick.location.remote");
}

export function slotLabel(slot: PublicSlot): string {
  return `${formatEasternTime(slot.start)} · ${t("pick.minutes", { n: slot.durationMinutes })} · ${locationLabel(slot.location)}`;
}

export function slotFullLabel(slot: PublicSlot): string {
  return `${formatEasternDay(slot.start)}, ${slotLabel(slot)}`;
}
