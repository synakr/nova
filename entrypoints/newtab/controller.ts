// @ts-nocheck

(() => {
  const $ = (selector) => document.querySelector(selector);

  const store = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    },
  };

  let toastTimer;
  const customizeMenu = $("#customizeMenu");

  document.addEventListener("click", (event) => {
    if (customizeMenu && !customizeMenu.contains(event.target)) {
      customizeMenu.removeAttribute("open");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && customizeMenu) {
      customizeMenu.removeAttribute("open");
    }
  });

  function toast(message) {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 1900);
  }

  // ==========================================
  // PROFILE
  // ==========================================

  const profileName = $("#profileDisplayName");
  const profileNameForm = $("#profileNameForm");
  const profileNameInput = $("#profileNameInput");
  const profileEditName = $("#profileEditName");
  const profileImageInput = $("#profileImageInput");
  const profileImageButton = $("#profileImageButton");
  const profileAvatarImage = $("#profileAvatarImage");
  const profileAvatarFallback = $("#profileAvatarFallback");

  function renderProfileName(value) {
    const name =
      String(value || "Space User")
        .trim()
        .slice(0, 32) || "Space User";

    profileName.textContent = name;
    profileAvatarFallback.textContent = name.charAt(0).toUpperCase();
  }

  renderProfileName(store.get("space.profileName", "Space User"));

  profileEditName.addEventListener("click", () => {
    profileNameInput.value = profileName.textContent;
    profileNameForm.hidden = false;
    profileName.hidden = true;
    profileEditName.hidden = true;
    profileNameInput.focus();
    profileNameInput.select();
  });

  function finishProfileName(save) {
    if (save) {
      const name = profileNameInput.value.trim().slice(0, 32) || "Space User";

      store.set("space.profileName", name);
      renderProfileName(name);
    }

    profileNameForm.hidden = true;
    profileName.hidden = false;
    profileEditName.hidden = false;
  }

  profileNameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    finishProfileName(true);
  });

  profileNameInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") finishProfileName(false);
  });

  profileNameInput.addEventListener("blur", () => {
    if (!profileNameForm.hidden) finishProfileName(true);
  });

  function renderProfileImage(dataUrl) {
    if (dataUrl) {
      profileAvatarImage.src = dataUrl;
      profileAvatarImage.hidden = false;
      profileAvatarFallback.hidden = true;
    } else {
      profileAvatarImage.removeAttribute("src");
      profileAvatarImage.hidden = true;
      profileAvatarFallback.hidden = false;
    }
  }

  renderProfileImage(store.get("space.profileImage", ""));

  profileImageButton.addEventListener("click", () => {
    profileImageInput.click();
  });

  profileImageInput.addEventListener("change", () => {
    const file = profileImageInput.files && profileImageInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast("Please choose an image file");
      profileImageInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const maxSide = 480;

        const scale = Math.min(
          1,
          maxSide / Math.max(image.naturalWidth, image.naturalHeight),
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));

        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

        const context = canvas.getContext("2d");

        if (!context) {
          toast("Couldn't process that image");
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const compactImage = canvas.toDataURL("image/jpeg", 0.82);

        try {
          store.set("space.profileImage", compactImage);
          renderProfileImage(compactImage);
          toast("Profile picture updated");
        } catch {
          toast("Image is too large to save");
        }

        profileImageInput.value = "";
      };

      image.onerror = () => toast("Couldn't load that image");
      image.src = String(reader.result || "");
    };

    reader.onerror = () => toast("Couldn't read that image");
    reader.readAsDataURL(file);
  });

  // ==========================================
  // HERO IMAGE UPLOAD
  // ==========================================

  const heroArtButton = $("#heroArtButton");
  const heroArtInput = $("#heroArtInput");
  const heroArtImage = $("#heroArtImage");
  const heroArtPlaceholder = $("#heroArtPlaceholder");

  function renderHeroImage(dataUrl) {
    if (dataUrl) {
      heroArtImage.src = dataUrl;
      heroArtImage.hidden = false;
      heroArtPlaceholder.hidden = true;
    } else {
      heroArtImage.removeAttribute("src");
      heroArtImage.hidden = true;
      heroArtPlaceholder.hidden = false;
    }
  }

  // Restore previously uploaded image.
  renderHeroImage(store.get("space.heroImage", ""));

  // Open image picker.
  heroArtButton.addEventListener("click", () => {
    heroArtInput.click();
  });

  // Process selected image.
  heroArtInput.addEventListener("change", () => {
    const file = heroArtInput.files && heroArtInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast("Please choose an image file");
      heroArtInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        // Resize image before storing.
        const maxSide = 600;

        const scale = Math.min(
          1,
          maxSide / Math.max(image.naturalWidth, image.naturalHeight),
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));

        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

        const context = canvas.getContext("2d");

        if (!context) {
          toast("Couldn't process that image");
          heroArtInput.value = "";
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const compactImage = canvas.toDataURL("image/jpeg", 0.82);

        try {
          store.set("space.heroImage", compactImage);
          renderHeroImage(compactImage);
          toast("Hero image updated");
        } catch (error) {
          console.error("Hero image save failed:", error);
          toast("Image is too large to save. Try a smaller image.");
        } finally {
          heroArtInput.value = "";
        }
      };

      image.onerror = () => {
        toast("Couldn't load that image");
        heroArtInput.value = "";
      };

      image.src = String(reader.result || "");
    };

    reader.onerror = () => {
      toast("Couldn't read that image");
      heroArtInput.value = "";
    };

    reader.readAsDataURL(file);
  });

  // ==========================================
  // SCRATCHPAD
  // ==========================================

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

  // ==========================================
  // TASK MANAGEMENT
  // ==========================================

  let todos = store.get("space.todos", []);

  function renderRightTasks() {
    const list = $("#rightTaskList");
    const empty = $("#rightTaskEmpty");

    list.replaceChildren();

    const remaining = todos.filter((todo) => !todo.done);

    empty.hidden = remaining.length > 0;

    remaining.slice(0, 7).forEach((todo) => {
      const row = document.createElement("label");
      row.className = "right-task-row";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = false;

      checkbox.addEventListener("change", () => {
        const actual = todos.indexOf(todo);

        if (actual >= 0) {
          todos[actual].done = true;
          saveTodos();
        }
      });

      const text = document.createElement("span");
      text.textContent = todo.text;

      row.append(checkbox, text);
      list.append(row);
    });
  }

  function renderTodos() {
    const list = $("#todoList");

    list.replaceChildren();

    todos.forEach((todo, index) => {
      const row = document.createElement("label");

      row.className = "todo-row" + (todo.done ? " done" : "");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = !!todo.done;

      checkbox.addEventListener("change", () => {
        todos[index].done = checkbox.checked;
        saveTodos();
      });

      const text = document.createElement("span");
      text.textContent = todo.text;

      const remove = document.createElement("button");

      remove.type = "button";
      remove.className = "icon-btn";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Remove task");

      remove.addEventListener("click", () => {
        todos.splice(index, 1);
        saveTodos();
      });

      row.append(checkbox, text, remove);
      list.append(row);
    });

    const remaining = todos.filter((todo) => !todo.done).length;

    $("#taskCount").textContent = remaining;

    $("#taskModalCount").textContent =
      `${remaining} task${remaining === 1 ? "" : "s"} remaining`;

    renderRightTasks();
  }

  function saveTodos() {
    store.set("space.todos", todos);
    renderTodos();
  }

  $("#todoForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const input = $("#todoInput");
    const value = input.value.trim();

    if (!value) return;

    todos.push({
      text: value,
      done: false,
    });

    input.value = "";

    saveTodos();
    input.focus();
  });

  renderTodos();

  // Task modal.
  const taskWidget = $("#taskWidget");
  const taskModal = $("#taskModal");

  function setTaskWidgetOpen(open) {
    taskModal.hidden = !open;

    taskWidget.setAttribute("aria-expanded", String(open));

    if (open) $("#todoInput").focus();
  }

  taskWidget.addEventListener("click", () => {
    setTaskWidgetOpen(true);
  });

  taskWidget.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setTaskWidgetOpen(true);
    }
  });

  $("#openTasksFromPanel").addEventListener("click", () => {
    setTaskWidgetOpen(true);
  });

  $("#closeTasks").addEventListener("click", () => {
    setTaskWidgetOpen(false);
  });

  $("#saveTasks").addEventListener("click", () => {
    setTaskWidgetOpen(false);
  });

  taskModal.addEventListener("click", (event) => {
    if (event.target === taskModal) {
      setTaskWidgetOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !taskModal.hidden) {
      setTaskWidgetOpen(false);
    }
  });

  // ==========================================
  // WORKSPACE NAVIGATION
  // ==========================================

  const workspaceItems = $("#customWorkspaceItems");
  const collectionsNode = $("#customCollections");

  function addNavEntry(container, item, collection = false) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "nav-item custom-nav-item";

    const emoji = document.createElement("span");

    emoji.className = "nav-emoji";
    emoji.textContent = collection ? "▤" : "↗";

    const label = document.createElement("span");

    label.className = "nav-label";
    label.textContent = item.title;

    button.append(emoji, label);

    button.title = item.url || item.title;

    button.addEventListener("click", () => {
      if (item.url) {
        chrome.tabs.create({ url: item.url });
      } else {
        toast(item.title);
      }
    });

    container.append(button);
  }

  function renderCustomEntries() {
    workspaceItems.replaceChildren();
    collectionsNode.replaceChildren();

    store.get("space.workspaceItems", []).forEach((item) => {
      addNavEntry(workspaceItems, item);
    });

    store.get("space.collections", []).forEach((item) => {
      addNavEntry(collectionsNode, item, true);
    });
  }

  renderCustomEntries();

  $("#addWorkspaceItem").addEventListener("click", () => {
    const title = prompt("Name this workspace shortcut:");

    if (!title?.trim()) return;

    const rawUrl = prompt("Enter a website URL:");

    if (!rawUrl?.trim()) return;

    let url;

    try {
      url = new URL(
        /^https?:\/\//i.test(rawUrl.trim())
          ? rawUrl.trim()
          : `https://${rawUrl.trim()}`,
      );

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error();
      }
    } catch {
      toast("Please enter a valid website URL");
      return;
    }

    const items = store.get("space.workspaceItems", []);

    items.push({
      title: title.trim().slice(0, 28),
      url: url.href,
    });

    store.set("space.workspaceItems", items);

    renderCustomEntries();
    toast("Workspace shortcut added");
  });

  $("#addCollection").addEventListener("click", () => {
    const title = prompt("Name your collection:");

    if (!title?.trim()) return;

    const collections = store.get("space.collections", []);

    collections.push({
      title: title.trim().slice(0, 28),
    });

    store.set("space.collections", collections);

    renderCustomEntries();
    toast("Collection added");
  });

  document.querySelectorAll("[data-workspace-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const pages = {
        bookmarks: "chrome://bookmarks/",
        history: "chrome://history/",
        downloads: "chrome://downloads/",
        extensions: "chrome://extensions/",
      };

      const page = pages[button.dataset.workspaceAction];

      if (page) {
        chrome.tabs.create({ url: page });
      }
    });
  });

  // ==========================================
  // BACKGROUND CUSTOMIZATION
  // ==========================================

  let backgrounds = store.get("space.backgrounds", []);
  let backgroundIndex = store.get("space.backgroundIndex", 0);

  function applyBackground(index) {
    if (!backgrounds.length) {
      $("#background").style.backgroundImage =
        "radial-gradient(ellipse at 50% 20%, #55546c, #171a25 68%)";

      $("#backgroundCount").textContent = "0 images · default background";

      return;
    }

    backgroundIndex =
      ((index % backgrounds.length) + backgrounds.length) % backgrounds.length;

    $("#background").style.backgroundImage =
      `url("${backgrounds[backgroundIndex].replace(/["\\]/g, "")}")`;

    store.set("space.backgroundIndex", backgroundIndex);

    $("#backgroundCount").textContent =
      `${backgrounds.length} image${backgrounds.length === 1 ? "" : "s"} · showing ${backgroundIndex + 1}`;
  }

  function saveBackgroundList() {
    backgrounds = $("#backgroundUrls")
      .value.split(/\r?\n/)
      .map((url) => url.trim())
      .filter((url) => /^https?:\/\/\S+$/i.test(url));

    store.set("space.backgrounds", backgrounds);

    backgroundIndex = 0;

    applyBackground(0);

    toast(
      `${backgrounds.length} background URL${backgrounds.length === 1 ? "" : "s"} saved`,
    );
  }

  $("#backgroundUrls").value = backgrounds.join("\n");

  $("#saveBackgrounds").addEventListener("click", saveBackgroundList);

  $("#nextBackground").addEventListener("click", () => {
    applyBackground(backgroundIndex + 1);
  });

  applyBackground(backgroundIndex);

  // Rotate only when multiple image URLs have been supplied.
  setInterval(() => {
    if (backgrounds.length > 1) {
      applyBackground(backgroundIndex + 1);
    }
  }, 60000);

  // ==========================================
  // PLACEHOLDER ACTIONS
  // ==========================================

  document.querySelectorAll("[data-placeholder]").forEach((node) => {
    node.addEventListener("click", (event) => {
      event.preventDefault();

      toast(`${node.dataset.placeholder}: placeholder for future integration`);
    });
  });

  // ==========================================
  // SEARCH
  // ==========================================

  const searchEngines = {
    google: "https://www.google.com/search?q=",
    yahoo: "https://search.yahoo.com/search?p=",
    brave: "https://search.brave.com/search?q=",
    bing: "https://www.bing.com/search?q=",
    duckduckgo: "https://duckduckgo.com/?q=",
  };

  $("#heroSearchForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const query = $("#heroSearchInput").value.trim();
    const engine = $("#searchEngine").value;

    if (!query || !searchEngines[engine]) return;

    window.location.href = searchEngines[engine] + encodeURIComponent(query);
  });

  // ==========================================
  // DAILY SPARK: QUOTE + FACT
  // ==========================================

  const QUOTE_API = "https://dummyjson.com/quotes/random";

  const FACT_API =
    "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en";

  let sparkRequestId = 0;

  async function fetchJson(url, label) {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`${label} API returned HTTP ${response.status}`);
      }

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

    // Load quote and fact independently.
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

          authorElement.textContent =
            "A little progress every day makes a difference.";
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

        factElement.textContent = data.text.trim();
      } catch (error) {
        console.error("Fact API error:", error);

        if (requestId === sparkRequestId) {
          factElement.textContent =
            "✦ Keep exploring. There's always something new to learn.";
        }
      }
    })();

    await Promise.all([quoteTask, factTask]);

    if (requestId === sparkRequestId) {
      refreshButton.disabled = false;
      refreshButton.textContent = "↻";
    }
  }

  // Fetch once whenever the New Tab page opens.
  loadDailySpark();

  $("#refreshSpark").addEventListener("click", loadDailySpark);

  // Background rotation controls are available
  // from the Customize dropdown.
})();
