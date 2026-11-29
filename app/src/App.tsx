// Routes: "/" guest flow, "/admin", "/resources". Owner: frontend-developer · Requirements: G1, A1, R1
import { useEffect, useRef } from "react";
import { AdminPage } from "./admin/AdminPage";
import { Layout } from "./components/Layout";
import { GuestFlow } from "./guest/GuestFlow";
import { ResourcesPage } from "./resources/ResourcesPage";
import { usePath } from "./router";

export function App() {
  const path = usePath();
  const first = useRef(true);
  useEffect(() => {
    // On client-side navigation, move focus to the main region (WCAG 2.4.3).
    if (first.current) {
      first.current = false;
      return;
    }
    document.getElementById("main")?.focus();
  }, [path]);

  let page;
  if (path === "/admin") page = <AdminPage />;
  else if (path === "/resources") page = <ResourcesPage />;
  else page = <GuestFlow />;
  return <Layout>{page}</Layout>;
}
