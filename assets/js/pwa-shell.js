(() => {
  "use strict";
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let deferredInstallPrompt = null;
  let installPanel = null;

  function toast(message, actionLabel, action) {
    document.querySelector(".pwa-toast")?.remove();
    const node = document.createElement("div");
    node.className = "pwa-toast";
    node.setAttribute("role", "status");
    const label = document.createElement("span");
    label.textContent = message;
    node.append(label);
    if (actionLabel && action) {
      const button = document.createElement("button");
      button.type = "button"; button.textContent = actionLabel;
      button.addEventListener("click", () => { node.remove(); action(); }, { once: true });
      node.append(button);
    }
    document.body.append(node);
    window.setTimeout(() => node.remove(), 6500);
  }

  function safeSessionGet(key) { try { return sessionStorage.getItem(key); } catch (_) { return null; } }\n  function safeSessionSet(key, value) { try { sessionStorage.setItem(key, value); } catch (_) {} }\n\n  function showInstallPanel() {
    if (isStandalone() || installPanel || safeSessionGet("dvnm-install-dismissed") === "1") return;
    installPanel = document.createElement("aside");
    installPanel.className = "pwa-install-panel";
    installPanel.setAttribute("aria-label", "Install Davonium Technologies");
    installPanel.innerHTML = '<div class="pwa-install-copy"><strong>Install Davonium Technologies</strong><span>Use Davonium like an app, with an offline-ready page library.</span><a href="/install.html">Installation and offline guide</a></div><div class="pwa-install-actions"><button class="pwa-install-confirm" type="button">Install app</button><button class="pwa-install-dismiss" type="button">Not now</button></div>';
    document.body.append(installPanel);
    const installButton = installPanel.querySelector(".pwa-install-confirm");
    const dismissButton = installPanel.querySelector(".pwa-install-dismiss");
    const syncButton = () => { installButton.textContent = deferredInstallPrompt ? "Install app" : "How to install"; };
    syncButton();
    installButton.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        window.location.href = "/install.html";
        return;
      }
      const prompt = deferredInstallPrompt;
      deferredInstallPrompt = null;
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        toast(choice?.outcome === "accepted" ? "Davonium installation accepted." : "Installation was not completed. You can try again from your browser menu.");
      } catch (_) {
        toast("Open your browser menu and choose Install app or Add to Home screen.");
      }
      installPanel?.remove(); installPanel = null;
    });
    dismissButton.addEventListener("click", () => {
      safeSessionSet("dvnm-install-dismissed", "1");
      installPanel?.remove(); installPanel = null;
    });
  }

  // Keep the PWA controls visible even on browsers that do not emit beforeinstallprompt
  // (including iOS Safari and some Android WebViews).
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (!isStandalone()) {
      if (!installPanel) showInstallPanel();
      const button = installPanel?.querySelector(".pwa-install-confirm");
      if (button) button.textContent = "Install app";
    }
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    installPanel?.remove(); installPanel = null;
    toast("Davonium is installed. Welcome.");
  });

  async function registerWorker() {
    if (!("serviceWorker" in navigator)) {
      toast("Offline app support is not available in this browser.");
      return;
    }
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
      await navigator.serviceWorker.ready;
      document.documentElement.dataset.pwa = "ready";
      window.dispatchEvent(new CustomEvent("davonium:pwa-ready", { detail: { scope: registration.scope } }));
      if (!safeSessionGet("dvnm-sw-ready")) {
        toast("Davonium offline support is ready on this device.");
        safeSessionSet("dvnm-sw-ready", "1");
      }
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            toast("A Davonium update is ready.", "Refresh", () => window.location.reload());
          }
        });
      });
      registration.update().catch(() => {});
    } catch (error) {
      document.documentElement.dataset.pwa = "error";
      window.dispatchEvent(new CustomEvent("davonium:pwa-error", { detail: { message: String(error) } }));
      toast("Offline setup could not finish. Check your connection, then reload.");
    }
  }

  window.addEventListener("online", () => toast("Connection restored."));
  window.addEventListener("offline", () => toast("You are offline. Saved Davonium pages remain available."));
  if (isStandalone() && !reducedMotion) {
    let seen = false;
    seen = safeSessionGet("dvnm-splash-seen") === "1";
    if (!seen) {
      const splash = document.createElement("div");
      splash.className = "pwa-splash pwa-splash-clean";
      splash.setAttribute("role", "status");
      splash.innerHTML = '<div class="pwa-splash-clean-content"><img class="pwa-splash-clean-logo" src="/assets/icons/davonium-app.svg" width="88" height="88" alt=""><span class="pwa-splash-clean-name">DAVONIUM TECHNOLOGIES</span><span class="pwa-splash-clean-line" aria-hidden="true"></span><span class="pwa-splash-clean-caption">Digital products. Practical progress.</span></div><button class="pwa-splash-skip" type="button">Skip</button>';
      document.body.append(splash);
      const dismiss = () => {
        splash.classList.add("is-leaving");
        document.documentElement.classList.remove("pwa-launching");
        safeSessionSet("dvnm-splash-seen", "1");
        window.setTimeout(() => splash.remove(), 180);
      };
      splash.querySelector("button").addEventListener("click", dismiss, { once: true });
      window.setTimeout(dismiss, 900);
    }
  } else {
    document.documentElement.classList.remove("pwa-launching");
  }

  window.addEventListener("load", () => {
    registerWorker();
    if (!isStandalone()) window.setTimeout(showInstallPanel, 1800);
  }, { once: true });
})();
