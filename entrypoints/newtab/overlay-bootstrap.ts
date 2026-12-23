// @ts-nocheck
/**
 * Mount Browser Space overlays on its own New Tab page.
 * Kept separate from the React entrypoint so overlay failures never prevent
 * the dashboard itself from rendering.
 */
(() => {
  if (window.__browserSpaceDashboardOverlaysStarted) return;
  window.__browserSpaceDashboardOverlaysStarted = true;
  window.__browserSpaceDashboard = true;

  void (async () => {
    try {
      await import("../../src/content/core");
      await import("../../src/content/dynamic-island");
      await import("../../src/content/left-sidebar");
    } catch (error) {
      console.error("[Browser Space] Overlay initialization failed:", error);
    }
  })();
})();

// Mark this side-effect-only script as an ES module for TypeScript.
export {};
