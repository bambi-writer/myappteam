// Tiny path router (no dependency). Owner: frontend-developer · Requirements: G1, A1, R1
import { useSyncExternalStore } from "react";

const EVENT = "app:navigate";

function subscribe(cb: () => void): () => void {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, () => window.location.pathname.replace(/\/+$/, "") || "/");
}

export function navigate(to: string): void {
  if (to === window.location.pathname) return;
  window.history.pushState({}, "", to);
  window.scrollTo(0, 0);
  window.dispatchEvent(new Event(EVENT));
}
