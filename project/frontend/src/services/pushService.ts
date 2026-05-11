import * as api from "./apiService";

export type PushPermissionState = "unsupported" | "default" | "granted" | "denied";

export function getPushPermissionState(): PushPermissionState {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
    return "unsupported";
  }
  return Notification.permission as PushPermissionState;
}

export async function subscribeUser() {
  if (getPushPermissionState() === "unsupported") {
    throw new Error("Push notifications are not supported in this browser.");
  }

  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Notification permission was not granted.");
  }

  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (existing) {
    await api.subscribePush(existing);
    return existing;
  }

  const keyFromServer = await api.fetchPushPublicKey().then((result) => result?.publicKey).catch(() => null);
  const vapidKey = keyFromServer || import.meta.env.VITE_VAPID_PUBLIC_KEY;
  if (!vapidKey) {
    throw new Error("Push is not configured yet. Missing VAPID public key.");
  }

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidKey),
  });

  await api.subscribePush(subscription);
  return subscription;
}

export async function unsubscribeUser() {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return;
  await api.unsubscribePush(subscription.endpoint).catch(() => undefined);
  await subscription.unsubscribe();
}

export async function updateAppBadge(count: number) {
  if (typeof navigator === "undefined") return;
  try {
    if ("setAppBadge" in navigator && "clearAppBadge" in navigator) {
      if (count > 0) {
        await (navigator as any).setAppBadge(count);
      } else {
        await (navigator as any).clearAppBadge();
      }
    }
    navigator.serviceWorker?.controller?.postMessage({ type: "UNREAD_COUNT", count });
  } catch (error) {
    console.warn("App badge update failed:", error);
  }
}

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/\-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}
