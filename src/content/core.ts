// @ts-nocheck
(() => {
  if (window.top !== window || window.__browserSpaceCore) return;
  window.__browserSpaceCore = true;

  const host = document.createElement("div");
  host.id = "browser-space-ui-host";
  host.style.cssText =
    "position:fixed;inset:0 auto 0 0;width:0;height:0;z-index:2147483647;pointer-events:none;";
  (document.documentElement || document.body).appendChild(host);

  const shadowRoot = host.attachShadow({ mode: "open" });
  const isDashboard =
    window.__browserSpaceDashboard === true ||
    (location.protocol === "chrome-extension:" &&
      /newtab\.html$/i.test(location.pathname));
  const state = {
    settings: {
      leftTabbarEnabled: false,
      floatingToolbarEnabled: false,
      leftTabbarOpen: false,
      dynamicIslandInteractionMode: "hover",
    },
  };
  const listeners = new Map();

  function emit(eventName, detail) {
    for (const callback of listeners.get(eventName) || []) callback(detail);
  }

  const api = {
    host,
    root: shadowRoot,
    state,
    isDashboard,
    send(message) {
      return new Promise((resolve) => {
        chrome.runtime.sendMessage(message, (response) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, error: chrome.runtime.lastError.message });
          } else {
            resolve(
              response || {
                ok: false,
                error: "No response from background service.",
              },
            );
          }
        });
      });
    },
    on(eventName, callback) {
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName).add(callback);
      return () => listeners.get(eventName)?.delete(callback);
    },
    async setSetting(key, value) {
      state.settings[key] = value;
      await chrome.storage.local.set({ [key]: value });
      emit("settings", { [key]: value });
    },
    renderHost() {
      const { leftTabbarEnabled, floatingToolbarEnabled } = state.settings;
      host.style.display =
        isDashboard || leftTabbarEnabled || floatingToolbarEnabled
          ? "block"
          : "none";
    },
  };

  window.BrowserSpaceUI = api;

  chrome.storage.local.get(state.settings, (stored) => {
    Object.assign(state.settings, stored);
    api.renderHost();
    emit("ready", state.settings);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const updated = {};
    for (const key of Object.keys(state.settings)) {
      if (changes[key]) {
        state.settings[key] = changes[key].newValue;
        updated[key] = changes[key].newValue;
      }
    }
    if (Object.keys(updated).length) {
      api.renderHost();
      emit("settings", updated);
    }
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type === "REFRESH_TABBAR") emit("tabs:refresh");
    if (message?.type === "REFRESH_TOOLBAR") emit("island:refresh");
    if (message?.type === "DOWNLOAD_ACTIVITY") emit("island:download", message.download);
  });

  function getMediaElements() {
    return [...document.querySelectorAll("video, audio")]
      .filter(
        (media) => Number.isFinite(media.duration) || media.readyState > 0,
      )
      .sort(
        (a, b) =>
          Number(b === document.querySelector("video")) -
          Number(a === document.querySelector("video")),
      );
  }

  function mediaState() {
    const media =
      getMediaElements().find((item) => !item.paused && !item.ended) ||
      getMediaElements()[0];
    const metadata = navigator.mediaSession?.metadata;
    const title = metadata?.title || document.title || "Media";
    const artist =
      metadata?.artist ||
      new URL(location.href).hostname.replace(/^www\\./, "");
    const artwork = metadata?.artwork?.slice(-1)[0]?.src || "";
    return {
      ok: true,
      available: Boolean(media),
      title,
      artist,
      artwork,
      paused: media ? media.paused : true,
      currentTime: media?.currentTime || 0,
      duration: Number.isFinite(media?.duration) ? media.duration : 0,
      site: location.hostname,
      url: location.href,
    };
  }

  async function controlMedia(action) {
    const media =
      getMediaElements().find((item) => !item.paused && !item.ended) ||
      getMediaElements()[0];
    if (!media)
      return {
        ok: false,
        error: "No controllable audio or video was found in this tab.",
      };

    try {
      if (action === "play" || action === "toggle") {
        if (action === "play" || media.paused) await media.play();
        else media.pause();
      } else if (action === "pause") {
        media.pause();
      } else if (action === "seek-back") {
        media.currentTime = Math.max(0, media.currentTime - 10);
      } else if (action === "seek-forward") {
        media.currentTime = Math.min(
          media.duration || Infinity,
          media.currentTime + 10,
        );
      } else if (action === "previous" || action === "next") {
        const selectors =
          action === "next"
            ? [
                "button.ytp-next-button",
                ".ytp-next-button",
                "[data-testid='control-button-skip-forward']",
              ]
            : [
                "button.ytp-prev-button",
                ".ytp-prev-button",
                "[data-testid='control-button-skip-back']",
              ];
        const pageControl = selectors
          .map((selector) => document.querySelector(selector))
          .find(Boolean);
        if (pageControl) pageControl.click();
        else if (action === "previous" && media.currentTime > 5)
          media.currentTime = 0;
        else if (action === "next")
          media.currentTime = Math.min(
            media.duration || Infinity,
            media.currentTime + 10,
          );
        else media.currentTime = 0;
      } else {
        return { ok: false, error: "Unsupported media action." };
      }
      return mediaState();
    } catch (error) {
      return {
        ok: false,
        error: error?.message || "The media action was blocked by the page.",
      };
    }
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type !== "BROWSER_SPACE_MEDIA") return;
    const action = message.action || "state";
    if (action === "state") sendResponse(mediaState());
    else controlMedia(action).then(sendResponse);
    return true;
  });
})();
