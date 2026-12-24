// @ts-nocheck
(() => {
  "use strict";
  const app = window.BrowserSpaceUI;
  if (!app || app.dynamicIslandMounted) return;
  // Mark mounted only after the UI has been created successfully.
  app.dynamicIslandMounted = "mounting";

  // Single source of truth for the compact island size on every page.
  const RESTING_WIDTH = 175;
  const RESTING_HEIGHT = 30;

  const style = document.createElement("style");
  style.textContent = `
    .bs-island {
      --island-rest-width: ${RESTING_WIDTH}px;
      --island-rest-height: ${RESTING_HEIGHT}px;

      position: fixed;
      z-index: 2147483646;
      top: 9px;
      left: 50%;
      transform: translateX(-50%);
      transform-origin: top center;

      width: var(--island-rest-width);
      height: var(--island-rest-height);
      min-width: 0;

      overflow: hidden;
      isolation: isolate;
      box-sizing: border-box;

      border: 1px solid rgba(255,255,255,.14);
      border-radius: 27px;
      background: #020203;
      color: #f8f8fa;

      box-shadow:
        0 22px 65px rgba(0,0,0,.58),
        0 0 0 1px rgba(255,255,255,.025);

      font: 12px/1.25 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;

      transition:
        width .42s cubic-bezier(.22,1,.36,1),
        height .42s cubic-bezier(.22,1,.36,1),
        border-radius .32s ease,
        border-color .25s ease;

      pointer-events: auto;
      backface-visibility: hidden;
    }

    .bs-island[hidden] {
      display: none !important;
    }

    /* Resting Dynamic Island */
    .bs-island:not(.expanded) {
      border-radius: 999px;
    }

    /* Expanded Dynamic Island */
    .bs-island.expanded {
      border-radius: 27px;
      border-color: rgba(255,255,255,.12);
    }

    .bs-island * {
      box-sizing: border-box;
    }

    .bs-island-inner {
      position: relative;
      z-index: 2;
      width: 100%;
      min-width: 0;
      height: 100%;
    }

    .bs-island-content {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      width: 100%;
      min-width: 0;
      height: 100%;
      opacity: 0;
      transform: translateY(5px);
      transition: opacity .18s ease, transform .22s ease;
      pointer-events: none;
    }

    .bs-island.expanded .bs-island-content {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .bs-island-glow {
      position: absolute;
      inset: 0;
      z-index: 1;
      width: 100%;
      height: 100%;
      pointer-events: none;
      mix-blend-mode: screen;
    }

    .bs-island-main {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 0 14px;
      pointer-events: none;
      opacity: 1;
      transition: opacity .18s;
    }

    .bs-island.expanded .bs-island-main { opacity: 0; }

    .bs-island-activity {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      min-width: 0;
      color: #eaf7ff;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .bs-island-clock {
      color: rgba(255,255,255,.92);
      font: 600 12px/1 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      letter-spacing: .55px;
      font-variant-numeric: tabular-nums;
    }
    .bs-island-activity-icons {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
    }
    .bs-island-activity-icon {
      display: none;
      width: 15px;
      height: 15px;
      flex: none;
      align-items: center;
      justify-content: center;
      color: #a9e8ff;
      font-size: 14px;
      line-height: 1;
    }
    .bs-island.has-download-activity .bs-island-download-icon { display: inline-flex; }
    .bs-island.has-timer-activity .bs-island-timer-icon { display: inline-flex; }
    .bs-island-download-ring {
      --download-progress: 0deg;
      display: grid;
      place-items: center;
      width: 17px;
      height: 17px;
      border-radius: 50%;
      background: conic-gradient(#62d5ff, #8b7cff, #62d5ff var(--download-progress), #343746 var(--download-progress));
      animation: bs-download-ring 1.5s linear infinite;
    }
    .bs-island-download-ring::after {
      content: "↓";
      display: grid;
      place-items: center;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #08090d;
      color: #a9e8ff;
      font-size: 10px;
      line-height: 1;
    }
    .bs-island-timer-icon { color: #ffbd70; }
    .bs-island.has-timer-activity .bs-island-timer-icon { animation: bs-timer-tick 1.8s ease-in-out infinite; }
    .bs-island.download-complete .bs-island-download-ring {
      background: #48d597;
      animation: bs-download-success .5s ease both;
    }
    .bs-island.download-complete .bs-island-download-ring::after { content: "✓"; color: #55e3a4; }
    .bs-island.download-burst .bs-island-download-ring { animation: bs-download-pulse .55s ease-in-out infinite alternate, bs-download-ring 1.5s linear infinite; }
    .bs-island.download-burst .bs-island-activity { gap: 12px; }
    @keyframes bs-timer-tick { 50% { transform: scale(1.12); filter: drop-shadow(0 0 4px #ffbd7080); } }
    @keyframes bs-download-ring { to { filter: hue-rotate(55deg); } }
    @keyframes bs-download-pulse { from { transform: scale(.88); } to { transform: scale(1.12); } }
    @keyframes bs-download-success { 50% { transform: scale(1.2); } }

    .bs-island-toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 13px 8px;
      min-height: 60px;
      width: max-content;
      min-width: 100%;
    }

    .bs-island-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 0 0 auto;
      max-width: 190px;
    }

    .bs-island-dot {
      width: 8px;
      height: 8px;
      flex: none;
      border-radius: 50%;
      background: #ff9f5a;
      box-shadow: 0 0 12px #ff9f5a88;
    }

    .bs-island-dot.secure {
      background: #45dc8c;
      box-shadow: 0 0 12px #45dc8c66;
    }

    .bs-island-meta {
      min-width: 0;
      max-width: 150px;
    }

    .bs-island-title {
      overflow: hidden;
      color: #f7f7f8;
      font-size: 12px;
      font-weight: 700;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .bs-island-domain {
      margin-top: 3px;
      overflow: hidden;
      color: rgba(255,255,255,.48);
      font-size: 10px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .bs-island-count {
      flex: none;
      padding: 4px 7px;
      border-radius: 12px;
      background: rgba(255,255,255,.09);
      color: #c9c7d1;
      font-size: 10px;
    }

    .bs-island-btn {
      display: grid;
      place-items: center;
      flex: none;
      width: 29px;
      height: 29px;
      padding: 0;
      border: 0;
      border-radius: 9px;
      background: transparent;
      color: #f2f1f5;
      font: inherit;
      font-size: 17px;
      line-height: 1;
      cursor: pointer;
      transition: background .16s, transform .16s;
    }

    .bs-island-btn:hover {
      background: rgba(255,255,255,.12);
      transform: translateY(-1px);
    }

    .bs-island-btn:focus-visible,
    .bs-island-address:focus-visible {
      outline: 2px solid #ffb35c;
      outline-offset: 2px;
    }

    .bs-island-address-wrap {
      display: flex;
      align-items: center;
      flex: 1 1 180px;
      min-width: 120px;
      max-width: 310px;
      height: 34px;
      gap: 7px;
      padding: 0 10px;
      border-radius: 18px;
      background: #101013;
      border: 1px solid rgba(255,255,255,.09);
      color: #aaa;
    }

    .bs-island-address {
      width: 100%;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      color: #f4f3f6;
      font: inherit;
      font-size: 11px;
    }

    .bs-island-address::placeholder {
      color: #777;
    }

    .bs-island-bookmark.bookmarked {
      color: #ffd166;
    }

    .bs-island-tabs {
      border: 1px solid rgba(255,255,255,.12);
      background: rgba(255,255,255,.08);
    }

    .bs-island-music {
      grid-column: span 2;
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
      padding: 8px 10px;
      border: 1px solid rgba(255,255,255,.1);
      border-radius: 13px;
      background: linear-gradient(120deg,rgba(132,98,255,.16),rgba(255,255,255,.045));
    }

    .bs-island-art {
      width: 34px;
      height: 34px;
      flex: none;
      display: grid;
      place-items: center;
      overflow: hidden;
      border-radius: 9px;
      background: linear-gradient(135deg,#7657d9,#e18b76);
      font-size: 17px;
    }

    .bs-island-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .bs-island-track {
      min-width: 0;
      flex: 1;
    }

    .bs-island-track-title,
    .bs-island-track-artist {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .bs-island-track-title {
      font-size: 10px;
      font-weight: 700;
      color: #f7f6fb;
    }

    .bs-island-track-artist {
      margin-top: 3px;
      font-size: 9px;
      color: #aaa6b7;
    }

    .bs-island-music-actions {
      display: flex;
      align-items: center;
      gap: 2px;
      flex: none;
    }

    .bs-island-music-actions button {
      width: 27px;
      height: 27px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: #f5f3fa;
      cursor: pointer;
      font-size: 13px;
    }

    .bs-island-music-actions button:hover {
      background: #ffffff1c;
    }

    .bs-island-music-actions .primary {
      background: #ffffff20;
    }

    .bs-island-music:has(.bs-island-track-title[data-empty="true"]) {
      opacity: .7;
    }

    @media(max-width:440px) {
      .bs-island-music {
        grid-column: span 2;
      }

      .bs-island-extras {
        grid-template-columns: repeat(2,minmax(0,1fr));
      }
    }

    .bs-island-feedback {
      position: absolute;
      top: calc(100% + 8px);
      left: 50%;
      z-index: 5;
      display: none;
      transform: translateX(-50%);
      max-width: min(360px,calc(100vw - 32px));
      padding: 7px 11px;
      border: 1px solid rgba(255,255,255,.13);
      border-radius: 12px;
      background: #17161e;
      color: #e9e9ee;
      box-shadow: 0 8px 24px #0008;
      font: 11px system-ui,sans-serif;
      white-space: nowrap;
    }

    .bs-island-feedback.show {
      display: block;
    }

    .bs-island-extras {
      display: grid;
      grid-template-columns: repeat(5,minmax(82px,1fr));
      gap: 7px;
      padding: 0 13px 13px;
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }

    .bs-island-feature {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      padding: 8px 9px;
      border: 1px solid rgba(255,255,255,.09);
      border-radius: 12px;
      background: rgba(255,255,255,.055);
      color: #e8e8ed;
      text-align: left;
      cursor: pointer;
    }

    .bs-island-feature:hover {
      background: rgba(255,255,255,.11);
      border-color: rgba(255,255,255,.16);
    }

    .bs-island-feature-icon {
      display: grid;
      place-items: center;
      width: 25px;
      height: 25px;
      flex: none;
      border-radius: 8px;
      background: rgba(255,255,255,.1);
      font-size: 13px;
    }

    .bs-island-feature-copy {
      min-width: 0;
    }

    .bs-island-feature-name {
      display: block;
      overflow: hidden;
      font-size: 10px;
      font-weight: 700;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .bs-island-feature-status {
      display: block;
      margin-top: 2px;
      color: #92929e;
      font-size: 8px;
      white-space: nowrap;
    }

    .bs-island-feature:disabled {
      opacity: .75;
      cursor: default;
    }

    @media(max-width:700px) {
      .bs-island-toolbar {
        gap: 5px;
        padding: 9px 9px 8px;
      }

      .bs-island-brand {
        max-width: 125px;
      }

      .bs-island-meta {
        max-width: 90px;
      }

      .bs-island-address-wrap {
        min-width: 90px;
        flex-basis: 120px;
      }

      .bs-island-extras {
        grid-template-columns: repeat(3,minmax(0,1fr));
      }
    }

    @media(max-width:440px) {
      .bs-island {
        top: 5px;
        width: calc(100vw - 24px);
      }

      .bs-island-toolbar {
        gap: 3px;
        padding: 8px 7px;
      }

      .bs-island-brand {
        max-width: 95px;
      }

      .bs-island-meta {
        max-width: 65px;
      }

      .bs-island-count {
        display: none;
      }

      .bs-island-address-wrap {
        min-width: 70px;
        flex-basis: 90px;
        padding: 0 7px;
      }

      .bs-island-btn {
        width: 26px;
        height: 28px;
      }

      .bs-island-extras {
        grid-template-columns: repeat(2,minmax(0,1fr));
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .bs-island,
      .bs-island * {
        transition: none !important;
        animation: none !important;
      }
    }
  `;

  app.root.appendChild(style);

  style.textContent += `
    .bs-island {
      box-sizing: border-box;
      max-width: calc(100vw - 16px);
      overflow: hidden;
    }

    .bs-island-inner {
      width: 100%;
      height: 100%;
      min-width: 0;
      overflow: hidden;
    }

    .bs-island-content {
      display: block;
      width: 100%;
      height: 100%;
      min-width: 0;
      overflow: hidden;
    }

    .bs-island-toolbar {
      width: 100%;
      min-width: 0;
      max-width: 100%;
      overflow: hidden;
      gap: 6px;
      padding: 9px 10px 7px;
      min-height: 54px;
    }

    .bs-island-brand {
      max-width: 118px;
    }

    .bs-island-meta {
      max-width: 85px;
    }

    .bs-island-address-wrap {
      min-width: 65px;
      flex: 1 1 auto;
      max-width: none;
    }

    .bs-island-extras {
      display: none !important;
    }

    .bs-island-pager {
      width: 100%;
      height: 117px;
      overflow: hidden;
      touch-action: pan-y;
      position: relative;
    }

    .bs-island-pages {
      display: flex;
      width: 100%;
      height: 100%;
      transition: transform .28s cubic-bezier(.22,1,.36,1);
      will-change: transform;
    }

    .bs-island-page {
      flex: 0 0 100%;
      width: 100%;
      height: 100%;
      min-width: 0;
      padding: 7px 13px 8px;
      overflow: hidden;
    }

    .bs-island-page-heading {
      display: flex;
      align-items: center;
      gap: 7px;
      margin-bottom: 10px;
      color: #f5f3fa;
    }

    .bs-island-page-heading>span {
      color: #ffb35c;
      font-size: 14px;
    }

    .bs-island-page-heading strong {
      font-size: 11px;
    }

    .bs-island-page-heading small {
      margin-left: auto;
      color: #8e8b98;
      font-size: 9px;
    }

    .bs-island-music {
      display: flex;
      width: 100%;
      height: 66px;
      grid-column: auto;
    }

    .bs-island-pagination {
      height: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding-bottom: 4px;
    }

    .bs-island-pagination button {
      width: 5px;
      height: 5px;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: #65616f;
      cursor: pointer;
      transition: width .2s, background .2s;
    }

    .bs-island-pagination button[aria-current="true"] {
      width: 17px;
      background: #ffb35c;
    }

    .bs-island-timer {
      height: 72px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 9px;
    }

    .bs-island-timer>strong {
      font-size: 35px;
      font-weight: 650;
      letter-spacing: 1px;
      font-variant-numeric: tabular-nums;
    }

    .bs-island-timer>div {
      display: flex;
      gap: 6px;
    }

    .bs-island-timer button,
    .bs-island-actions button,
    .bs-island-download-row button,
    .bs-island-text-btn {
      border: 1px solid #ffffff20;
      border-radius: 9px;
      background: #ffffff0d;
      color: #f3f1f7;
      padding: 7px 10px;
      font: inherit;
      font-size: 10px;
      cursor: pointer;
    }

    .bs-island-empty {
      display: block;
      padding: 16px 8px;
      color: #9693a0;
      font-size: 10px;
      text-align: center;
    }

    .bs-island-actions {
      display: flex;
      gap: 8px;
      align-items: center;
      justify-content: center;
      padding-top: 10px;
    }

    .bs-island-downloads {
      display: flex;
      flex-direction: column;
      gap: 5px;
      max-height: 78px;
      overflow: auto;
    }

    .bs-island-download-row {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      padding: 5px 7px;
      border: 1px solid #ffffff12;
      border-radius: 9px;
      background: #ffffff08;
    }

    .bs-island-download-name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #eee;
      font-size: 9px;
    }

    .bs-island-download-row small {
      color: #9693a0;
      font-size: 8px;
    }

    .bs-island-download-row button {
      padding: 4px 7px;
    }

    .bs-island-download-row button:disabled {
      opacity: .4;
      cursor: default;
    }

    .bs-island-text-btn {
      margin-left: auto;
      padding: 4px 7px;
    }

    @media(max-width:440px) {
      .bs-island-toolbar {
        gap: 3px;
        padding: 8px 7px;
      }

      .bs-island-brand {
        max-width: 82px;
      }

      .bs-island-meta {
        max-width: 55px;
      }

      .bs-island-count {
        display: none;
      }

      .bs-island-address-wrap {
        min-width: 48px;
        flex: 1 1 auto;
        padding: 0 6px;
      }

      .bs-island-btn {
        width: 24px;
        height: 27px;
      }
    }
  `;

  app.root.appendChild(style);

  style.textContent += `
    .bs-island{box-sizing:border-box;max-width:calc(100vw - 16px);overflow:hidden}
    .bs-island-inner{width:100%;height:100%;min-width:0;overflow:hidden}
    .bs-island-content{display:block;width:100%;height:100%;min-width:0;overflow:hidden}
    .bs-island-toolbar{width:100%;min-width:0;max-width:100%;overflow:hidden;gap:6px;padding:9px 10px 7px;min-height:54px}
    .bs-island-brand{max-width:118px}.bs-island-meta{max-width:85px}
    .bs-island-address-wrap{min-width:65px;flex:1 1 auto;max-width:none}
    .bs-island-extras{display:none!important}
    .bs-island-pager{width:100%;height:117px;overflow:hidden;touch-action:pan-y;position:relative}
    .bs-island-pages{display:flex;width:100%;height:100%;transition:transform .28s cubic-bezier(.22,1,.36,1);will-change:transform}
    .bs-island-page{flex:0 0 100%;width:100%;height:100%;min-width:0;padding:7px 13px 8px;overflow:hidden}
    .bs-island-page-heading{display:flex;align-items:center;gap:7px;margin-bottom:10px;color:#f5f3fa}
    .bs-island-page-heading>span{color:#ffb35c;font-size:14px}
    .bs-island-page-heading strong{font-size:11px}
    .bs-island-page-heading small{margin-left:auto;color:#8e8b98;font-size:9px}
    .bs-island-music{display:flex;width:100%;height:66px;grid-column:auto}
    .bs-island-pagination{height:22px;display:flex;align-items:center;justify-content:center;gap:7px;padding-bottom:4px}
    .bs-island-pagination button{width:5px;height:5px;padding:0;border:0;border-radius:8px;background:#65616f;cursor:pointer;transition:width .2s,background .2s}
    .bs-island-pagination button[aria-current="true"]{width:17px;background:#ffb35c}
    .bs-island-timer{height:72px;display:flex;align-items:center;justify-content:space-between;padding:0 9px}
    .bs-island-timer>strong{font-size:35px;font-weight:650;letter-spacing:1px;font-variant-numeric:tabular-nums}
    .bs-island-timer>div{display:flex;gap:6px}
    .bs-island-timer button,.bs-island-actions button,.bs-island-download-row button,.bs-island-text-btn{border:1px solid #ffffff20;border-radius:9px;background:#ffffff0d;color:#f3f1f7;padding:7px 10px;font:inherit;font-size:10px;cursor:pointer}
    .bs-island-empty{display:block;padding:16px 8px;color:#9693a0;font-size:10px;text-align:center}
    .bs-island-actions{display:flex;gap:8px;align-items:center;justify-content:center;padding-top:10px}
    .bs-island-downloads{display:flex;flex-direction:column;gap:5px;max-height:78px;overflow:auto}
    .bs-island-download-row{display:flex;align-items:center;gap:8px;min-width:0;padding:5px 7px;border:1px solid #ffffff12;border-radius:9px;background:#ffffff08}
    .bs-island-download-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#eee;font-size:9px}
    .bs-island-download-row small{color:#9693a0;font-size:8px}
    .bs-island-download-row button{padding:4px 7px}
    .bs-island-download-row button:disabled{opacity:.4;cursor:default}
    .bs-island-text-btn{margin-left:auto;padding:4px 7px}
    @media(max-width:440px){.bs-island-toolbar{gap:3px;padding:8px 7px}.bs-island-brand{max-width:82px}.bs-island-meta{max-width:55px}.bs-island-count{display:none}.bs-island-address-wrap{min-width:48px;flex:1 1 auto;padding:0 6px}.bs-island-btn{width:24px;height:27px}}
    /* Interaction mode switch */
    .bs-island-pagination {
      position: relative;
    }

    .bs-island-pagination .bs-island-mode-toggle {
      position: absolute;
      right: 9px;
      top: 1px;

      height: 19px;
      min-width: 43px;
      padding: 0 7px;

      border: 1px solid rgba(255,255,255,.14);
      border-radius: 7px;

      background: rgba(255,255,255,.07);
      color: #aaa6b7;

      font: 700 8px/1 Inter, sans-serif;
      letter-spacing: .5px;

      cursor: pointer;
      transition: background .16s, color .16s;
    }

    .bs-island-pagination .bs-island-mode-toggle:hover {
      background: rgba(255,255,255,.15);
      color: #fff;
    }

    .bs-island-pagination .bs-island-mode-toggle:focus-visible {
      outline: 2px solid #ffb35c;
      outline-offset: 2px;
    }
  `;

  const island = document.createElement("section");
  island.className = "bs-island";
  island.hidden = true;
  island.setAttribute("aria-label", "Browser Space Dynamic Island");
  island.innerHTML = `
    <div class="bs-island-main" aria-hidden="true"><div class="bs-island-activity"><time class="bs-island-clock" id="bsIslandClock">00:00</time><div class="bs-island-activity-icons"><span class="bs-island-activity-icon bs-island-download-icon"><span class="bs-island-download-ring"></span></span><span class="bs-island-activity-icon bs-island-timer-icon"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h6M12 14l3-3"/><circle cx="12" cy="14" r="8"/><path d="M17.5 5.5 19 4"/></svg></span></div></div></div>
    <div class="bs-island-inner"><div class="bs-island-content">
      <div class="bs-island-toolbar">
        <div class="bs-island-brand"><div class="bs-island-meta"><div class="bs-island-title">Browser Space</div><div class="bs-island-domain">Ready</div></div></div>
        <button class="bs-island-btn back" title="Back" aria-label="Back">‹</button>
        <button class="bs-island-btn forward" title="Forward" aria-label="Forward">›</button>
        <button class="bs-island-btn reload" title="Reload" aria-label="Reload">↻</button>
        <div class="bs-island-address-wrap"><span aria-hidden="true">⌕</span><input class="bs-island-address" type="text" spellcheck="false" autocomplete="off" aria-label="Address or search" placeholder="Search or enter address"></div>
        <button class="bs-island-btn bookmark"
          title="Bookmark this page"
          aria-label="Bookmark this page">☆</button>

        <button class="bs-island-btn downloads"
          title="Downloads"
          aria-label="Open downloads">↓</button>
        <button class="bs-island-btn bs-island-tabs"
          title="Toggle side panel"
          aria-label="Toggle side panel">▤</button>
      </div>
      <div class="bs-island-pager" aria-label="Browser Space tools">
        <div class="bs-island-pages">
          <section class="bs-island-page" data-page="0" aria-label="Music player">
            <div class="bs-island-page-heading"><span>♫</span><strong>Music</strong><small>Browser media</small></div>
            <div class="bs-island-music">
              <div class="bs-island-art" id="bsMusicArt">♫</div>
              <div class="bs-island-track">
                <span class="bs-island-track-title" id="bsMusicTitle">No media playing</span>
                <span class="bs-island-track-artist" id="bsMusicArtist">Play audio or video in a tab</span>
              </div>
              <div class="bs-island-music-actions">
                <button type="button" data-music="previous" aria-label="Previous track">|◀</button>
                <button type="button" class="primary" data-music="toggle" aria-label="Play or pause">▶</button>
                <button type="button" data-music="next" aria-label="Next track">▶|</button>
              </div>
            </div>
          </section>
          <section class="bs-island-page" data-page="1" aria-label="Focus timer">
            <div class="bs-island-page-heading"><span>◷</span><strong>Focus timer</strong><small>25 minute session</small></div>
            <div class="bs-island-timer"><strong id="bsTimerDisplay">25:00</strong><div><button type="button" data-timer="toggle">Start</button><button type="button" data-timer="reset">Reset</button></div></div>
          </section>
          <section class="bs-island-page" data-page="2" aria-label="Notifications">
            <div class="bs-island-page-heading"><span>✉</span><strong>Notifications</strong><small>Browser alerts</small></div>
            <div class="bs-island-empty">Notifications are not connected yet.</div>
          </section>
          <section class="bs-island-page" data-page="3" aria-label="Calls">
            <div class="bs-island-page-heading"><span>☎</span><strong>Calls</strong><small>Communication</small></div>
            <div class="bs-island-empty">No active calls.</div>
          </section>
          <section class="bs-island-page" data-page="4" aria-label="Downloads">
            <div class="bs-island-page-heading"><span>↓</span><strong>Downloads</strong><button type="button" class="bs-island-text-btn" data-open-downloads>View all</button></div>
            <div class="bs-island-downloads" id="bsDownloadsList"><span class="bs-island-empty">Loading downloads…</span></div>
          </section>
        </div>
      </div>
      <div class="bs-island-pagination" aria-label="Select tool page">
        <button type="button" data-page-dot="0" aria-label="Music" aria-current="true"></button>
        <button type="button" data-page-dot="1" aria-label="Focus timer"></button>
        <button type="button" data-page-dot="2" aria-label="Notifications"></button>
        <button type="button" data-page-dot="3" aria-label="Calls"></button>
        <button type="button" data-page-dot="4" aria-label="Downloads"></button>
        <button
          type="button"
          class="bs-island-mode-toggle"
          aria-label="Switch interaction mode"
          aria-pressed="false"
          title="Switch interaction mode"
        >
          HOVER
        </button>
      </div>
    </div></div>
    <canvas class="bs-island-glow" aria-hidden="true"></canvas>
    <div class="bs-island-feedback" role="status" aria-live="polite"></div>`;
  app.root.appendChild(island);

  const $ = (selector) => island.querySelector(selector);
  const address = $(".bs-island-address");
  const content = $(".bs-island-content");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let expanded = false;
  let collapseTimer = null;
  let feedbackTimer = null;
  let refreshRevision = 0;

  // Dynamic Island interaction mode. Keep this setting in extension storage
  // so this module does not depend on the core settings schema being updated.
  let interactionMode = "hover";

  function renderInteractionMode() {
    const button = $(".bs-island-mode-toggle");
    if (!button) return;

    const clickMode = interactionMode === "click";

    button.textContent = clickMode ? "CLICK" : "HOVER";
    button.title = clickMode
      ? "Click mode: click outside to collapse"
      : "Hover mode: move away to collapse";

    button.setAttribute(
      "aria-label",
      `Interaction mode: ${clickMode ? "Click" : "Hover"}. Click to switch.`,
    );

    button.setAttribute("aria-pressed", String(clickMode));
  }

  function setInteractionMode(mode) {
    if (mode !== "hover" && mode !== "click") return;

    const previousMode = interactionMode;
    interactionMode = mode;
    renderInteractionMode();

    if (mode === "click") {
      cancelCollapse();
    } else if (
      !island.matches(":hover") &&
      !island.contains(document.activeElement)
    ) {
      scheduleCollapse();
    }

    chrome.storage.local.set({ dynamicIslandInteractionMode: mode }, () => {
      if (chrome.runtime.lastError) {
        interactionMode = previousMode;
        renderInteractionMode();
        feedback("Could not save interaction mode");
      }
    });
  }

  renderInteractionMode();

  // Restore the user's last selected mode on startup.
  chrome.storage.local.get("dynamicIslandInteractionMode", (stored) => {
    const savedMode = stored?.dynamicIslandInteractionMode;
    if (savedMode === "hover" || savedMode === "click") {
      interactionMode = savedMode;
      renderInteractionMode();
      if (interactionMode === "click") cancelCollapse();
    }
  });

  $(".bs-island-mode-toggle").addEventListener("click", (event) => {
    event.stopPropagation();

    setInteractionMode(interactionMode === "hover" ? "click" : "hover");
  });

  function setExpanded(value) {
    expanded = Boolean(value);

    island.classList.toggle("expanded", expanded);
    island.setAttribute("aria-expanded", String(expanded));

    if (expanded) {
      const expandedWidth = Math.min(520, Math.max(280, window.innerWidth - 24));
      island.style.width = `${expandedWidth}px`;
      island.style.height = "208px";
    } else {
      island.style.width = `${RESTING_WIDTH}px`;
      island.style.height = `${RESTING_HEIGHT}px`;
      updateActivityWidth();
    }

    if (expanded) {
      cancelCollapse();
    }
  }

  // Initialize the compact visual size before the first pointer interaction.
  setExpanded(false);

  // Download activity is deliberately independent from the normal expanded state.
  // This lets a download briefly animate the resting island without opening its toolbar.
  const downloadActivity = new Map();
  let downloadBurstTimer = null;
  let downloadCompleteTimer = null;
  let downloadLastState = new Map();

  function setActivityRestingSize() {
    if (expanded) return;
    island.style.width = `${RESTING_WIDTH}px`;
    island.style.height = `${RESTING_HEIGHT}px`;
  }

  function updateActivityWidth() {
    if (expanded) return;
    const activeCount = Number(island.classList.contains("has-download-activity")) + Number(island.classList.contains("has-timer-activity"));
    // Keep the standard resting width; grow only when the active icon row needs more room.
    const requiredWidth = 88 + (activeCount * 27);
    island.style.width = `${Math.max(RESTING_WIDTH, Math.min(250, requiredWidth))}px`;
  }

  function renderDownloadActivity() {
    const count = downloadActivity.size;
    const complete = count === 0 && island.classList.contains("download-complete");
    island.classList.toggle("has-download-activity", count > 0 || complete);
    const ring = $(".bs-island-download-ring");
    if (count > 0) {
      const items = [...downloadActivity.values()];
      const total = items.reduce((sum, item) => sum + (item.totalBytes || 0), 0);
      const received = items.reduce((sum, item) => sum + (item.bytesReceived || 0), 0);
      const progress = total > 0 ? Math.max(0, Math.min(360, received / total * 360)) : 0;
      ring.style.setProperty("--download-progress", `${progress}deg`);
    }
    updateActivityWidth();
  }

  function showDownloadBurst() {
    if (expanded || island.hidden) return;
    clearTimeout(downloadBurstTimer);
    clearTimeout(downloadCompleteTimer);
    island.classList.remove("download-complete");
    island.classList.add("download-burst");
    island.style.width = `${RESTING_WIDTH}px`;
    island.style.height = `${RESTING_HEIGHT + 3}px`;
    downloadBurstTimer = setTimeout(() => {
      island.classList.remove("download-burst");
      setActivityRestingSize();
    }, reducedMotion.matches ? 0 : 1250);
  }

  function handleDownloadActivity(download) {
    if (!download || !Number.isInteger(download.id)) return;
    const previous = downloadLastState.get(download.id);
    // Ignore delayed progress snapshots that arrive after the completion event.
    if (previous === "complete" && download.state !== "complete") return;
    downloadLastState.set(download.id, download.state);
    if (downloadLastState.size > 200) {
      const oldestId = downloadLastState.keys().next().value;
      downloadLastState.delete(oldestId);
    }

    if (download.state === "in_progress" || download.state === "interrupted") {
      if (download.state === "in_progress") {
        downloadActivity.set(download.id, download);
        if (previous !== "in_progress") showDownloadBurst();
      } else {
        downloadActivity.delete(download.id);
      }
      island.classList.remove("download-complete");
      renderDownloadActivity();
      return;
    }

    if (download.state === "complete") {
      downloadActivity.delete(download.id);
      if (previous === "in_progress" || previous === undefined) {
        if (downloadActivity.size === 0) {
          clearTimeout(downloadBurstTimer);
          island.classList.remove("download-burst");
          island.classList.add("download-complete");
          renderDownloadActivity();
          clearTimeout(downloadCompleteTimer);
          downloadCompleteTimer = setTimeout(() => {
            island.classList.remove("download-complete", "has-download-activity");
            renderDownloadActivity();
            setActivityRestingSize();
          }, reducedMotion.matches ? 500 : 1100);
        } else {
          renderDownloadActivity();
        }
      } else {
        renderDownloadActivity();
      }
    }
  }

  function measure() {
    // Deliberately fixed dimensions: content must scroll inside the pager, never resize the island.
    if (!expanded) return;
    const expandedWidth = Math.min(520, Math.max(280, window.innerWidth - 24));
    island.style.width = `${expandedWidth}px`;
    island.style.height = "208px";
  }
  function cancelCollapse() {
    clearTimeout(collapseTimer);
    collapseTimer = null;
  }
  function scheduleCollapse() {
    cancelCollapse();
    collapseTimer = setTimeout(() => {
      if (
        interactionMode === "hover" &&
        !island.matches(":hover") &&
        !island.contains(document.activeElement)
      ) {
        setExpanded(false);
      }
    }, 1400);
  }
  function feedback(message) {
    const node = $(".bs-island-feedback");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => node.classList.remove("show"), 1800);
  }

  async function refresh() {
    if (!app.isDashboard && !app.state.settings.floatingToolbarEnabled) return;

    const revision = ++refreshRevision;
    const active = await app.send({ type: "GET_ACTIVE_TAB" });

    if (revision !== refreshRevision || !active?.ok) return;

    address.value = active.tab.url || "";

    const bookmark = $(".bookmark");
    bookmark.textContent = active.tab.bookmarked ? "★" : "☆";
    bookmark.classList.toggle("bookmarked", active.tab.bookmarked);

    let domain = "New tab";

    try {
      domain =
        new URL(active.tab.url).hostname.replace(/^www\./, "") || "New tab";
    } catch {}

    $(".bs-island-title").textContent = active.tab.title || "Browser Space";
    $(".bs-island-domain").textContent = domain;

    // Status dot is optional because it was removed from the UI.
    const statusDot = $(".bs-island-dot");

    if (statusDot) {
      statusDot.classList.toggle(
        "secure",
        /^https:/i.test(active.tab.url || ""),
      );
    }

    if (expanded) requestAnimationFrame(measure);

    refreshMusic();
  }

  // Track pointer type for touch-device compatibility and preserve the glow.
  let lastPointerType = "mouse";

  // Hover mode: expand on hover and collapse after the pointer leaves.
  island.addEventListener("pointerenter", (event) => {
    if (interactionMode !== "hover" || event.pointerType === "touch") return;
    cancelCollapse();
    setExpanded(true);
  });

  island.addEventListener("pointerleave", (event) => {
    if (interactionMode === "hover" && event.pointerType !== "touch") {
      scheduleCollapse();
    }
  });

  // Click mode: click the island to expand; a later outside click collapses it.
  // Touch users retain tap-to-expand behavior in hover mode as a fallback.
  island.addEventListener("click", () => {
    if (expanded) return;

    if (interactionMode === "click") {
      cancelCollapse();
      setExpanded(true);
    } else if (lastPointerType === "touch") {
      setExpanded(true);
      scheduleCollapse();
    }
  });

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (interactionMode !== "click" || !expanded) return;
      const path = event.composedPath?.() || [];
      const clickedInside =
        path.includes(island) || island.contains(event.target);
      if (!clickedInside) {
        cancelCollapse();
        setExpanded(false);
      }
    },
    true,
  );

  island.addEventListener("focusin", () => {
    cancelCollapse();
    setExpanded(true);
  });

  island.addEventListener("focusout", (event) => {
    if (interactionMode === "hover" && !island.contains(event.relatedTarget)) {
      scheduleCollapse();
    }
  });

  island.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      address.blur();
      cancelCollapse();
      setExpanded(false);
    }
  });
  $(".back").addEventListener("click", async () => {
    const result = await app.send({ type: "GO_BACK" });
    if (!result?.ok) feedback(result?.error || "Cannot go back");
  });
  $(".forward").addEventListener("click", async () => {
    const result = await app.send({ type: "GO_FORWARD" });
    if (!result?.ok) feedback(result?.error || "Cannot go forward");
  });
  $(".reload").addEventListener("click", () =>
    app.send({ type: "RELOAD_TAB" }),
  );
  $(".bookmark").addEventListener("click", async () => {
    const result = await app.send({ type: "TOGGLE_BOOKMARK" });
    if (result?.ok) {
      await refresh();
      feedback(result.bookmarked ? "Bookmark added" : "Bookmark removed");
    } else feedback(result?.error || "Bookmark unavailable");
  });
  $(".bs-island-tabs").addEventListener("click", async () => {
    await app.setSetting("leftTabbarOpen", !app.state.settings.leftTabbarOpen);
  });
  $(".downloads").addEventListener("click", async () => {
    const result = await app.send({
      type: "OPEN_DOWNLOADS",
    });

    if (!result?.ok) {
      feedback(result?.error || "Unable to open downloads");
    }
  });
  address.addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
      const result = await app.send({ type: "NAVIGATE", value: address.value });
      address.blur();
      if (!result?.ok) feedback(result?.error || "Navigation failed");
    } else if (event.key === "Escape") {
      await refresh();
      address.blur();
    }
  });
  address.addEventListener("focus", () => address.select());

  const pagesTrack = $(".bs-island-pages");
  const pageDots = [...island.querySelectorAll("[data-page-dot]")];
  let activePage = 0;
  function showPage(index) {
    activePage = Math.max(0, Math.min(4, index));

    pagesTrack.style.transform = `translateX(-${activePage * 100}%)`;

    pageDots.forEach((dot, i) => {
      dot.setAttribute("aria-current", String(i === activePage));
    });

    if (activePage === 4) refreshDownloads();
    if (activePage === 0) refreshMusic();
  }
  pageDots.forEach((dot) =>
    dot.addEventListener("click", () => showPage(Number(dot.dataset.pageDot))),
  );

  // Two-finger horizontal trackpad swipe
  let wheelLocked = false;
  let wheelDeltaX = 0;

  pagesTrack.addEventListener(
    "wheel",
    (event) => {
      // Ignore normal vertical scrolling
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

      event.preventDefault();

      if (wheelLocked) return;

      wheelDeltaX += event.deltaX;

      if (Math.abs(wheelDeltaX) >= 45) {
        showPage(activePage + (wheelDeltaX > 0 ? 1 : -1));

        wheelDeltaX = 0;
        wheelLocked = true;

        // Prevent trackpad inertia from skipping multiple pages
        setTimeout(() => {
          wheelLocked = false;
        }, 400);
      }
    },
    { passive: false },
  );

  let swipeStartX = null;

  pagesTrack.addEventListener("pointerdown", (event) => {
    swipeStartX = event.clientX;
  });

  pagesTrack.addEventListener("pointerup", (event) => {
    if (swipeStartX === null) return;

    const delta = event.clientX - swipeStartX;
    swipeStartX = null;

    if (Math.abs(delta) > 45) {
      showPage(activePage + (delta < 0 ? 1 : -1));
    }
  });

  pagesTrack.addEventListener("pointercancel", () => {
    swipeStartX = null;
  });

  // Always-visible local clock in 24-hour format; update only when the displayed minute changes.
  const islandClock = $("#bsIslandClock");
  let lastClockText = "";
  function renderIslandClock() {
    const now = new Date();
    const value = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    if (value !== lastClockText) {
      islandClock.textContent = value;
      lastClockText = value;
    }
  }
  renderIslandClock();
  const clockInterval = setInterval(renderIslandClock, 1000);

  let timerRemaining = 25 * 60;
  let timerRunning = false;
  let timerInterval = null;
  const timerDisplay = $("#bsTimerDisplay");
  function renderTimer() {
    timerDisplay.textContent = `${String(Math.floor(timerRemaining / 60)).padStart(2, "0")}:${String(timerRemaining % 60).padStart(2, "0")}`;
    $('[data-timer="toggle"]').textContent = timerRunning ? "Pause" : "Start";
    island.classList.toggle("has-timer-activity", timerRunning);
    updateActivityWidth();
  }
  $('[data-timer="toggle"]').addEventListener("click", () => {
    timerRunning = !timerRunning;
    clearInterval(timerInterval);
    if (timerRunning)
      timerInterval = setInterval(() => {
        timerRemaining = Math.max(0, timerRemaining - 1);
        if (!timerRemaining) {
          timerRunning = false;
          clearInterval(timerInterval);
          feedback("Focus session complete");
        }
        renderTimer();
      }, 1000);
    renderTimer();
  });
  $('[data-timer="reset"]').addEventListener("click", () => {
    timerRunning = false;
    clearInterval(timerInterval);
    timerRemaining = 25 * 60;
    renderTimer();
  });
  renderTimer();

  const downloadsList = $("#bsDownloadsList");
  let downloadsBusy = false;
  async function refreshDownloads() {
    if (downloadsBusy) return;
    downloadsBusy = true;
    try {
      const result = await app.send({ type: "GET_DOWNLOADS" });
      downloadsList.replaceChildren();
      if (!result?.ok || !result.downloads?.length) {
        const empty = document.createElement("span");
        empty.className = "bs-island-empty";
        empty.textContent = result?.error || "No recent downloads.";
        downloadsList.append(empty);
        return;
      }
      result.downloads.slice(0, 4).forEach((item) => {
        const row = document.createElement("div");
        row.className = "bs-island-download-row";
        const name = document.createElement("span");
        name.className = "bs-island-download-name";
        name.textContent = String(item.filename || "Download")
          .split(/[\\/]/)
          .pop();
        const status = document.createElement("small");
        status.textContent =
          item.state === "complete" ? "Complete" : item.state;
        const open = document.createElement("button");
        open.textContent = "Open";
        open.disabled = item.state !== "complete" || !item.exists;
        open.addEventListener("click", () =>
          app.send({ type: "OPEN_DOWNLOAD", downloadId: item.id }),
        );
        row.append(name, status, open);
        downloadsList.append(row);
      });
    } catch {
      downloadsList.textContent = "Could not load downloads.";
    } finally {
      downloadsBusy = false;
    }
  }
  $("[data-open-downloads]").addEventListener("click", () =>
    app.send({ type: "OPEN_DOWNLOADS" }),
  );

  const musicTitle = $("#bsMusicTitle");
  const musicArtist = $("#bsMusicArtist");
  const musicArt = $("#bsMusicArt");
  const musicToggle = $('[data-music="toggle"]');
  let lastMediaState = null;
  let musicRefreshBusy = false;

  async function refreshMusic() {
    if (musicRefreshBusy || !app.state.settings.floatingToolbarEnabled) return;
    musicRefreshBusy = true;
    try {
      const state = await app.send({ type: "MUSIC_GET_STATE" });
      if (!state?.ok) {
        musicTitle.textContent = "No media playing";
        musicArtist.textContent = state?.error || "Play media in a browser tab";
        musicToggle.textContent = "▶";
        lastMediaState = null;
        return;
      }
      lastMediaState = state;
      musicTitle.textContent = state.available
        ? state.title
        : "No media playing";
      musicArtist.textContent = state.available
        ? state.artist || state.site || "Browser media"
        : "Play audio or video in a tab";
      musicToggle.textContent = state.paused ? "▶" : "Ⅱ";
      musicToggle.setAttribute("aria-label", state.paused ? "Play" : "Pause");
      if (state.artwork && musicArt.dataset.src !== state.artwork) {
        const image = document.createElement("img");
        image.src = state.artwork;
        image.alt = "";
        image.referrerPolicy = "no-referrer";
        image.onerror = () => {
          musicArt.textContent = "♫";
          musicArt.dataset.src = "";
        };
        musicArt.replaceChildren(image);
        musicArt.dataset.src = state.artwork;
      } else if (!state.artwork) {
        musicArt.textContent = "♫";
        musicArt.dataset.src = "";
      }
    } catch (error) {
      musicTitle.textContent = "Media unavailable";
      musicArtist.textContent =
        error?.message || "Could not read browser media";
      musicToggle.textContent = "▶";
      lastMediaState = null;
    } finally {
      musicRefreshBusy = false;
    }
  }

  island.querySelectorAll("[data-music]").forEach((button) => {
    button.addEventListener("click", async () => {
      const key = button.dataset.music;
      const action =
        key === "toggle"
          ? lastMediaState?.paused === false
            ? "pause"
            : "play"
          : key;
      const result = await app.send({ type: "MUSIC_CONTROL", action });
      if (!result?.ok) feedback(result?.error || "Could not control media");
      await refreshMusic();
    });
  });

  const canvas = $(".bs-island-glow");
  const PALETTE = ["#ff5600", "#f6a2b1", "#ffb35c"];
  let glowFrame = null;
  let glowId = 0;

  // Original WebGL press glow from the supplied Dynamic Island reference.
  const VERTEX = `
    attribute vec2 aPosition;
    void main(){ gl_Position=vec4(aPosition,0.0,1.0); }
  `;
  const FRAGMENT = `
    precision mediump float;
    uniform vec2 uSize; uniform vec2 uCenter; uniform float uProgress; uniform float uScale;
    uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
    const float TAU=6.2831853;
    vec3 swirl(float k){
      k=fract(k)*3.0;
      return k<1.0?mix(uA,uB,k):k<2.0?mix(uB,uC,k-1.0):mix(uC,uA,k-2.0);
    }
    void main(){
      vec2 px=vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y);
      vec2 d=px-uCenter; float r=length(d); float reach=length(uSize)*.85;
      float ease=1.0-pow(1.0-uProgress,3.0); float radius=ease*reach;
      float width=16.0*uScale+radius*.25;
      float ring=exp(-pow((r-radius)/width,2.0));
      float fill=exp(-pow(r/(radius+1.0),2.0)*1.4)*.45;
      float angle=atan(d.y,d.x)/TAU;
      vec3 color=swirl(angle+uProgress*.6+r/reach*.5);
      float alpha=min(1.0,(ring+fill)*pow(1.0-uProgress,1.6));
      gl_FragColor=vec4(color*alpha,alpha);
    }
  `;

  function rgb(hex) {
    return [1, 3, 5].map(
      (index) => parseInt(hex.slice(index, index + 2), 16) / 255,
    );
  }

  function createGlow() {
    let gl = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
      });
    } catch {
      return null;
    }
    if (!gl) return null;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vertex || !fragment) return null;
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const loc = (name) => gl.getUniformLocation(program, name);
    const u = {
      size: loc("uSize"),
      center: loc("uCenter"),
      progress: loc("uProgress"),
      scale: loc("uScale"),
      a: loc("uA"),
      b: loc("uB"),
      c: loc("uC"),
    };
    return {
      draw(point, progress, dpr) {
        const [a, b, c] = PALETTE.map(rgb);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.size, canvas.width, canvas.height);
        gl.uniform2f(u.center, point.x * dpr, point.y * dpr);
        gl.uniform1f(u.progress, progress);
        gl.uniform1f(u.scale, dpr);
        gl.uniform3fv(u.a, a);
        gl.uniform3fv(u.b, b);
        gl.uniform3fv(u.c, c);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      clear() {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      },
    };
  }

  const glow = createGlow();
  function playGlow(event) {
    if (!glow || reducedMotion.matches) return;
    if (glowFrame !== null) cancelAnimationFrame(glowFrame);
    const rect = island.getBoundingClientRect();
    const hasPointer = event && (event.clientX || event.clientY);
    const point = {
      x: hasPointer ? event.clientX - rect.left : rect.width / 2,
      y: hasPointer ? event.clientY - rect.top : rect.height / 2,
    };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const start = performance.now();
    const id = ++glowId;
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    const draw = (now) => {
      if (id !== glowId || document.visibilityState !== "visible") {
        glow.clear();
        glowFrame = null;
        return;
      }
      const progress = Math.min(1, (now - start) / 900);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      glow.draw(point, progress, dpr);
      if (progress < 1) glowFrame = requestAnimationFrame(draw);
      else {
        glow.clear();
        glowFrame = null;
      }
    };
    glowFrame = requestAnimationFrame(draw);
  }

  island.addEventListener("pointerdown", (event) => {
    lastPointerType = event.pointerType || "mouse";
    playGlow(event);
  });

  function syncVisibility() {
    island.hidden = !(
      app.isDashboard || app.state.settings.floatingToolbarEnabled
    );
    if (!island.hidden) refresh();
    else setExpanded(false);
  }
  app.dynamicIslandMounted = true;
  app.on("ready", syncVisibility);
  app.on("settings", syncVisibility);
  app.on("island:refresh", refresh);
  app.on("island:download", handleDownloadActivity);
  if (app.state?.settings) syncVisibility();
  const musicPoll = setInterval(() => {
    if (!island.hidden && (expanded || document.visibilityState === "visible"))
      refreshMusic();
  }, 2500);
  window.addEventListener("resize", () => {
    if (expanded) measure();
  });
  window.addEventListener(
    "beforeunload",
    () => {
      cancelCollapse();
      clearTimeout(feedbackTimer);
      clearTimeout(downloadBurstTimer);
      clearTimeout(downloadCompleteTimer);
      clearInterval(musicPoll);
      clearInterval(clockInterval);
      clearInterval(timerInterval);
      if (glowFrame !== null) cancelAnimationFrame(glowFrame);
      glowId += 1;
    },
    { once: true },
  );
})();
