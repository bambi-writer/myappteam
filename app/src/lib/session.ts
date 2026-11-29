// Admin password kept in sessionStorage only (cleared when the tab closes), never in the URL or localStorage (ADR 0005).
// Owner: frontend-developer · Requirements: A1, N2
const KEY = "officehours.admin";

export function loadPassword(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function savePassword(pw: string): void {
  try {
    sessionStorage.setItem(KEY, pw);
  } catch {
    /* storage unavailable: stay signed in for this page view only */
  }
}

export function clearPassword(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
