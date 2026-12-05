(() => {
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const showToast = (message) => {
    const old = document.querySelector(".pwa-toast");
    if (old) old.remove();
    const toast = document.createElement("div");
    toast.className = "pwa-toast";
    toast.setAttribute("role", "status");
    toast.textContent = message;
    document.body.append(toast);
    window.setTimeout(() => toast.remove(), 4200);
  };

  // Minimal, brand-led launch: show the real app icon briefly and never hold up content.
  if (standalone && !reduceMotion) {
    let alreadyShown = false;
    try { alreadyShown = sessionStorage.getItem("dvnm-splash-seen") === "1"; } catch (_) {}
    if (!alreadyShown) {
      const splash = document.createElement("div");
      splash.className = "pwa-splash pwa-splash-clean";
      splash.setAttribute("role", "status");
      splash.setAttribute("aria-label", "Davonium Technologies is starting");
      splash.innerHTML = '<div class="pwa-splash-clean-content"><img class="pwa-splash-clean-logo" src="/assets/icons/davonium-app.svg" width="88" height="88" alt=""><span class="pwa-splash-clean-name">DAVONIUM TECHNOLOGIES</span><span class="pwa-splash-clean-line" aria-hidden="true"></span><span class="pwa-splash-clean-caption">Digital products. Practical progress.</span></div><button class="pwa-splash-skip" type="button" aria-label="Skip launch screen">Skip</button>';
      document.body.append(splash);
      let dismissed = false;
      const dismiss = () => {
        if (dismissed) return;
        dismissed = true;
        splash.classList.add("is-leaving");
        document.documentElement.classList.remove("pwa-launching");
        try { sessionStorage.setItem("dvnm-splash-seen", "1"); } catch (_) {}
        window.setTimeout(() => splash.remove(), 180);
      };
      splash.querySelector(".pwa-splash-skip").addEventListener("click", dismiss, { once: true });
      window.setTimeout(dismiss, 850);
    }
  } else {
    document.documentElement.classList.remove("pwa-launching");
  }

  // Register the root-scoped worker even when this script is loaded from a showcase subfolder.
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(registration => {
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              const toast = document.createElement("div");
              toast.className = "pwa-toast pwa-update-toast";
              toast.setAttribute("role", "status");
              toast.innerHTML = '<span>A Davonium update is ready.</span><button type="button">Refresh</button>';
              toast.querySelector("button").addEventListener("click", () => location.reload());
              document.body.append(toast);
            }
          });
        });
      }).catch(() => {
        // The website remains usable if service workers are unavailable or blocked.
      });
    });
  }

  let installPrompt = null;
  const installDismissed = () => {
    try { return sessionStorage.getItem("dvnm-install-dismissed") === "1"; } catch (_) { return false; }
  };

  function showInstallPanel() {
    if (standalone || installDismissed() || document.querySelector(".pwa-install-panel")) return;
    const panel = document.createElement("aside");
    panel.className = "pwa-install-panel";
    panel.setAttribute("aria-label", "Install Davonium");
    panel.innerHTML = '<div class="pwa-install-copy"><strong>Take Davonium with you</strong><span>Install for an app-like experience and access to saved pages.</span><a href="/install.html">Quick install &amp; offline storage guide</a></div><div class="pwa-install-actions"><button class="pwa-install-confirm" type="button">Install</button><button class="pwa-install-dismiss" type="button">Not now</button></div>';
    document.body.append(panel);

    panel.querySelector(".pwa-install-dismiss").addEventListener("click", () => {
      try { sessionStorage.setItem("dvnm-install-dismissed", "1"); } catch (_) {}
      panel.remove();
    });

    panel.querySelector(".pwa-install-confirm").addEventListener("click", async () => {
      if (!installPrompt) return;
      const promptEvent = installPrompt;
      installPrompt = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === "accepted") {
          showToast("Davonium installation was accepted by your browser.");
        } else {
          showToast("No installation was made. You can try again from your browser menu.");
        }
      } catch (_) {
        showToast("Use your browser menu to install Davonium.");
      }
      panel.remove();
    });
  }

  window.addEventListener("beforeinstallprompt", event => {
    // Defer the browser's native confirmation until the user taps Install.
    event.preventDefault();
    installPrompt = event;
    showInstallPanel();
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    const panel = document.querySelector(".pwa-install-panel");
    if (panel) panel.remove();
    showToast("Davonium is installed. Welcome.");
  });

  window.addEventListener("offline", () => showToast("You are offline. Previously saved pages may still be available."));
  window.addEventListener("online", () => showToast("Connection restored."));
})();
