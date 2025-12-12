export async function subscribeUser() {
  // Only attempt to subscribe if service workers are supported
  if (!("serviceWorker" in navigator)) return;

  // Wait for an active service worker
  const reg = await navigator.serviceWorker.ready;

  // Read the VAPID public key from environment. Vite will only expose variables prefixed with VITE_,
  // so ensure VITE_VAPID_PUBLIC_KEY is defined. If undefined, skip subscription to avoid runtime errors.
  const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
  if (!vapidKey) {
    console.warn(
      "Push subscription skipped: VITE_VAPID_PUBLIC_KEY is not set in your environment."
    );
    return;
  }

  // Subscribe the user to push notifications
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidKey),
  });

  // Persist the subscription on the server
  await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sub),
  });
}

function urlBase64ToUint8Array(base64) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/\-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}
