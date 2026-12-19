export const dashboardMarkup = String.raw`<div class="background" id="background"></div><div class="ambient"></div>
  <div class="shell">
    <aside class="sidebar">
      <div class="profile" id="profileCard">
        <input class="profile-file-input" id="profileImageInput" type="file" accept="image/*" aria-label="Upload profile picture">
        <button class="avatar-upload" id="profileImageButton" type="button" aria-label="Upload profile picture" title="Change profile picture">
          <img class="avatar" id="profileAvatarImage" alt="Profile picture" hidden>
          <span class="avatar-fallback" id="profileAvatarFallback" aria-hidden="true">S</span>
          <span class="avatar-upload-hint" aria-hidden="true">＋</span>
        </button>
        <div class="profile-identity">
          <div class="profile-name-row">
            <strong id="profileDisplayName">Space User</strong>
            <button class="profile-edit-name" id="profileEditName" type="button" aria-label="Edit profile name" title="Edit name">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>
            </button>
          </div>
          <form class="profile-name-form" id="profileNameForm" hidden>
            <input id="profileNameInput" type="text" maxlength="32" autocomplete="nickname" aria-label="Your name">
          </form>
        </div>
      </div>
      <div class="nav-group">
        <div class="nav-heading"><span>Workspace</span><button class="icon-btn" id="addWorkspaceItem" type="button" aria-label="Add workspace item">+</button></div>
        <button class="nav-item" type="button" data-workspace-action="bookmarks"><span class="nav-emoji">🔖</span><span class="nav-label">Bookmarks</span></button>
        <button class="nav-item" type="button" data-workspace-action="history"><span class="nav-emoji">◷</span><span class="nav-label">Recent history</span></button>
        <button class="nav-item" type="button" data-workspace-action="downloads"><span class="nav-emoji">⇩</span><span class="nav-label">Downloads</span></button>
        <button class="nav-item" type="button" data-workspace-action="extensions"><span class="nav-emoji">▦</span><span class="nav-label">Extensions</span></button>
        <div id="customWorkspaceItems" class="custom-workspace-items"></div>
      </div>
      <div class="nav-group">
        <div class="nav-heading"><span>Collections</span><button class="icon-btn" id="addCollection" type="button" aria-label="Add collection">+</button></div>
        <div id="customCollections" class="custom-workspace-items"></div>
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
        <input
          type="file"
          id="heroArtInput"
          accept="image/*"
          hidden
        />

        <button
          class="hero-art"
          id="heroArtButton"
          type="button"
          aria-label="Upload hero image"
          title="Click to upload an image"
        >
          <img id="heroArtImage" alt="Custom hero image" hidden />
          <span id="heroArtPlaceholder">✦</span>
        </button>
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
            <div class="spark-card-label">Did You Know? <span class="spark-icon">💡</span></div>
            <button class="spark-refresh" id="refreshSpark" type="button">↻</button>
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

        </article>
        <article class="stat"><div class="stat-top"><span>Quick access</span><span>⌘</span></div><div class="stat-value">—</div><div class="stat-note">Placeholder · coming soon</div></article>
        <article class="stat"><div class="stat-top"><span>Streak</span><span>✧</span></div><div class="stat-value">—</div><div class="stat-note">Placeholder · coming soon</div></article>
      </section>

      <!-- Background rotation controls are inside the Customize menu. -->
    </main>

    <aside class="rightbar">
      <div class="rightbar-sections">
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
      <section class="tasks-panel" aria-label="Tasks left">
        <div class="right-head">
          <h2>Tasks left</h2>
          <button id="openTasksFromPanel" class="task-manage-btn" type="button">Manage</button>
        </div>
        <div class="right-task-list" id="rightTaskList"></div>
        <div class="right-task-empty" id="rightTaskEmpty">You're all caught up. Add a task when you're ready.</div>
      </section>
      </div>
    </aside>
  </div>
  <div class="task-modal-backdrop" id="taskModal" hidden>
    <section class="task-modal" role="dialog" aria-modal="true" aria-labelledby="taskModalTitle">
      <div class="task-modal-header">
        <div><span class="eyebrow">YOUR WORKSPACE</span><h2 id="taskModalTitle">Tasks left</h2></div>
        <button class="task-modal-close" id="closeTasks" type="button" aria-label="Close task manager">×</button>
      </div>
      <div class="todo-list modal-todo-list" id="todoList"></div>
      <form class="todo-add modal-todo-add" id="todoForm"><input id="todoInput" maxlength="100" placeholder="Add a task…" autocomplete="off"><button type="submit" aria-label="Add task">+</button></form>
      <div class="task-modal-footer"><span id="taskModalCount">0 tasks remaining</span><button class="task-save" type="button" id="saveTasks">Save & close</button></div>
    </section>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
