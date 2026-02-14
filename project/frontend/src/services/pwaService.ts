// src/services/pwaService.ts

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.log("ℹ️ Service workers are not supported in this browser.");
    return;
  }

  if (!import.meta.env.PROD) {
    console.log("ℹ️ Service worker not registered in development.");
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("✅ Service worker registered:", registration.scope);
      })
      .catch((error) => {
        console.error("❌ Service worker registration failed:", error);
      });
  });
}
