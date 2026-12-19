export const dashboardMarkup = String.raw`<div class="background" id="background"></div><div class="ambient"></div>
  <div class="shell">
    <aside class="sidebar">
      <div class="profile"><div class="avatar" aria-hidden="true"></div><strong>Space User</strong></div>
      <div class="nav-group">
        <div class="nav-heading"><span>Workspace</span><button class="icon-btn" aria-label="Add workspace item">+</button></div>
        <button class="nav-item"><span class="nav-emoji">🔖</span><span class="nav-label">Bookmarks</span></button>
        <button class="nav-item"><span class="nav-emoji">◷</span><span class="nav-label">Recent history</span></button>
        <button class="nav-item"><span class="nav-emoji">⇩</span><span class="nav-label">Downloads</span></button>
        <button class="nav-item"><span class="nav-emoji">▦</span><span class="nav-label">Extensions</span></button>
      </div>
      <div class="nav-group">
        <div class="nav-heading"><span>Collections</span><button class="icon-btn" aria-label="Add collection">+</button></div>
      </div>
      <div class="sidebar-bottom">
        <button class="nav-item"><span class="nav-emoji">⚙</span><span class="nav-label">Settings</span></button>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div class="top-actions">
          <details class="customize-menu" id="customizeMenu">
            <summary class="customize-trigger" aria-label="Customize appearance" title="Customize">✎</summary>
            <div class="customize-popover">
              <div class="eyebrow" style="margin-bottom:10px">BACKGROUND ROTATION</div>
              <div class="bg-settings" id="backgroundSettings">
                <textarea class="url-area" id="backgroundUrls" placeholder="Paste image URLs here, one per line"></textarea>
                <div class="bg-controls"><button id="saveBackgrounds">Save image list</button><button id="nextBackground">Next background</button><span id="backgroundCount">0 images</span></div>
              </div>
            </div>
          </details>
        </div>
      </header>

      <section class="hero">
        <div class="hero-art" aria-hidden="true">✦</div>
        <div class="hero-copy">
          <h1>Make today count.</h1>
          <p>Your personal space to explore, focus, discover and create.</p>
          <form class="hero-search" id="heroSearchForm" role="search">
            <label class="sr-only" for="searchEngine">Search engine</label>
            <select id="searchEngine" aria-label="Search engine">
              <option value="google">Google</option>
              <option value="yahoo">Yahoo</option>
              <option value="brave">Brave</option>
              <option value="bing">Bing</option>
              <option value="duckduckgo">DuckDuckGo</option>
            </select>
            <input type="search" id="heroSearchInput" placeholder="Search anything..." autocomplete="off" aria-label="Search query" required>
            <button type="submit" aria-label="Search the web">⌕</button>
          </form>
        </div>
      </section>

      <!-- DAILY SPARK: COMPACT QUOTE AND FACT -->
      <section class="daily-spark" aria-label="Daily inspiration and fact">
        <article class="spark-card quote-card">
          <div class="spark-card-header">
            <div class="spark-card-label"><span class="spark-icon">✦</span> Quote of the Day</div>
          </div>
          <div class="spark-quote-text" id="sparkQuote" aria-live="polite">Stay curious. Keep creating.</div>
          <div class="spark-author" id="sparkAuthor">— Unknown</div>
        </article>

        <article class="spark-card fact-card">
          <div class="spark-card-header">
            <div class="spark-card-label"><span class="spark-icon">💡</span> Did You Know?</div>
            <button class="spark-refresh" id="refreshSpark" type="button">↻ New spark</button>
          </div>
          <div class="spark-fact-text" id="dailyChallenge" aria-live="polite">Discover something interesting every day.</div>
        </article>
      </section>



      <section class="stats">
        <article class="stat"><div class="stat-top"><span>Focus sessions</span><span>◷</span></div><div class="stat-value" id="focusCount">0</div><div class="stat-note">Sessions completed today</div></article>
        <article class="stat task-stat" id="taskWidget" tabindex="0" role="button" aria-expanded="false" aria-label="Open task list">
          <div class="stat-top"><span>Tasks left</span><span>✓</span></div>
          <div class="stat-value" id="taskCount">0</div>
          <div class="stat-note" id="taskWidgetHint">Click to manage your tasks</div>
          <div class="task-editor" id="taskEditor">
            <div class="todo-list" id="todoList"></div>
            <form class="todo-add" id="todoForm"><input id="todoInput" maxlength="100" placeholder="Add a task…" autocomplete="off"><button type="submit" aria-label="Add task">+</button></form>
            <div class="task-editor-actions"><button class="task-save" type="button" id="saveTasks">Save & close</button></div>
          </div>
        </article>
        <article class="stat"><div class="stat-top"><span>Quick access</span><span>⌘</span></div><div class="stat-value">—</div><div class="stat-note">Placeholder · coming soon</div></article>
        <article class="stat"><div class="stat-top"><span>Streak</span><span>✧</span></div><div class="stat-value">—</div><div class="stat-note">Placeholder · coming soon</div></article>
      </section>

      <!-- Background rotation controls are inside the Customize menu. -->
    </main>

    <aside class="rightbar">
      <div class="scratchpad">
        <div class="right-head">
          <h2>Scratchpad</h2>
          <span class="eyebrow">QUICK NOTES</span>
        </div>

        <textarea
          id="scratchpadInput"
          placeholder="Jot down an idea, reminder, or anything on your mind..."
          aria-label="Scratchpad notes"
          spellcheck="true"
        ></textarea>

        <div class="scratchpad-footer">
          <span id="scratchpadStatus" role="status" aria-live="polite">Saved locally</span>
          <button id="clearScratchpad" type="button">Clear</button>
        </div>
      </div>
    </aside>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
