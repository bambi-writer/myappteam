// Error summary at the top of a form: receives focus, links to each field. Owner: frontend-developer · Requirements: G2, N1
import { useEffect, useRef } from "react";
import { t } from "../content";

export interface SummaryItem {
  fieldId: string;
  message: string;
}

export function ErrorSummary({ items, focusKey }: { items: SummaryItem[]; focusKey: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (items.length) ref.current?.focus();
    // focusKey changes on every failed submit so focus moves even if the errors are the same.
  }, [focusKey, items.length]);
  if (!items.length) return null;
  return (
    <div className="error-summary" role="alert" tabIndex={-1} ref={ref} aria-labelledby="error-summary-title">
      <h2 id="error-summary-title">
        {items.length === 1 ? t("details.errorSummary.one") : t("details.errorSummary", { n: items.length })}
      </h2>
      <ul>
        {items.map((item) => (
          <li key={item.fieldId}>
            <a
              href={`#${item.fieldId}`}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(item.fieldId);
                el?.focus();
                el?.scrollIntoView({ block: "center" });
              }}
            >
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
