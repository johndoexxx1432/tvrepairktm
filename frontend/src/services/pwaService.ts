// src/services/pwaService.ts

export function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    // Only in production & over HTTPS
    if (import.meta.env.PROD) {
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
    } else {
      console.log("ℹ️ Service worker not registered in development.");
    }
  } else {
    console.log("ℹ️ Service workers are not supported in this browser.");
  }
}
