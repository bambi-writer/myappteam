// /resources: every link the project relies on. Owner: frontend-developer · Requirements: R1, N1, N5
import { useEffect } from "react";
import { FocusHeading } from "../components/FocusHeading";
import { t } from "../content";
import { RESOURCE_GROUPS } from "./links";

export function ResourcesPage() {
  useEffect(() => {
    document.title = `${t("resources.title")} · ${t("site.name")}`;
  }, []);
  return (
    <section>
      <FocusHeading focusOnMount={false}>{t("resources.title")}</FocusHeading>
      <p>{t("resources.intro")}</p>
      {RESOURCE_GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`res-${g.id}`}>
          <h2 id={`res-${g.id}`}>{g.title}</h2>
          <ul className="resource-list">
            {g.links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
                <span className="muted"> {l.why}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
