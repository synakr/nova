import { useEffect } from "react";
import { dashboardMarkup } from "./dashboard-markup";
import "./dashboard.css";

export default function App() {
  useEffect(() => {
    // Mount the preserved dashboard controller only after its original DOM is in place.
    void import("./controller");
  }, []);

  return <div id="browser-space-dashboard" dangerouslySetInnerHTML={{ __html: dashboardMarkup }} />;
}
