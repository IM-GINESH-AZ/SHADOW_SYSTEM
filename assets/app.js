(() => {
  const $ = (s) => document.querySelector(s);

  const DEFAULT_API =
    "https://influence-engines-learned-touched.trycloudflare.com";

  let apiBase = localStorage.getItem("shadow_api_base") || DEFAULT_API;

  const dialog = $("#apiDialog");

  const toast = (message) => {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 3200);
  };

  function updateConnection(online = false) {
    $("#connectionLabel").textContent =
      online ? "API ONLINE" : "API OFFLINE";

    $(".status-dot").style.background =
      online ? "#39ff91" : "#ffb34f";

    $("#apiUrl").value = apiBase;
  }

  async function api(path) {
    if (!apiBase) {
      throw new Error("API address not configured.");
    }

    const response = await fetch(apiBase + path);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `API Error ${response.status}`);
    }

    return data;
  }

  // API CONNECTION

  async function checkConnection() {
    try {
      const data = await api("/api/health");

      if (data.status !== "online") {
        throw new Error("API is not online.");
      }

      updateConnection(true);

      $("#apiNotice").innerHTML =
        "<b>✓ SYSTEM ONLINE</b>" +
        "<span>SHADOW SYSTEM API connected successfully. Live public data is available.</span>";

      return true;

    } catch (error) {
      updateConnection(false);

      $("#apiNotice").innerHTML =
        "<b>⚠ API OFFLINE</b>" +
        "<span>Unable to reach the SHADOW SYSTEM backend. Check your phone and tunnel.</span>";

      console.error(error);

      return false;
    }
  }

  // HUNTER PROFILE

  async function searchHunter() {
    const username = $("#profileUsername").value
      .trim()
      .replace(/^@/, "");

    if (!username) {
      toast("Enter a hunter username.");
      return;
    }

    try {
      const data = await api(
        "/api/hunter/" + encodeURIComponent(username)
      );

      const hunter = data.hunter;

      $("#auraValue").textContent =
        Number(hunter.aura).toLocaleString();

      $("#rankValue").textContent = hunter.rank;

      $("#profileMessage").textContent =
        "Hunter: " + hunter.username +
        " | Roasts Given: " + hunter.roasts_given +
        " | Roasts Received: " + hunter.roasts_received;

      $("#battleStats").textContent =
        "Loading battle statistics...";

      $("#coinsValue").textContent = "Unavailable";

      await loadBattleStats(hunter.username);

      toast("Hunter profile loaded.");

    } catch (error) {
      $("#profileMessage").textContent = error.message;
      toast(error.message);
    }
  }

  // BATTLE STATISTICS

  async function loadBattleStats(username) {
    try {
      const data = await api(
        "/api/battles/stats/" + encodeURIComponent(username)
      );

      const stats = data.stats;

      $("#battlesValue").textContent =
        Number(stats.total).toLocaleString();

      $("#battleStats").textContent =
        `Wins: ${stats.wins} | Losses: ${stats.losses} | Draws: ${stats.draws}`;

    } catch (error) {
      $("#battleStats").textContent =
        "Battle statistics unavailable.";
    }
  }

  // HUNTER LEADERBOARD

  async function loadLeaderboard() {
    const container = $("#leaderboardList");

    try {
      const data = await api("/api/leaderboard");

      container.innerHTML = "";

      data.hunters.forEach((hunter) => {
        const item = document.createElement("div");

        item.className = "leader-item";

        item.innerHTML = `
          <span class="leader-rank">#${hunter.position}</span>
          <span class="leader-name"></span>
          <span class="leader-aura"></span>
        `;

        item.querySelector(".leader-name").textContent =
          hunter.username;

        item.querySelector(".leader-aura").textContent =
          Number(hunter.aura).toLocaleString() + " Aura";

        container.appendChild(item);
      });

    } catch (error) {
      container.textContent = "Leaderboard unavailable.";
      console.error(error);
    }
  }

  // GUILD LEADERBOARD

  async function loadGuilds() {
    const container = $("#guildLeaderboard");

    try {
      const data = await api("/api/guilds/leaderboard");

      container.innerHTML = "";

      if (!data.guilds.length) {
        container.textContent = "No guilds found.";
        return;
      }

      data.guilds.forEach((guild) => {
        const item = document.createElement("div");

        item.className = "leader-item";

        item.innerHTML = `
          <span class="leader-rank">#${guild.position}</span>
          <span class="leader-name"></span>
          <span class="leader-aura"></span>
        `;

        item.querySelector(".leader-name").textContent =
          guild.name;

        item.querySelector(".leader-aura").textContent =
          Number(guild.total_aura).toLocaleString() + " Aura";

        container.appendChild(item);
      });

    } catch (error) {
      container.textContent = "Guild rankings unavailable.";
      console.error(error);
    }
  }

  // API SETTINGS

  $("#connectBtn").addEventListener("click", () => {
    dialog.showModal();
  });

  $("#saveApi").addEventListener("click", async (event) => {
    event.preventDefault();

    const value = $("#apiUrl").value.trim().replace(/\/+$/, "");

    if (!/^https:\/\//i.test(value)) {
      toast("Enter a valid HTTPS API address.");
      return;
    }

    apiBase = value;

    localStorage.setItem("shadow_api_base", apiBase);

    dialog.close();

    const online = await checkConnection();

    if (online) {
      await refreshDashboard();
      toast("SHADOW SYSTEM connected.");
    } else {
      toast("Connection failed. Check your API.");
    }
  });

  // MOBILE MENU

  $("#mobileMenu").addEventListener("click", () => {
    $("#nav").classList.toggle("open");
  });

  // PROFILE SEARCH

  $("#searchHunter").addEventListener("click", searchHunter);

  $("#profileUsername").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      searchHunter();
    }
  });

  // LOCK UNSUPPORTED ACTIONS

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      toast(
        "This feature requires secure website authentication. Use the Instagram bot for now."
      );
    });
  });

  // REFRESH DATA

  async function refreshDashboard() {
    const online = await checkConnection();

    if (!online) return;

    await Promise.all([
      loadLeaderboard(),
      loadGuilds()
    ]);
  }

  // START SYSTEM

  updateConnection(false);

  refreshDashboard();

  // Refresh public rankings periodically.

  setInterval(() => {
    refreshDashboard();
  }, 60000);

})();
