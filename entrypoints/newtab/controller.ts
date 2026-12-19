// @ts-nocheck

    (() => {
      const $ = (selector) => document.querySelector(selector);
      const store = {
        get(key, fallback) { try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
        set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
      };
      let toastTimer;
      const customizeMenu = $("#customizeMenu");
      document.addEventListener("click", event => {
        if (customizeMenu && !customizeMenu.contains(event.target)) {
          customizeMenu.removeAttribute("open");
        }
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && customizeMenu) {
          customizeMenu.removeAttribute("open");
        }
      });

      function toast(message) {
        const node = $("#toast"); node.textContent = message; node.classList.add("show");
        clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove("show"), 1900);
      }

      // Scratchpad: persist notes locally in this browser.
      const scratchpad = $("#scratchpadInput");
      const scratchpadStatus = $("#scratchpadStatus");
      const clearScratchpad = $("#clearScratchpad");

      scratchpad.value = store.get("space.scratchpad", "");

      scratchpad.addEventListener("input", () => {
        store.set("space.scratchpad", scratchpad.value);
        scratchpadStatus.textContent = "Saved locally";
      });

      clearScratchpad.addEventListener("click", () => {
        if (!scratchpad.value) return;
        scratchpad.value = "";
        store.set("space.scratchpad", "");
        scratchpadStatus.textContent = "Cleared";
      });

      // Clock updater omitted: this dashboard layout has no clock elements.

      let todos = store.get("space.todos", []);
      function renderTodos() {
        const list = $("#todoList"); list.replaceChildren();
        todos.forEach((todo, index) => {
          const row = document.createElement("label"); row.className = "todo-row" + (todo.done ? " done" : "");
          const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = !!todo.done;
          checkbox.addEventListener("change", () => { todos[index].done = checkbox.checked; saveTodos(); });
          const text = document.createElement("span"); text.textContent = todo.text;
          const remove = document.createElement("button"); remove.type = "button"; remove.className = "icon-btn"; remove.textContent = "×"; remove.setAttribute("aria-label", "Remove task");
          remove.addEventListener("click", () => { todos.splice(index, 1); saveTodos(); });
          row.append(checkbox, text, remove); list.append(row);
        });
        $("#taskCount").textContent = todos.filter(todo => !todo.done).length;
      }
      function saveTodos() { store.set("space.todos", todos); renderTodos(); }
      $("#todoForm").addEventListener("submit", event => {
        event.preventDefault(); const value = $("#todoInput").value.trim(); if (!value) return;
        todos.push({text:value, done:false}); $("#todoInput").value = ""; saveTodos();
      });
      renderTodos();

      const taskWidget = $("#taskWidget");
      function setTaskWidgetOpen(open) {
        taskWidget.classList.toggle("expanded", open);
        taskWidget.setAttribute("aria-expanded", String(open));
        taskWidget.setAttribute("aria-label", open ? "Task list expanded" : "Open task list");
        $("#taskWidgetHint").textContent = open ? "Manage your list, then save to close" : "Click to manage your tasks";
      }
      taskWidget.addEventListener("click", event => {
        if (event.target.closest("button, input, label, form")) return;
        if (!taskWidget.classList.contains("expanded")) setTaskWidgetOpen(true);
      });
      taskWidget.addEventListener("keydown", event => {
        if ((event.key === "Enter" || event.key === " ") && !taskWidget.classList.contains("expanded")) {
          event.preventDefault(); setTaskWidgetOpen(true);
        }
      });
      $("#saveTasks").addEventListener("click", () => setTaskWidgetOpen(false));

      let backgrounds = store.get("space.backgrounds", []);
      let backgroundIndex = store.get("space.backgroundIndex", 0);
      function applyBackground(index) {
        if (!backgrounds.length) {
          $("#background").style.backgroundImage = "radial-gradient(ellipse at 50% 20%, #55546c, #171a25 68%)";
          $("#backgroundCount").textContent = "0 images · default background";
          return;
        }
        backgroundIndex = ((index % backgrounds.length) + backgrounds.length) % backgrounds.length;
        $("#background").style.backgroundImage = `url("${backgrounds[backgroundIndex].replace(/["\\]/g, "")}")`;
        store.set("space.backgroundIndex", backgroundIndex);
        $("#backgroundCount").textContent = `${backgrounds.length} image${backgrounds.length === 1 ? "" : "s"} · showing ${backgroundIndex + 1}`;
      }
      function saveBackgroundList() {
        backgrounds = $("#backgroundUrls").value.split(/\r?\n/).map(url => url.trim()).filter(url => /^https?:\/\/\S+$/i.test(url));
        store.set("space.backgrounds", backgrounds); backgroundIndex = 0; applyBackground(0);
        toast(`${backgrounds.length} background URL${backgrounds.length === 1 ? "" : "s"} saved`);
      }
      $("#backgroundUrls").value = backgrounds.join("\n");
      $("#saveBackgrounds").addEventListener("click", saveBackgroundList);
      $("#nextBackground").addEventListener("click", () => applyBackground(backgroundIndex + 1));
      applyBackground(backgroundIndex);
      // Rotate only when multiple image URLs have been supplied.
      setInterval(() => { if (backgrounds.length > 1) applyBackground(backgroundIndex + 1); }, 60000);

      document.querySelectorAll("[data-placeholder]").forEach(node => node.addEventListener("click", event => {
        event.preventDefault(); toast(`${node.dataset.placeholder}: placeholder for future integration`);
      }));
      // Search using the selected search engine.
      const searchEngines = {
        google: "https://www.google.com/search?q=",
        yahoo: "https://search.yahoo.com/search?p=",
        brave: "https://search.brave.com/search?q=",
        bing: "https://www.bing.com/search?q=",
        duckduckgo: "https://duckduckgo.com/?q="
      };

      $("#heroSearchForm").addEventListener("submit", event => {
        event.preventDefault();
        const query = $("#heroSearchInput").value.trim();
        const engine = $("#searchEngine").value;
        if (!query || !searchEngines[engine]) return;
        window.location.href = searchEngines[engine] + encodeURIComponent(query);
      });

      // Daily Spark: load a fresh quote and fact independently from public APIs.
      const QUOTE_API = "https://dummyjson.com/quotes/random";
      const FACT_API = "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en";
      let sparkRequestId = 0;

      async function fetchJson(url, label) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        try {
          const response = await fetch(url, {
            method: "GET",
            headers: { Accept: "application/json" },
            signal: controller.signal
          });
          if (!response.ok) throw new Error(`${label} API returned HTTP ${response.status}`);
          return await response.json();
        } finally {
          clearTimeout(timeoutId);
        }
      }

      async function loadDailySpark() {
        const requestId = ++sparkRequestId;
        const quoteElement = $("#sparkQuote");
        const authorElement = $("#sparkAuthor");
        const factElement = $("#dailyChallenge");
        const refreshButton = $("#refreshSpark");

        refreshButton.disabled = true;
        refreshButton.textContent = "↻ Loading...";
        quoteElement.textContent = "Finding your next spark...";
        authorElement.textContent = "Loading a little inspiration...";
        factElement.textContent = "✦ Discovering something interesting...";

        // Do not wait for the fact API before displaying the quote.
        const quoteTask = (async () => {
          try {
            const data = await fetchJson(QUOTE_API, "Quote");
            if (requestId !== sparkRequestId) return;

            if (!data || typeof data.quote !== "string" || !data.quote.trim()) {
              throw new Error("Quote API returned an unexpected response");
            }

            quoteElement.textContent = data.quote.trim();
            authorElement.textContent = `— ${data.author || "Unknown"}`;
          } catch (error) {
            console.error("Quote API error:", error);
            if (requestId === sparkRequestId) {
              quoteElement.textContent = "Stay curious. Keep creating.";
              authorElement.textContent = "A little progress every day makes a difference.";
            }
          }
        })();

        const factTask = (async () => {
          try {
            const data = await fetchJson(FACT_API, "Fact");
            if (requestId !== sparkRequestId) return;

            if (!data || typeof data.text !== "string" || !data.text.trim()) {
              throw new Error("Fact API returned an unexpected response");
            }

            factElement.textContent = "✦ Did you know? " + data.text.trim();
          } catch (error) {
            console.error("Fact API error:", error);
            if (requestId === sparkRequestId) {
              factElement.textContent = "✦ Keep exploring. There's always something new to learn.";
            }
          }
        })();

        await Promise.all([quoteTask, factTask]);

        if (requestId === sparkRequestId) {
          refreshButton.disabled = false;
          refreshButton.textContent = "↻ New spark";
        }
      }

      // Fetch once whenever the New Tab page opens; refresh with New spark.
      loadDailySpark();
      $("#refreshSpark").addEventListener("click", loadDailySpark);

      // Background rotation controls are available from the Customize dropdown.
    })();
  