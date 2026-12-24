// @ts-nocheck
(() => {
  const app = window.BrowserSpaceUI;
  if (!app || app.leftSidebarMounted) return;
  app.leftSidebarMounted = true;

  /* =========================================
     1. GLASSMORPHISM STYLES
  ========================================= */

  const style = document.createElement("style");

  style.textContent = `
    .bs-tab-edge {
      position: fixed;
      z-index: 2147483645;
      left: 0;
      top: 0;
      bottom: 0;
      width: 12px;
      pointer-events: auto;
      background: transparent;
    }

    .bs-tab-panel {
      pointer-events: auto;
      position: fixed;
      z-index: 2147483646;
      inset: 12px auto 12px 12px;
      width: min(480px, calc(100vw - 28px));
      max-height: calc(100vh - 24px);
      display: grid;
      grid-template-columns: minmax(0, 1.18fr) minmax(0, .82fr);
      transition:
        width 260ms cubic-bezier(.2,.85,.2,1),
        grid-template-columns 260ms cubic-bezier(.2,.85,.2,1),
        transform 330ms cubic-bezier(.2,.85,.2,1),
        opacity 250ms ease;
      overflow: hidden;
      color: #f5f6fa;
      background:
        radial-gradient(
          ellipse at 25% 0%,
          rgba(255,255,255,.16),
          transparent 45%
        ),
        linear-gradient(
          135deg,
          rgba(48,53,69,.76),
          rgba(18,22,34,.78) 55%,
          rgba(35,40,54,.76)
        );
      border: 1px solid rgba(255,255,255,.22);
      border-radius: 27px;
      box-shadow:
        0 28px 90px rgba(0,0,0,.45),
        inset 0 1px rgba(255,255,255,.22),
        inset 0 -1px rgba(255,255,255,.05);
      -webkit-backdrop-filter: blur(38px) saturate(180%);
      backdrop-filter: blur(38px) saturate(180%);
      font-family:
        -apple-system,
        BlinkMacSystemFont,
        "SF Pro Display",
        system-ui,
        sans-serif;
      transform: translateX(calc(-100% - 28px));
      opacity: .7;
      contain: layout paint;
    }

    .bs-tab-panel.open {
      transform: translateX(0);
      opacity: 1;
    }

    .bs-tab-panel.dashboard-collapsed {
      width: min(212px, calc(100vw - 28px));
      grid-template-columns: minmax(0, 1fr);
    }

    .bs-tab-panel.dashboard-collapsed .bs-tab-main {
      display: none;
    }

    .bs-tab-panel * {
      box-sizing: border-box;
    }

    .bs-tab-panel button,
    .bs-tab-panel input {
      font: inherit;
    }

    .bs-tab-panel::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      border-radius: inherit;
      background:
        linear-gradient(
          115deg,
          rgba(255,255,255,.07),
          transparent 35%,
          rgba(255,255,255,.035)
        );
    }

    .bs-tab-nav,
    .bs-tab-main {
      position: relative;
      z-index: 1;
      min-width: 0;
      min-height: 0;
    }

    /* LEFT NAVIGATION */

    .bs-tab-nav {
      display: flex;
      flex-direction: column;
      padding: 12px 9px 11px;
      background: rgba(8,11,18,.22);
      border-right: 1px solid rgba(255,255,255,.1);
    }

    .bs-tab-profile {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 5px;
      padding: 0;
      margin: 0;
      min-width: 0;
    }

    .bs-tab-collapse {
      display: grid;
      place-items: center;
      width: 27px;
      height: 27px;
      flex: 0 0 27px;
      padding: 0;
      border: 1px solid rgba(255,255,255,.13);
      border-radius: 8px;
      background: rgba(255,255,255,.08);
      color: #e9edf6;
      font-size: 15px;
      line-height: 1;
      cursor: pointer;
      transition: background .18s ease, transform .2s ease, border-color .18s ease;
    }

    .bs-tab-collapse:hover {
      background: rgba(255,255,255,.16);
    }

    .bs-tab-panel.dashboard-collapsed .bs-tab-collapse {
      transform: rotate(180deg);
    }

    .bs-tab-search-wrap {
      height: 32px;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0 8px;
      margin-bottom: 10px;
      border-radius: 10px;
      background: rgba(255,255,255,.09);
      border: 1px solid rgba(255,255,255,.12);
      color: #b8c0d0;
    }

    .bs-tab-search {
      width: 100%;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      color: #fff;
      font-size: 10px;
    }

    .bs-tab-search::placeholder {
      color: rgba(230,235,246,.5);
    }

    .bs-tabs-list {
      display: flex;
      flex-direction: column;
      gap: 3px;
      overflow: auto;
      min-height: 0;
      flex: 1;
      padding: 0 0 7px;
      scrollbar-width: thin;
      scrollbar-color: #657086 transparent;
    }

    .bs-tab-card {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 36px;
      padding: 6px 6px;
      border: 1px solid transparent;
      border-radius: 10px;
      background: transparent;
      color: #e9edf6;
      text-align: left;
      cursor: pointer;
      transition: background .18s ease, border-color .18s ease;
    }

    .bs-tab-card:hover {
      background: rgba(255,255,255,.09);
    }

    .bs-tab-card.active {
      background: linear-gradient(
        100deg,
        rgba(41,214,137,.22),
        rgba(41,214,137,.07)
      );
      border-color: rgba(74,236,165,.3);
    }

    .bs-tab-icon {
      width: 21px;
      height: 21px;
      flex: 0 0 21px;
      display: grid;
      place-items: center;
      overflow: hidden;
      border-radius: 7px;
      background: rgba(255,255,255,.14);
      font-size: 10px;
      font-weight: 800;
    }

    .bs-tab-favicon {
      width: 14px;
      height: 14px;
      object-fit: contain;
    }

    .bs-tab-card-copy {
      min-width: 0;
      flex: 1;
    }

    .bs-tab-name {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 12px;
      line-height: 1.3;
      font-weight: 600;
    }

    /* TAB ACTION BUTTONS */

    .bs-tab-actions {
      display: flex;
      align-items: center;
      gap: 2px;
      flex: 0 0 auto;
      margin-left: auto;
    }

    .bs-tab-action {
      display: grid;
      place-items: center;
      width: 23px;
      height: 23px;
      padding: 0;
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: #cbd2df;
      cursor: pointer;
      font-size: 13px;
      line-height: 1;
      opacity: .72;
    }

    .bs-tab-card:hover .bs-tab-action,
    .bs-tab-card:focus-within .bs-tab-action,
    .bs-tab-card.active .bs-tab-action {
      opacity: 1;
    }

    .bs-tab-action:hover {
      background: rgba(255,255,255,.13);
      color: #fff;
    }

    .bs-tab-action.remove:hover {
      background: rgba(255,100,110,.2);
      color: #ff9da4;
    }

    .bs-tab-action.bookmark {
      color: #ffd477;
    }

    .bs-tab-action.bookmark.is-bookmarked {
      opacity: 1;
      color: #ffd477;
      background: rgba(255,212,119,.13);
    }

    .bs-tab-nav-action.quick-open {
      width: auto;
      min-width: 0;
      flex: 1 1 0;
      gap: 5px;
      padding: 4px 6px;
      margin: 0;
      background: rgba(169,233,206,.11);
      border: 1px solid rgba(169,233,206,.2);
      color: #baf2d7;
      font-weight: 700;
      line-height: 1.2;
    }

    .bs-tab-quick-open-copy {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      min-width: 0;
      gap: 1px;
    }

    .bs-tab-nav-action.quick-open:hover {
      background: rgba(169,233,206,.19);
    }

    .bs-tab-nav-action.quick-open .quick-open-count {
      margin-left: auto;
      flex: 0 0 auto;
      min-width: 17px;
      padding: 1px 4px;
      border-radius: 999px;
      background: rgba(169,233,206,.14);
      text-align: center;
      font-size: 9px;
      line-height: 14px;
    }

    .bs-tab-nav-action.quick-open:disabled {
      opacity: .45;
      cursor: not-allowed;
    }

    .bs-tab-more-wrap {
      position: relative;
    }

    .bs-tab-more-menu {
      position: absolute;
      z-index: 20;
      min-width: 164px;
      max-width: min(220px, calc(100vw - 32px));
      padding: 5px;
      border: 1px solid rgba(255,255,255,.18);
      border-radius: 12px;
      background: rgba(25,29,41,.98);
      box-shadow: 0 14px 34px rgba(0,0,0,.42);
      -webkit-backdrop-filter: blur(18px);
      backdrop-filter: blur(18px);
    }

    .bs-tab-more-menu[hidden] {
      display: none !important;
    }

    .bs-tab-more-menu button {
      min-height: 32px;
      padding: 8px 10px;
      border-radius: 8px;
      font-size: 11px;
      white-space: nowrap;
    }

    .bs-tab-more-menu button:focus-visible {
      outline: 2px solid rgba(169,233,206,.9);
      outline-offset: -2px;
    }

    .bs-tab-more-wrap > .bs-tab-action[aria-expanded="true"] {
      opacity: 1;
      color: #fff;
      background: rgba(255,255,255,.16);
    }

    .bs-tab-nav-footer .quick-open.is-loading {
      opacity: .7;
      cursor: progress;
    }

    .bs-tab-more-menu button {
      display: block;
      width: 100%;
      padding: 7px 8px;
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: #e9edf6;
      text-align: left;
      font-size: 10px;
      cursor: pointer;
    }

    .bs-tab-more-menu button:hover {
      background: rgba(255,255,255,.1);
    }

    .bs-tab-nav-footer {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 0 0 8px;
      border-bottom: 1px solid rgba(255,255,255,.1);
      margin: 0 0 7px;
    }

    .bs-tab-nav-topline {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .bs-tab-quick-open-group {
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      min-width: 0;
      gap: 6px;
    }

    .bs-tab-quick-open-hint {
      display: block;
      color: rgba(220,230,240,.58);
      font-size: 7px;
      font-weight: 400;
      line-height: 1.1;
      letter-spacing: .1px;
    }

    .bs-tab-nav-footer .bs-tab-collapse {
      flex: 0 0 27px;
    }

    .bs-tab-nav-action {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 7px;
      border: 0;
      border-radius: 9px;
      background: transparent;
      color: #c4cad7;
      text-align: left;
      font-size: 10px;
      cursor: pointer;
    }

    .bs-tab-nav-action:hover {
      background: rgba(255,255,255,.09);
    }

    /* MAIN DASHBOARD */

    .bs-tab-main {
      min-width: 0;
      padding: 17px 15px 14px;
      overflow-y: auto;
      overflow-x: hidden;
      scrollbar-width: thin;
      scrollbar-color: #657086 transparent;
    }

    .bs-tab-main-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 17px;
    }

    .bs-tab-eyebrow {
      color: #aab3c4;
      font-size: 9px;
      font-weight: 750;
      letter-spacing: 1.25px;
      text-transform: uppercase;
    }

    .bs-tab-main-title {
      margin: 4px 0 3px;
      font-size: 23px;
      line-height: 1.1;
      font-weight: 760;
      letter-spacing: -.8px;
    }

    .bs-tab-main-subtitle {
      color: #aeb6c5;
      font-size: 10px;
    }

    /* ACTIVE TAB CARD */

    .bs-tab-active-card {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 9px;
      min-width: 0;
      padding: 10px;
      margin-bottom: 11px;
      border-radius: 18px;
      background: linear-gradient(
        120deg,
        rgba(255,255,255,.19),
        rgba(255,255,255,.055)
      );
      border: 1px solid rgba(255,255,255,.2);
      box-shadow:
        inset 0 1px rgba(255,255,255,.16),
        0 9px 25px rgba(0,0,0,.12);
    }

    .bs-tab-active-icon {
      width: 42px;
      height: 42px;
      flex: 0 0 42px;
      display: grid;
      place-items: center;
      border-radius: 15px;
      background: linear-gradient(145deg,#ffce84,#f08a75);
      color: #43251d;
      font-size: 19px;
      font-weight: 800;
      box-shadow: 0 8px 20px rgba(0,0,0,.18);
    }

    .bs-tab-active-copy {
      min-width: 0;
      flex: 1;
    }

    .bs-tab-active-label {
      color: #6ee6ac;
      font-size: 8px;
      font-weight: 800;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    .bs-tab-active-title {
      margin-top: 3px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14px;
      font-weight: 750;
    }

    .bs-tab-active-domain {
      margin-top: 2px;
      color: #b7c0d0;
      font-size: 10px;
    }

    .bs-tab-active-open {
      padding: 7px 9px;
      border: 1px solid rgba(255,255,255,.15);
      border-radius: 9px;
      background: rgba(255,255,255,.1);
      color: #fff;
      font-size: 9px;
      cursor: pointer;
    }

    /* COLORFUL PLACEHOLDER WIDGETS */

    .bs-tab-widget-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 132px), 1fr));
      gap: 7px;
      min-width: 0;
      margin-bottom: 12px;
    }

    .bs-tab-widget {
      min-width: 0;
      min-height: 72px;
      padding: 9px;
      border-radius: 13px;
      color: #171922;
      position: relative;
      overflow: hidden;
      box-shadow:
        inset 0 1px rgba(255,255,255,.6),
        0 8px 18px rgba(0,0,0,.12);
    }

    .bs-tab-widget::after {
      content: "";
      position: absolute;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      right: -24px;
      bottom: -40px;
      background: rgba(255,255,255,.24);
    }

    .bs-tab-widget.yellow {
      background: linear-gradient(135deg,#ffe77d,#ffc85f);
    }

    .bs-tab-widget.purple {
      background: linear-gradient(135deg,#e3b8ff,#c99aff);
    }

    .bs-tab-widget.green {
      background: linear-gradient(135deg,#a5f47d,#54d98c);
    }

    .bs-tab-widget.blue {
      background: linear-gradient(135deg,#9be8f5,#70c9e9);
    }

    .bs-tab-widget-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: .45px;
      text-transform: uppercase;
    }

    .bs-tab-widget-icon {
      width: 23px;
      height: 23px;
      display: grid;
      place-items: center;
      border-radius: 8px;
      background: rgba(255,255,255,.45);
      font-size: 13px;
    }

    .bs-tab-widget-value {
      margin-top: 7px;
      font-size: 20px;
      line-height: 1;
      font-weight: 800;
      letter-spacing: -.7px;
    }

    .bs-tab-widget-caption {
      margin-top: 4px;
      font-size: 9px;
      opacity: .72;
    }

    /* QUICK SPACES */

    .bs-tab-section-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 3px 1px 8px;
      color: #eef1f7;
      font-size: 11px;
      font-weight: 750;
    }

    .bs-tab-section-title small {
      color: #9ba5b6;
      font-size: 9px;
      font-weight: 500;
    }

    .bs-tab-quick-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 105px), 1fr));
      gap: 6px;
      min-width: 0;
    }

    .bs-tab-quick {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      padding: 8px 6px;
      overflow-wrap: anywhere;
      border: 1px solid rgba(255,255,255,.12);
      border-radius: 12px;
      background: rgba(255,255,255,.08);
      color: #e9edf6;
      font-size: 9px;
    }

    .bs-tab-quick-icon {
      width: 22px;
      height: 22px;
      display: grid;
      place-items: center;
      border-radius: 7px;
      font-size: 12px;
    }

    .bs-tab-quick-icon.pink {
      background: #f4a6c7;
      color: #53243a;
    }

    .bs-tab-quick-icon.mint {
      background: #91e7c0;
      color: #174632;
    }

    .bs-tab-quick-icon.lilac {
      background: #cbb2ff;
      color: #39255f;
    }

    .bs-tab-empty {
      padding: 20px 10px;
      text-align: center;
      color: #aeb6c5;
      font-size: 10px;
      border: 1px dashed rgba(255,255,255,.16);
      border-radius: 13px;
    }

    /* RESPONSIVE */

    @media(max-width:690px) {
      .bs-tab-panel {
        grid-template-columns: minmax(0, 1.18fr) minmax(0, .82fr);
        width: min(480px, calc(100vw - 20px));
      }

      .bs-tab-main {
        padding: 18px 14px;
      }
    }

    @media(max-width:440px) {
      .bs-tab-panel {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(190px, 1fr) minmax(150px, .8fr);
        width: calc(100vw - 16px);
        height: calc(100vh - 16px);
        max-height: calc(100vh - 16px);
        inset: 8px;
        border-radius: 22px;
      }

      .bs-tab-nav {
        display: flex;
        min-height: 0;
        padding: 11px 9px 9px;
        border-right: 0;
        border-bottom: 1px solid rgba(255,255,255,.1);
      }

      .bs-tab-panel.dashboard-collapsed {
        grid-template-rows: minmax(0, 1fr);
      }

      .bs-tab-profile {
        padding: 0;
      }

      .bs-tab-main {
        min-height: 0;
        padding: 14px 12px;
      }

      .bs-tab-widget-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
      }

      .bs-tab-widget {
        min-height: 64px;
      }
    }

    .bs-tab-panel button:focus-visible,
    .bs-tab-panel [role="button"]:focus-visible,
    .bs-tab-panel input:focus-visible {
      outline: 2px solid rgba(169,233,206,.9);
      outline-offset: 2px;
    }

    .bs-tab-panel button:disabled {
      opacity: .45;
      cursor: not-allowed;
    }

    @media(prefers-reduced-motion:reduce) {
      .bs-tab-panel,
      .bs-tab-card,
      .bs-tab-collapse {
        transition: none;
      }
    }

    /* Hide scrollbar but preserve scrolling */
    .bs-tabs-list,
    .bs-tab-main {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }

    .bs-tabs-list::-webkit-scrollbar,
    .bs-tab-main::-webkit-scrollbar {
      display: none;
    }

    /* MUSIC PLAYER */

    .bs-music-player {
      flex-shrink: 0;
      margin: 10px 1px 10px;
      padding: 10px;
      border-radius: 13px;
      background: rgba(255,255,255,.075);
      border: 1px solid rgba(255,255,255,.13);
      box-shadow: inset 0 1px rgba(255,255,255,.08);
    }

    .bs-music-top {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .bs-music-art {
      width: 34px;
      height: 34px;
      flex: 0 0 34px;
      display: grid;
      place-items: center;
      border-radius: 9px;
      background: linear-gradient(135deg, #e7a4d7, #8b83ed);
      color: white;
      font-size: 19px;
    }

    .bs-music-info {
      flex: 1;
      min-width: 0;
    }

    .bs-music-title {
      color: #f5f6fa;
      font-size: 10px;
      font-weight: 700;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .bs-music-artist {
      margin-top: 3px;
      color: #aeb6c5;
      font-size: 8px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .bs-music-more {
      border: 0;
      background: transparent;
      color: #cbd2df;
      font-size: 17px;
      cursor: pointer;
    }

    .bs-music-progress {
      height: 3px;
      margin: 10px 0 8px;
      overflow: hidden;
      border-radius: 10px;
      background: rgba(255,255,255,.15);
    }

    .bs-music-progress-fill {
      display: block;
      width: 35%;
      height: 100%;
      border-radius: inherit;
      background: #a9e9ce;
    }

    .bs-music-controls {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 13px;
    }

    .bs-music-controls button {
      display: grid;
      place-items: center;
      width: 23px;
      height: 23px;
      padding: 0;
      border: 0;
      background: transparent;
      color: #e8ebf2;
      font-size: 13px;
      cursor: pointer;
    }

    .bs-music-controls .bs-music-play {
      width: 27px;
      height: 27px;
      border-radius: 50%;
      background: #e9f5ee;
      color: #202b28;
      font-size: 10px;
    }

    .bs-music-time {
      margin-left: auto;
      color: #9fa9b9;
      font-size: 8px;
      font-variant-numeric: tabular-nums;
    }

    .bs-music-progress {
      position: relative;
    }

    .bs-music-seek {
      position: absolute;
      inset: -5px 0;
      width: 100%;
      height: 13px;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }

    .bs-music-progress-fill {
      width: 0%;
      transition: width .12s linear;
    }

    .bs-music-controls button {
      cursor: pointer;
      opacity: .85;
    }

    .bs-music-controls button:hover {
      color: #a9e9ce;
      opacity: 1;
    }

    .bs-music-controls .bs-music-play {
      opacity: 1;
    }

    .bs-music-folder-input {
      display: none;
    }

    .bs-music-shuffle.active,
    .bs-music-repeat.active {
      color: #a9e9ce;
      opacity: 1;
    }

    .bs-music-art {
      overflow: hidden;
    }

    .bs-music-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

  `;

  app.root.appendChild(style);

  /* =========================================
     2. HTML STRUCTURE
  ========================================= */

  const edge = document.createElement("div");
  edge.className = "bs-tab-edge";
  edge.setAttribute("aria-hidden", "true");

  const panel = document.createElement("aside");
  panel.className = "bs-tab-panel";
  panel.setAttribute("aria-label", "Browser Space tab dashboard");

  panel.innerHTML = `
    <nav class="bs-tab-nav">

      <div class="bs-tab-nav-footer">
        <div class="bs-tab-nav-topline">
          <div class="bs-tab-quick-open-group">
            <button
              class="bs-tab-collapse"
              type="button"
              aria-label="Collapse dashboard"
              aria-expanded="true"
              title="Collapse dashboard"
              >‹</button>
            <button class="bs-tab-nav-action quick-open" type="button" title="Open all tabs saved to Quick Start">
              <span aria-hidden="true">↗</span>
              <span class="bs-tab-quick-open-copy">
                <span>Quick Open</span>
                <span class="bs-tab-quick-open-hint">Open all with one click</span>
              </span>
              <span class="quick-open-count">0</span>
            </button>
          </div>
        </div>
        <button class="bs-tab-nav-action new-tab" type="button">
          <span>＋</span> New tab
        </button>
      </div>

      <label class="bs-tab-search-wrap">
        <input
          class="bs-tab-search"
          type="search"
          placeholder="Search Tab"
          aria-label="Search tabs"
        >
      </label>

      <div class="bs-tabs-list"></div>

      <div class="bs-music-player">
        <div class="bs-music-top">
          <div class="bs-music-art">♫</div>

          <div class="bs-music-info">
            <div class="bs-music-title">No music selected</div>
            <div class="bs-music-artist">Choose a music folder</div>
          </div>

          <button class="bs-music-more" type="button"
            title="Choose music folder" aria-label="Choose music folder">···</button>
        </div>

        <input class="bs-music-folder-input"
          type="file"
          webkitdirectory
          directory
          multiple
          accept="audio/*"
          hidden>

        <div class="bs-music-progress">
          <input class="bs-music-seek" type="range"
            min="0" max="100" value="0" aria-label="Seek music">
        </div>

        <div class="bs-music-controls">
          <button class="bs-music-shuffle" type="button" title="Shuffle">⤨</button>
          <button class="bs-music-prev" type="button" title="Previous">↶</button>
          <button class="bs-music-play" type="button" title="Play">▶</button>
          <button class="bs-music-next" type="button" title="Next">↷</button>
          <button class="bs-music-repeat" type="button" title="Repeat">↻</button>
          <span class="bs-music-time">0:00 / 0:00</span>
        </div>

        <audio class="bs-music-audio" preload="metadata"></audio>
      </div>

    </nav>

    <main class="bs-tab-main">
      <div class="bs-tab-widget-grid">

        <article class="bs-tab-widget yellow">
          <div class="bs-tab-widget-head">
            <span class="bs-tab-widget-icon">▤</span>
          </div>
          <div class="bs-tab-widget-value tabs-value">0</div>
          <div class="bs-tab-widget-caption">
            Pages in this window
          </div>
        </article>

        <article class="bs-tab-widget purple">
          <div class="bs-tab-widget-head">
            <span>Workspace</span>
            <span class="bs-tab-widget-icon">✧</span>
          </div>
          <div class="bs-tab-widget-value">Ready</div>
          <div class="bs-tab-widget-caption">
            Your browsing space
          </div>
        </article>

        <article class="bs-tab-widget green">
          <div class="bs-tab-widget-head">
            <span>Quick access</span>
            <span class="bs-tab-widget-icon">↗</span>
          </div>
          <div class="bs-tab-widget-value">One</div>
          <div class="bs-tab-widget-caption">
            Place for your shortcuts
          </div>
        </article>

        <article class="bs-tab-widget blue">
          <div class="bs-tab-widget-head">
            <span>Focus mode</span>
            <span class="bs-tab-widget-icon">◉</span>
          </div>
          <div class="bs-tab-widget-value">Calm</div>
          <div class="bs-tab-widget-caption">
            Less clutter, more focus
          </div>
        </article>

      </div>

      <div class="bs-tab-section-title">
        <span>Quick spaces</span>
        <small>Visual placeholders</small>
      </div>

      <div class="bs-tab-quick-grid">

        <div class="bs-tab-quick">
          <span class="bs-tab-quick-icon pink">♡</span>
          Favorites
        </div>

        <div class="bs-tab-quick">
          <span class="bs-tab-quick-icon mint">⌁</span>
          Projects
        </div>

        <div class="bs-tab-quick">
          <span class="bs-tab-quick-icon lilac">✦</span>
          Ideas
        </div>

      </div>

    </main>
  `;

  app.root.append(edge, panel);

  /* =========================================
     3. DOM REFERENCES & STATE
  ========================================= */

  const $ = (selector) => panel.querySelector(selector);

  const tabsList = $(".bs-tabs-list");
  const search = $(".bs-tab-search");
  const collapseButton = $(".bs-tab-collapse");

  let latestTabs = [];
  let closeTimer = null;
  let pointerInside = false;
  let refreshRevision = 0;

  const QUICK_START_KEY = "browserSpaceQuickStart";
  let quickStartTabs = [];
  let quickStartReady = false;

  function normalizeUrl(url) {
    if (typeof url !== "string" || !url.trim()) return "";
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) return "";
      return parsed.href;
    } catch {
      return "";
    }
  }

  function persistQuickStart() {
    chrome.storage.local.set({
      [QUICK_START_KEY]: quickStartTabs,
    });
    updateQuickOpenButton();
  }

  function updateQuickOpenButton() {
    const button = $(".quick-open");
    if (!button) return;
    const count = button.querySelector(".quick-open-count");
    if (count) count.textContent = String(quickStartTabs.length);
    button.disabled = !quickStartReady || !quickStartTabs.length;
    button.title = quickStartTabs.length
      ? `Open ${quickStartTabs.length} Quick Start tab${quickStartTabs.length === 1 ? "" : "s"}`
      : "Add tabs using the three-dot menu";
  }

  function isInQuickStart(url) {
    const normalized = normalizeUrl(url);
    return Boolean(
      normalized && quickStartTabs.some((item) => item.url === normalized),
    );
  }

  async function toggleBookmark(tab, button) {
    if (!normalizeUrl(tab.url)) {
      showActionFeedback(button, "!", "This page cannot be bookmarked");
      return;
    }

    button.disabled = true;
    try {
      const result = await app.send({
        type: "TOGGLE_TAB_BOOKMARK",
        tabId: tab.id,
        url: tab.url,
        title: tab.title,
      });

      if (!result?.ok) {
        showActionFeedback(button, "!", result?.error || "Bookmark failed");
        return;
      }

      const current = latestTabs.find((item) => item.id === tab.id);
      if (current) current.bookmarked = Boolean(result.bookmarked);
      renderTabs();
    } catch (error) {
      console.error("[Browser Space] Bookmark action failed:", error);
      showActionFeedback(button, "!", "Bookmark failed");
    } finally {
      button.disabled = false;
    }
  }

  function showActionFeedback(button, text, title) {
    if (!button) return;
    const original = button.dataset.originalLabel || button.textContent;
    button.dataset.originalLabel = original;
    button.textContent = text;
    button.title = title;
    window.setTimeout(() => {
      if (!button.isConnected) return;
      button.textContent = original;
      button.title = button.dataset.defaultTitle || title;
    }, 1200);
  }

  function toggleQuickStart(tab) {
    const url = normalizeUrl(tab.url);
    if (!url) return;

    if (isInQuickStart(url)) {
      quickStartTabs = quickStartTabs.filter((item) => item.url !== url);
    } else {
      quickStartTabs.push({
        url,
        title: tab.title || domainOf(url),
        addedAt: Date.now(),
      });
    }

    persistQuickStart();
    renderTabs();
  }

  async function openQuickStartTabs() {
    if (!quickStartReady || !quickStartTabs.length) return;

    const button = $(".quick-open");
    button.disabled = true;
    button.classList.add("is-loading");

    const existingUrls = new Set(
      latestTabs.map((tab) => normalizeUrl(tab.url)).filter(Boolean),
    );
    const pending = quickStartTabs.filter(
      (item) => !existingUrls.has(item.url),
    );

    setOpen(false);

    let opened = 0;
    const results = await Promise.allSettled(
      pending.map((item) =>
        app.send({
          type: "CREATE_TAB",
          url: item.url,
          active: false,
        }),
      ),
    );

    results.forEach((result, index) => {
      if (result.status === "fulfilled" && result.value?.ok) {
        opened += 1;
      } else {
        console.error(
          "[Browser Space] Could not open Quick Start tab:",
          pending[index]?.url,
          result.status === "rejected" ? result.reason : result.value?.error,
        );
      }
    });

    button.classList.remove("is-loading");
    updateQuickOpenButton();

    if (pending.length && opened === 0) {
      showActionFeedback(button, "!", "Could not open Quick Start tabs");
    }
    refresh();
  }

  chrome.storage.local.get(QUICK_START_KEY, (result) => {
    quickStartTabs = Array.isArray(result[QUICK_START_KEY])
      ? result[QUICK_START_KEY].filter(
          (item) => item && normalizeUrl(item.url),
        ).map((item) => ({
          url: normalizeUrl(item.url),
          title: String(item.title || domainOf(item.url)),
          addedAt: Number(item.addedAt) || 0,
        }))
      : [];
    quickStartReady = true;
    updateQuickOpenButton();
    renderTabs();
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;

    if (changes[QUICK_START_KEY]) {
      quickStartTabs = Array.isArray(changes[QUICK_START_KEY].newValue)
        ? changes[QUICK_START_KEY].newValue
        : [];
      updateQuickOpenButton();
      renderTabs();
    }
  });

  /* =========================================
    TAB HOVER SOUND
  ========================================= */

  const tabHoverSound = new Audio(chrome.runtime.getURL("assets/tick.mp3"));

  tabHoverSound.preload = "auto";
  tabHoverSound.volume = 0.12;

  /* =========================================
     4. PANEL VISIBILITY
  ========================================= */

  function setOpen(open) {
    const isOpen = Boolean(open);

    app.state.settings.leftTabbarOpen = isOpen;
    panel.classList.toggle("open", isOpen);

    if (isOpen) {
      refresh();
    } else {
      refreshRevision += 1;
    }

    chrome.storage.local.set({
      leftTabbarOpen: isOpen,
    });
  }

  const DASHBOARD_COLLAPSED_KEY = "leftTabbarDashboardCollapsed";
  let dashboardCollapsed = false;
  let dashboardStateRevision = 0;

  function setDashboardCollapsed(collapsed, persist = false) {
    dashboardCollapsed = Boolean(collapsed);
    panel.classList.toggle("dashboard-collapsed", dashboardCollapsed);
    collapseButton.setAttribute("aria-expanded", String(!dashboardCollapsed));
    collapseButton.setAttribute(
      "aria-label",
      dashboardCollapsed ? "Expand dashboard" : "Collapse dashboard",
    );
    collapseButton.title = dashboardCollapsed
      ? "Expand dashboard"
      : "Collapse dashboard";
    collapseButton.textContent = dashboardCollapsed ? "›" : "‹";

    if (persist) {
      dashboardStateRevision += 1;
      chrome.storage.local.set({
        [DASHBOARD_COLLAPSED_KEY]: dashboardCollapsed,
      });
    }
  }

  // The dashboard layout is an extension-wide preference, shared by every tab.
  const initialDashboardRevision = dashboardStateRevision;

  chrome.storage.local.get(DASHBOARD_COLLAPSED_KEY, (result) => {
    if (dashboardStateRevision !== initialDashboardRevision) return;
    setDashboardCollapsed(result[DASHBOARD_COLLAPSED_KEY] === true);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes[DASHBOARD_COLLAPSED_KEY]) return;

    setDashboardCollapsed(changes[DASHBOARD_COLLAPSED_KEY].newValue === true);
  });

  collapseButton.addEventListener("click", (event) => {
    event.stopPropagation();
    setDashboardCollapsed(!dashboardCollapsed, true);
  });

  function scheduleClose() {
    clearTimeout(closeTimer);

    closeTimer = setTimeout(() => {
      if (!pointerInside) {
        setOpen(false);
      }
    }, 420);
  }

  function cancelClose() {
    clearTimeout(closeTimer);
  }

  // Hover the extreme left edge to open.
  edge.addEventListener("pointerenter", () => {
    cancelClose();
    setOpen(true);
  });

  // Keep panel open while interacting with it.
  panel.addEventListener("pointerenter", () => {
    pointerInside = true;
    cancelClose();
  });

  panel.addEventListener("pointerleave", () => {
    pointerInside = false;
    scheduleClose();
  });

  edge.addEventListener("pointerleave", () => {
    if (!pointerInside) scheduleClose();
  });

  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openMenu = panel.querySelector(".bs-tab-more-menu:not([hidden])");
      if (openMenu) {
        openMenu.hidden = true;
        const triggerId = openMenu.dataset.triggerId;
        if (triggerId) {
          panel
            .querySelector(`[data-more-id="${triggerId}"]`)
            ?.setAttribute("aria-expanded", "false");
        }
        return;
      }
      setOpen(false);
    }
  });

  panel.addEventListener("click", (event) => {
    if (
      event.target.closest(".bs-tab-more-wrap") ||
      event.target.closest(".bs-tab-more-menu")
    )
      return;
    panel.querySelectorAll(".bs-tab-more-menu").forEach((menu) => {
      menu.hidden = true;
      const triggerId = menu.dataset.triggerId;
      if (triggerId) {
        panel
          .querySelector(`[data-more-id="${triggerId}"]`)
          ?.setAttribute("aria-expanded", "false");
      }
    });
  });

  tabsList.addEventListener(
    "scroll",
    () => {
      panel.querySelectorAll(".bs-tab-more-menu").forEach((menu) => {
        menu.hidden = true;
      });
    },
    { passive: true },
  );

  panel.addEventListener("focusin", cancelClose);

  panel.addEventListener("focusout", (event) => {
    if (!panel.contains(event.relatedTarget) && !pointerInside) {
      scheduleClose();
    }
  });

  function render() {
    const enabled = app.isDashboard || app.state.settings.leftTabbarEnabled;

    edge.style.display = enabled ? "block" : "none";

    if (!enabled) {
      setOpen(false);
      return;
    }

    panel.classList.toggle("open", Boolean(app.state.settings.leftTabbarOpen));
  }

  /* =========================================
     5. TAB HELPERS
  ========================================= */

  function domainOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "") || "New tab";
    } catch {
      return "Chrome start page";
    }
  }

  function iconFor(tab) {
    const icon = document.createElement("span");
    icon.className = "bs-tab-icon";

    if (tab.favIconUrl) {
      const image = document.createElement("img");

      image.className = "bs-tab-favicon";
      image.src = tab.favIconUrl;
      image.alt = "";

      image.addEventListener(
        "error",
        () => {
          icon.textContent = (tab.title || "T").charAt(0).toUpperCase();
        },
        { once: true },
      );

      icon.appendChild(image);
    } else {
      icon.textContent = (tab.title || "T").charAt(0).toUpperCase();
    }

    return icon;
  }

  /* =========================================
     6. TAB CARD & ACTIONS
  ========================================= */

  async function copyText(value) {
    const text = String(value ?? "");
    if (!text) return false;

    // Use the synchronous fallback first. Clipboard API rejection is
    // asynchronous and may consume the transient user activation needed by
    // execCommand("copy") if we only try the fallback afterwards.
    let legacyCopied = false;
    const textarea = document.createElement("textarea");
    const previousActiveElement = document.activeElement;

    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.setAttribute("aria-hidden", "true");
    Object.assign(textarea.style, {
      position: "fixed",
      left: "-9999px",
      top: "0",
      width: "1px",
      height: "1px",
      opacity: "0",
      pointerEvents: "none",
    });

    try {
      // Append to the document, not app.root: app.root may be a ShadowRoot,
      // where selection/copy behavior is inconsistent across Chromium pages.
      (document.body || document.documentElement).appendChild(textarea);
      textarea.focus({ preventScroll: true });
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      legacyCopied = document.execCommand("copy");
    } catch (error) {
      console.debug("[Browser Space] Legacy clipboard copy failed:", error);
    } finally {
      textarea.remove();
      if (previousActiveElement instanceof HTMLElement) {
        previousActiveElement.focus({ preventScroll: true });
      }
    }

    if (legacyCopied) return true;

    // Modern fallback. This call is still made in the original click task
    // when the synchronous fallback did not succeed.
    try {
      if (!navigator.clipboard?.writeText) return false;
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.warn("[Browser Space] Clipboard write failed:", error);
      return false;
    }
  }

  function createTab(tab) {
    const card = document.createElement("div");
    card.className = `bs-tab-card${tab.active ? " active" : ""}`;
    // Play a subtle tick whenever a tab is hovered.
    card.addEventListener("mouseenter", () => {
      tabHoverSound.currentTime = 0;
      tabHoverSound.play().catch(() => {});
    });
    card.title = tab.title || "Untitled tab";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Switch to ${tab.title || "Untitled tab"}`);
    if (tab.active) card.setAttribute("aria-current", "page");

    card.appendChild(iconFor(tab));

    const copy = document.createElement("div");
    copy.className = "bs-tab-card-copy";

    const name = document.createElement("span");
    name.className = "bs-tab-name";
    name.textContent = tab.title || "Untitled tab";

    copy.appendChild(name);
    card.appendChild(copy);

    const actions = document.createElement("div");
    actions.className = "bs-tab-actions";

    // Copy link
    const copyLink = document.createElement("button");
    copyLink.className = "bs-tab-action";
    copyLink.type = "button";
    copyLink.textContent = "⧉";
    copyLink.title = "Copy link";
    copyLink.dataset.defaultTitle = "Copy link";
    copyLink.setAttribute("aria-label", `Copy link for ${tab.title || "tab"}`);

    copyLink.addEventListener("click", async (event) => {
      event.stopPropagation();

      const url = normalizeUrl(tab.url);
      if (!url) {
        showActionFeedback(copyLink, "!", "This tab has no copyable web link");
        return;
      }

      const copied = await copyText(url);
      showActionFeedback(
        copyLink,
        copied ? "✓" : "!",
        copied ? "Link copied" : "Could not copy link",
      );
    });

    // Bookmark tab (stored independently from Chrome's native bookmarks).
    const bookmark = document.createElement("button");
    bookmark.className = "bs-tab-action bookmark";
    bookmark.type = "button";
    bookmark.textContent = tab.bookmarked ? "★" : "☆";
    bookmark.classList.toggle("is-bookmarked", Boolean(tab.bookmarked));
    bookmark.title = tab.bookmarked
      ? "Remove Chrome bookmark"
      : "Add Chrome bookmark";
    bookmark.dataset.defaultTitle = bookmark.title;
    bookmark.setAttribute(
      "aria-label",
      `${tab.bookmarked ? "Remove bookmark for" : "Bookmark"} ${tab.title || "tab"}`,
    );

    bookmark.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleBookmark(tab, bookmark);
    });

    // Remove tab
    const remove = document.createElement("button");
    remove.className = "bs-tab-action remove";
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "Remove tab";
    remove.setAttribute("aria-label", `Remove ${tab.title || "tab"}`);

    remove.addEventListener("click", async (event) => {
      event.stopPropagation();

      await app.send({
        type: "CLOSE_TAB",
        tabId: tab.id,
      });

      refresh();
    });

    // More menu
    const moreWrap = document.createElement("div");
    moreWrap.className = "bs-tab-more-wrap";

    const more = document.createElement("button");
    more.className = "bs-tab-action";
    more.type = "button";
    more.textContent = "⋯";
    more.title = "More actions";
    more.setAttribute("aria-label", `More actions for ${tab.title || "tab"}`);
    more.setAttribute("aria-haspopup", "menu");
    more.setAttribute("aria-expanded", "false");

    const menu = document.createElement("div");
    menu.className = "bs-tab-more-menu";
    menu.hidden = true;
    menu.setAttribute("role", "menu");

    const quickStartAction = document.createElement("button");
    quickStartAction.type = "button";
    quickStartAction.textContent = isInQuickStart(tab.url)
      ? "Remove from Quick Start"
      : "Add to Quick Start";
    quickStartAction.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleQuickStart(tab);
      menu.hidden = true;
      more.setAttribute("aria-expanded", "false");
    });

    menu.append(quickStartAction);
    moreWrap.append(more);
    panel.appendChild(menu);

    function positionMenu() {
      const panelRect = panel.getBoundingClientRect();
      const buttonRect = more.getBoundingClientRect();
      const menuWidth = Math.min(220, panelRect.width - 24);
      const menuHeight = menu.offsetHeight || 100;
      let left = buttonRect.right - panelRect.left - menuWidth;
      let top = buttonRect.bottom - panelRect.top + 5;

      left = Math.max(12, Math.min(left, panelRect.width - menuWidth - 12));
      if (top + menuHeight > panelRect.height - 10) {
        top = buttonRect.top - panelRect.top - menuHeight - 5;
      }
      top = Math.max(10, top);

      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    }

    more.addEventListener("click", (event) => {
      event.stopPropagation();
      const shouldOpen = menu.hidden;

      panel.querySelectorAll(".bs-tab-more-menu").forEach((openMenu) => {
        openMenu.hidden = true;
        const trigger = openMenu.dataset.triggerId;
        if (trigger) {
          panel
            .querySelector(`[data-more-id="${trigger}"]`)
            ?.setAttribute("aria-expanded", "false");
        }
      });

      if (shouldOpen) {
        menu.hidden = false;
        more.setAttribute("aria-expanded", "true");
        const menuId = `more-${tab.id}`;
        more.dataset.moreId = menuId;
        menu.dataset.triggerId = menuId;
        positionMenu();
      } else {
        menu.hidden = true;
        more.setAttribute("aria-expanded", "false");
      }
    });

    const closeMenu = () => {
      menu.hidden = true;
      more.setAttribute("aria-expanded", "false");
    };

    quickStartAction.addEventListener("click", closeMenu);

    actions.append(copyLink, bookmark, remove, moreWrap);
    card.appendChild(actions);

    // Activate tab when clicking the row itself.
    const activate = async () => {
      if (tab.active) return;

      setOpen(false);

      await app.send({
        type: "SWITCH_TAB",
        tabId: tab.id,
      });
    };

    card.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      activate();
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        if (event.target === card || event.target === name) {
          event.preventDefault();
          activate();
        }
      }

      if (event.key === "Escape") {
        menu.hidden = true;
        more.setAttribute("aria-expanded", "false");
        more.focus();
      }
    });

    return card;
  }

  /* =========================================
     7. RENDER TABS
  ========================================= */

  function renderTabs() {
    const query = search.value.trim().toLowerCase();

    const filtered = latestTabs.filter((tab) =>
      `${tab.title || ""} ${domainOf(tab.url)}`.toLowerCase().includes(query),
    );

    panel
      .querySelectorAll(".bs-tab-more-menu")
      .forEach((menu) => menu.remove());
    tabsList.replaceChildren();

    if (!filtered.length) {
      const empty = document.createElement("div");

      empty.className = "bs-tab-empty";
      empty.textContent = query ? "No matching tabs." : "No open tabs.";

      tabsList.appendChild(empty);
    } else {
      filtered.forEach((tab) => {
        tabsList.appendChild(createTab(tab));
      });
    }

    // Update dashboard widgets.
    $(".tabs-value").textContent = String(latestTabs.length);

    // Update active tab information.
    const active = latestTabs.find((tab) => tab.active);
    const activeTitle = $(".bs-tab-active-title");
    const activeDomain = $(".bs-tab-active-domain");
    const activeOpen = $(".bs-tab-active-open");

    activeTitle.textContent = active?.title || "No active tab";
    activeDomain.textContent = active
      ? domainOf(active.url)
      : "Open a page to see it here";

    activeOpen.disabled = !active;
    activeOpen.onclick = () => {
      if (active) {
        app.send({
          type: "SWITCH_TAB",
          tabId: active.id,
        });
      }
    };

    $(".bs-tab-active-icon").textContent = active
      ? (active.title || "B").charAt(0).toUpperCase()
      : "✦";
  }

  /* =========================================
     8. FETCH BROWSER TABS
  ========================================= */

  async function refresh() {
    if (
      !app.state.settings.leftTabbarEnabled ||
      !app.state.settings.leftTabbarOpen
    ) {
      return;
    }

    const requestRevision = ++refreshRevision;

    try {
      const result = await app.send({ type: "GET_TABS" });

      // Ignore responses from older requests or requests made before closing.
      if (
        requestRevision !== refreshRevision ||
        !app.state.settings.leftTabbarEnabled ||
        !app.state.settings.leftTabbarOpen ||
        !result?.ok
      ) {
        return;
      }

      latestTabs = Array.isArray(result.tabs) ? result.tabs : [];
      renderTabs();
    } catch (error) {
      console.error("[Browser Space] Could not refresh tabs:", error);
    }
  }

  /* =========================================
     9. EVENT LISTENERS
  ========================================= */

  search.addEventListener("input", renderTabs);

  $(".quick-open").addEventListener("click", openQuickStartTabs);

  $(".new-tab").addEventListener("click", async () => {
    setOpen(false);

    await app.send({
      type: "CREATE_TAB",
    });
  });

  updateQuickOpenButton();

  /* =========================================
     10. SHARED APP EVENTS
  ========================================= */

  app.on("ready", () => {
    render();
    refresh();
  });

  app.on("settings", () => {
    render();
    refresh();
  });

  app.on("tabs:refresh", refresh);

  // Music player controls (play/pause toggle)
  /* =========================================
   MUSIC PLAYER
========================================= */

  const musicPlayer = $(".bs-music-player");
  const musicAudio = $(".bs-music-audio");
  const musicFolderInput = $(".bs-music-folder-input");

  const musicTitle = $(".bs-music-title");
  const musicArtist = $(".bs-music-artist");
  const musicPlay = $(".bs-music-play");
  const musicSeek = $(".bs-music-seek");
  const musicProgress = $(".bs-music-progress-fill");
  const musicTime = $(".bs-music-time");

  const musicPrev = $(".bs-music-prev");
  const musicNext = $(".bs-music-next");
  const musicMore = $(".bs-music-more");
  const musicShuffle = $(".bs-music-shuffle");
  const musicRepeat = $(".bs-music-repeat");

  let musicTracks = [];
  let musicIndex = 0;
  let musicShuffleEnabled = false;
  let musicRepeatEnabled = false;
  let currentObjectUrl = null;

  const supportedAudio = /\.(mp3|wav|ogg|flac|m4a|aac|opus|webm)$/i;

  function formatMusicTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  }

  function updateMusicProgress() {
    const duration = musicAudio.duration || 0;
    const current = musicAudio.currentTime || 0;

    musicSeek.max = duration || 100;
    musicSeek.value = current;

    const percentage = duration ? (current / duration) * 100 : 0;

    musicProgress.style.width = `${percentage}%`;

    musicTime.textContent = `${formatMusicTime(current)} / ${formatMusicTime(duration)}`;
  }

  function updateMusicButton() {
    musicPlay.textContent = musicAudio.paused ? "▶" : "Ⅱ";
    musicPlay.title = musicAudio.paused ? "Play" : "Pause";
  }

  function loadMusicTrack(index, autoplay = true) {
    if (!musicTracks.length) return;

    musicIndex = (index + musicTracks.length) % musicTracks.length;

    const track = musicTracks[musicIndex];

    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
    }

    currentObjectUrl = URL.createObjectURL(track.file);
    musicAudio.src = currentObjectUrl;

    musicTitle.textContent = track.name;
    musicArtist.textContent = `${musicIndex + 1} of ${musicTracks.length} tracks`;

    musicAudio.load();

    if (autoplay) {
      musicAudio.play().catch((error) => {
        console.warn("[Browser Space] Playback failed:", error);
      });
    }

    updateMusicButton();
  }

  function playNextTrack() {
    if (!musicTracks.length) return;

    if (musicShuffleEnabled && musicTracks.length > 1) {
      let nextIndex;

      do {
        nextIndex = Math.floor(Math.random() * musicTracks.length);
      } while (nextIndex === musicIndex);

      loadMusicTrack(nextIndex);
      return;
    }

    loadMusicTrack(musicIndex + 1);
  }

  function playPreviousTrack() {
    if (!musicTracks.length) return;

    // Restart current track if it has played for more than 3 seconds.
    if (musicAudio.currentTime > 3) {
      musicAudio.currentTime = 0;
      return;
    }

    loadMusicTrack(musicIndex - 1);
  }

  // Choose folder
  musicMore.addEventListener("click", () => {
    musicFolderInput.click();
  });

  // Read selected folder
  musicFolderInput.addEventListener("change", (event) => {
    const files = [...event.target.files]
      .filter((file) => supportedAudio.test(file.name))
      .sort((a, b) =>
        a.webkitRelativePath.localeCompare(b.webkitRelativePath, undefined, {
          numeric: true,
          sensitivity: "base",
        }),
      );

    if (!files.length) {
      musicTitle.textContent = "No audio files found";
      musicArtist.textContent = "Choose another folder";
      return;
    }

    // Stop previous playback and release its URL.
    musicAudio.pause();

    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }

    musicTracks = files.map((file) => ({
      file,
      name: file.name.replace(/\.[^.]+$/, ""),
    }));

    musicIndex = 0;

    loadMusicTrack(0);

    console.info(`[Browser Space] Loaded ${musicTracks.length} music tracks`);

    // Allow selecting the same folder again.
    event.target.value = "";
  });

  // Play / pause
  musicPlay.addEventListener("click", async () => {
    if (!musicTracks.length) {
      musicFolderInput.click();
      return;
    }

    if (musicAudio.paused) {
      try {
        await musicAudio.play();
      } catch (error) {
        console.error("[Browser Space] Playback failed:", error);
      }
    } else {
      musicAudio.pause();
    }

    updateMusicButton();
  });

  // Previous / next
  musicPrev.addEventListener("click", playPreviousTrack);
  musicNext.addEventListener("click", playNextTrack);

  // Seek
  musicSeek.addEventListener("input", () => {
    if (!Number.isFinite(musicAudio.duration)) return;

    musicAudio.currentTime = Number(musicSeek.value);
    updateMusicProgress();
  });

  // Shuffle
  musicShuffle.addEventListener("click", () => {
    musicShuffleEnabled = !musicShuffleEnabled;

    musicShuffle.classList.toggle("active", musicShuffleEnabled);
  });

  // Repeat
  musicRepeat.addEventListener("click", () => {
    musicRepeatEnabled = !musicRepeatEnabled;

    musicRepeat.classList.toggle("active", musicRepeatEnabled);
  });

  // Playback progress
  musicAudio.addEventListener("timeupdate", updateMusicProgress);
  musicAudio.addEventListener("loadedmetadata", updateMusicProgress);

  musicAudio.addEventListener("play", updateMusicButton);
  musicAudio.addEventListener("pause", updateMusicButton);

  // Track ended
  musicAudio.addEventListener("ended", () => {
    if (musicRepeatEnabled) {
      musicAudio.currentTime = 0;
      musicAudio.play();
    } else {
      playNextTrack();
    }
  });

  // Initial state
  updateMusicButton();
  updateMusicProgress();
  musicPlayButton = $(".bs-music-play");

  let musicPlaying = false;

  musicPlayButton.addEventListener("click", () => {
    musicPlaying = !musicPlaying;

    musicPlayButton.textContent = musicPlaying ? "Ⅱ" : "▶";
    musicPlayButton.title = musicPlaying ? "Pause" : "Play";
  });
})();
