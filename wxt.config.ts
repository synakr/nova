import { defineConfig } from "wxt";

export default defineConfig({
  manifest: {
    name: "Browser Space",
    version: "0.9.0",
    description: "Browser Space with a repaired Dynamic Island, tab dashboard, downloads, and browser media controls.",
    permissions: ["tabs", "storage", "scripting", "bookmarks", "downloads"],
    host_permissions: ["<all_urls>"],
    action: { default_title: "Browser Space" },
    chrome_url_overrides: { newtab: "newtab.html" },
    web_accessible_resources: [{ resources: ["assets/tick.mp3"], matches: ["<all_urls>"] }],
  },
});
