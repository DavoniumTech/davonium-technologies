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
      splash.innerHTML = '<div class="pwa-universe"></div><div class="pwa-nebula"></div><div class="pwa-ring"></div><button class="pwa-splash-skip" type="button">Skip intro</button><div class="pwa-splash-content"><div class="pwa-splash-logo" aria-hidden="true"></div><h1>DAVONIUM</h1><p>Ideas into impact · Progress for people</p><div class="pwa-splash-line"></div></div>';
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
