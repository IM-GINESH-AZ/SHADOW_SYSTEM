(() => {
  const $ = (s) => document.querySelector(s);
  const toast = (message) => {
    const el = $("#toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  };

  // GitHub Pages is static hosting. Set an API URL only after deploying
  // a secure backend that implements the documented endpoints.
  let apiBase = localStorage.getItem("shadow_api_base") || "";
  const dialog = $("#apiDialog");
  const updateConnection = () => {
    $("#connectionLabel").textContent = apiBase ? "API URL saved" : "API offline";
    $(".status-dot").style.background = apiBase ? "#ffb34f" : "#ffb34f";
    $("#apiUrl").value = apiBase;
  };
  updateConnection();

  $("#connectBtn").addEventListener("click", () => dialog.showModal());
  $("#mobileMenu").addEventListener("click", () => $("#nav").classList.toggle("open"));
  $("#saveApi").addEventListener("click", (event) => {
    event.preventDefault();
    const value = $("#apiUrl").value.trim().replace(/\/+$/, "");
    if (value && !/^https:\/\//i.test(value)) { toast("Use an HTTPS API address."); return; }
    apiBase = value; localStorage.setItem("shadow_api_base", apiBase); updateConnection(); dialog.close();
    toast(apiBase ? "API address saved. Backend connection still needs to be implemented." : "API address cleared.");
  });

  async function api(path, method = "GET", body = undefined) {
    if (!apiBase) throw new Error("The bot API has not been deployed yet.");
    const response = await fetch(apiBase + path, {
      method, headers: {"Content-Type":"application/json"},
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `API error (${response.status})`);
    return data;
  }

  document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", async () => {
      const action = button.dataset.action;
      try {
        if (action === "battle") {
          const target = $("#battleTarget").value.trim().replace(/^@/, "");
          if (!target) { toast("Enter an opponent username."); return; }
          await api("/api/battles/challenge", "POST", {username: target});
        } else if (action === "buy") {
          await api("/api/shop/buy", "POST", {item_id: button.dataset.item});
        } else if (action === "daily") {
          await api("/api/economy/daily", "POST", {});
        } else {
          await api("/api/guilds", "GET");
        }
        toast("Request completed.");
      } catch (error) {
        toast(error.message);
      }
    });
  });

  // Optional read-only dashboard refresh once the API implements this route.
  async function loadDashboard() {
    if (!apiBase) return;
    try {
      const data = await api("/api/me");
      if (data.aura !== undefined) $("#auraValue").textContent = Number(data.aura).toLocaleString();
      if (data.shadow_coins !== undefined) $("#coinsValue").textContent = Number(data.shadow_coins).toLocaleString() + " SC";
      if (data.rank) $("#rankValue").textContent = data.rank;
      if (data.battles !== undefined) $("#battlesValue").textContent = data.battles;
      if (data.username) toast(`Hunter data loaded: ${data.username}`);
    } catch (error) {
      // Keep the public interface usable while the backend is offline.
      console.info("SHADOW API:", error.message);
    }
  }
  loadDashboard();
})();