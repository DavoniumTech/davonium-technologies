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

  // A short, brand-led launch screen for installed app launches only.
  if (standalone && !reduceMotion) {
    let alreadyShown = false;
    try { alreadyShown = sessionStorage.getItem("dvnm-splash-seen") === "1"; } catch (_) {}
    if (!alreadyShown) {
      const splash = document.createElement("div");
      splash.className = "pwa-splash";
      splash.setAttribute("role", "status");
      splash.setAttribute("aria-label", "Davonium Technologies is starting");
      splash.innerHTML = '<div class="pwa-splash-tech" aria-hidden="true"><svg viewBox="0 0 320 220"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M160 26 236 68v84l-76 42-76-42V68z"/><path d="M160 46 218 78v64l-58 32-58-32V78z"/><path d="M160 67v86M118 91l84 48M202 91l-84 48"/><path d="M80 110H24m216 0h56M160 26V7m0 187v12"/></g><g fill="currentColor"><circle cx="24" cy="110" r="4"/><circle cx="296" cy="110" r="4"/><circle cx="160" cy="7" r="4"/><circle cx="160" cy="213" r="4"/></g><rect x="130" y="80" width="60" height="60" rx="12" fill="#ffffff18" stroke="currentColor" stroke-width="2"/><path d="M145 110h30m-15-15v30" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></div><button class="pwa-splash-skip" type="button">Skip</button><div class="pwa-splash-content"><div class="pwa-splash-logo" aria-hidden="true"></div><span class="pwa-splash-eyebrow">DAVONIUM TECHNOLOGIES</span><h1>Digital Products,<br><em>Engineered for Impact.</em></h1><p>Useful Technology, Built with Care.</p><div class="pwa-splash-purpose">DESIGN <i>·</i> ENGINEERING <i>·</i> DIGITAL INTELLIGENCE</div><div class="pwa-splash-line"></div><small class="pwa-splash-note">Preparing your experience</small></div>';
      document.body.append(splash);
      let dismissed = false;
      const dismiss = () => {
        if (dismissed) return;
        dismissed = true;
        splash.classList.add("is-leaving");
        document.documentElement.classList.remove("pwa-launching");
        try { sessionStorage.setItem("dvnm-splash-seen", "1"); } catch (_) {}
        window.setTimeout(() => splash.remove(), 420);
      };
      splash.querySelector("button").addEventListener("click", dismiss);
      window.setTimeout(dismiss, 2850);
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
