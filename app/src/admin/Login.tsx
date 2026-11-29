// Admin sign-in. No booking data is requested until the password is submitted. Owner: frontend-developer · Requirements: A1, N1, N2
import { useState, type FormEvent } from "react";
import { FocusHeading } from "../components/FocusHeading";
import { TextField } from "../components/Field";
import { t } from "../content";

export function Login({ message, busy, onSubmit }: { message: string | null; busy: boolean; onSubmit: (pw: string) => void }) {
  const [pw, setPw] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pw) onSubmit(pw);
  };
  return (
    <section>
      <FocusHeading focusOnMount={false}>{t("admin.login.title")}</FocusHeading>
      {message ? (
        <p className="banner banner-error" role="alert">
          {message}
        </p>
      ) : null}
      <form onSubmit={submit} className="narrow">
        <TextField
          id="admin-password"
          type="password"
          label={t("admin.login.password")}
          required
          autoComplete="current-password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        <button type="submit" className="button primary" disabled={busy}>
          {t("admin.login.submit")}
        </button>
      </form>
    </section>
  );
}
