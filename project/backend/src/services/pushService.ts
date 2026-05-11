import webpush from "web-push";
import { prisma } from "../db.js";

const vapidSubject = process.env.VAPID_SUBJECT || process.env.VAPID_EMAIL || "mailto:tvrepairkathmandu@gmail.com";
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || process.env.VAPID_PRIVATE;

const isPushConfigured = Boolean(vapidPublicKey && vapidPrivateKey);

if (isPushConfigured) {
  webpush.setVapidDetails(vapidSubject, vapidPublicKey!, vapidPrivateKey!);
} else {
  console.warn("Web Push is not configured. Set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to enable delivery.");
}

export type PushNotificationPayload = {
  notificationId: string;
  title: string;
  body: string;
  message: string;
  link: string;
  unreadCount: number;
  type: string;
  timestamp: string;
  icon?: string;
};

export function getVapidPublicKey() {
  return vapidPublicKey || null;
}

export async function sendPushToUser(userId: string, payload: PushNotificationPayload) {
  if (!isPushConfigured) return;

  const subscriptions = await prisma.pushSubscription.findMany({ where: { userId } });
  if (!subscriptions.length) return;

  await Promise.allSettled(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          JSON.stringify(payload),
        );
      } catch (error: any) {
        const statusCode = error?.statusCode || error?.status;
        if (statusCode === 404 || statusCode === 410) {
          await prisma.pushSubscription.deleteMany({ where: { endpoint: subscription.endpoint } });
          return;
        }
        console.warn("Web Push delivery failed:", error?.message || error);
      }
    }),
  );
}
