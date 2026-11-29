// Page frame on every route: skip link, header, main, footer nav with the Resources link.
// Owner: frontend-developer · Requirements: N1, N4, R1
import type { MouseEvent, ReactNode } from "react";
import { t } from "../content";
import { navigate } from "../router";

export function AppLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  const current = typeof window !== "undefined" && window.location.pathname === to;
  return (
    <a href={to} onClick={onClick} className={className} aria-current={current ? "page" : undefined}>
      {children}
    </a>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">
        {t("nav.skip")}
      </a>
      <header className="site-header">
        <div className="container">
          <AppLink to="/" className="site-name">
            {t("site.name")}
          </AppLink>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="container">
        {children}
      </main>
      <footer className="site-footer">
        <div className="container">
          <nav aria-label="Footer">
            <ul className="footer-links">
              <li>
                <AppLink to="/">{t("nav.book")}</AppLink>
              </li>
              <li>
                <AppLink to="/resources">{t("nav.resources")}</AppLink>
              </li>
              <li>
                <AppLink to="/admin">{t("nav.admin")}</AppLink>
              </li>
            </ul>
          </nav>
          <p className="muted small">{t("footer.privacy")}</p>
        </div>
      </footer>
    </>
  );
}
