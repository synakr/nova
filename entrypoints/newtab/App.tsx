import { useEffect } from "react";
import { dashboardMarkup } from "./dashboard-markup";
import "./dashboard.css";

export default function App() {
  useEffect(() => {
    // The dashboard is rendered first; controller and overlays initialize independently.
    void import("./controller").catch(error => {
      console.error("[Browser Space] Dashboard controller failed to initialize:", error);
    });
    void import("./overlay-bootstrap").catch(error => {
      console.error("[Browser Space] Overlay bootstrap failed to load:", error);
    });
  }, []);

  return <div id="browser-space-dashboard" dangerouslySetInnerHTML={{ __html: dashboardMarkup }} />;
}
