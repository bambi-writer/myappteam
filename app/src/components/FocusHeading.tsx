// h1 that takes focus when a step changes, so screen-reader and keyboard users land on the new content.
// Owner: frontend-developer · Requirements: N1
import { useEffect, useRef, type ReactNode } from "react";

export function FocusHeading({ children, focusOnMount }: { children: ReactNode; focusOnMount: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusOnMount) ref.current?.focus();
  }, [focusOnMount]);
  return (
    <h1 tabIndex={-1} ref={ref}>
      {children}
    </h1>
  );
}
