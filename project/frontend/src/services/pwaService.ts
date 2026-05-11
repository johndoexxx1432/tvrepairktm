export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.log("ℹ️ Service workers are not supported in this browser.");
  return;
  }

  if (!import.meta.env.PROD) {
    console.log("ℹ️ Service worker not registered in development.");
    return;
  }

  window.addEventListener("load", async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations
          .filter((existing) => existing.active?.scriptURL.endsWith("/service-worker.js"))
          .map((existing) => existing.unregister()),
      );

      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("✅ Service worker registered:", registration.scope);

      registration.addEventListener("updatefound", () => {
        const installingWorker = registration.installing;
        if (!installingWorker) {
          return;
        }

        installingWorker.addEventListener("statechange", () => {
          if (
            installingWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            console.log("ℹ️ New app version is available. Refresh to update.");
          }
        });
      });
    } catch (error) {
      console.error("❌ Service worker registration failed:", error);
    }
  });
}
