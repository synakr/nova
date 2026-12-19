import "../../src/content/core";
import "../../src/content/dynamic-island";
import "../../src/content/left-sidebar";

export default defineContentScript({
  matches: ["<all_urls>"],
  runAt: "document_idle",
  allFrames: false,
  main() {},
});
