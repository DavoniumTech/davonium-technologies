(() => {
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (standalone && !reduceMotion) {
    let shown = false;
    try { shown = sessionStorage.getItem("dvnm-splash-seen") === "1"; } catch {}
    if (!shown) {
      const splash = document.createElement("div");
      splash.className = "pwa-splash";
      splash.setAttribute("role", "status");
      splash.setAttribute("aria-label", "Davonium Technologies is starting");
      splash.innerHTML = '<div class="pwa-universe"></div><div class="pwa-nebula"></div><div class="pwa-ring"></div><div class="pwa-splash-tech" aria-hidden="true"><svg viewBox="0 0 320 220" role="presentation"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M160 26 236 68v84l-76 42-76-42V68z"/><path d="M160 46 218 78v64l-58 32-58-32V78z"/><path d="M160 67v86M118 91l84 48M202 91l-84 48"/><path d="M80 110H24m216 0h56M160 26V7m0 187v12M91 68 57 34m172 0-34 34M91 152l-34 34m172-34 34 34"/></g><g fill="currentColor"><circle cx="24" cy="110" r="5"/><circle cx="296" cy="110" r="5"/><circle cx="160" cy="7" r="5"/><circle cx="160" cy="213" r="5"/><circle cx="57" cy="34" r="5"/><circle cx="263" cy="34" r="5"/><circle cx="57" cy="186" r="5"/><circle cx="263" cy="186" r="5"/></g><rect x="130" y="80" width="60" height="60" rx="12" fill="#ffffff18" stroke="currentColor" stroke-width="2"/><path d="M145 110h30m-15-15v30" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></div><button class="pwa-splash-skip" type="button">Skip intro</button><div class="pwa-splash-content"><div class="pwa-splash-logo" aria-hidden="true"></div><h1>DAVONIUM</h1><p>Technology for people, businesses and ideas</p><div class="pwa-splash-purpose">DESIGN <i>·</i> ENGINEERING <i>·</i> DIGITAL INTELLIGENCE</div><div class="pwa-splash-line"></div><small class="pwa-splash-note">Useful technology, built with care.</small></div>';
      document.body.append(splash);
      const dismiss = () => { splash.classList.add("is-leaving"); document.documentElement.classList.remove("pwa-launching"); setTimeout(() => splash.remove(), 650); try { sessionStorage.setItem("dvnm-splash-seen", "1"); } catch {} };
      splash.querySelector("button").addEventListener("click", dismiss);
      setTimeout(dismiss, 4500);
    }
  } else {
    document.documentElement.classList.remove("pwa-launching");
  }
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").then(reg => {
        reg.addEventListener("updatefound", () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              const toast = document.createElement("div");
              toast.className = "pwa-toast";
              toast.textContent = "A Davonium update is ready. Refresh this page to use the latest version.";
              document.body.append(toast);
              toast.addEventListener("click", () => location.reload());
            }
          });
        });
      }).catch(() => {});
    });
  }
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    if (standalone || document.querySelector(".pwa-install")) return;
    const button = document.createElement("button");
    button.className = "pwa-install";
    button.type = "button";
    button.textContent = "Install Davonium";
    button.addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      button.remove();
    });
    document.body.append(button);
  });
  window.addEventListener("offline", () => {
    const toast = document.createElement("div");
    toast.className = "pwa-toast";
    toast.textContent = "You are offline. Available saved pages may still open.";
    document.body.append(toast);
    setTimeout(() => toast.remove(), 5000);
  });
})();
