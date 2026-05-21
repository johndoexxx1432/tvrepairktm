import { AppNotification, User, UserRole } from "../types";

export const normalizeNotificationLink = (link?: string | null) => {
  if (!link) return null;
  return link.trim().replace(/^#/, "");
};

export const isExternalNotificationLink = (link: string) =>
  /^https?:\/\//i.test(link);

export function resolveNotificationLink(
  notification: AppNotification,
  currentUser?: User | null,
) {
  const directLink = normalizeNotificationLink(notification.link);
  if (directLink) return directLink;

  const metadata = notification.metadata || {};
  const rawNotification = notification as AppNotification & {
    repairId?: unknown;
    ticketNo?: unknown;
  };
  const repairId =
    typeof metadata.repairId === "string"
      ? metadata.repairId
      : typeof rawNotification.repairId === "string"
        ? rawNotification.repairId
        : undefined;
  const ticketNo =
    typeof metadata.ticketNo === "string"
      ? metadata.ticketNo
      : typeof rawNotification.ticketNo === "string"
        ? rawNotification.ticketNo
        : undefined;

  if (repairId && currentUser?.role === UserRole.ADMIN) {
    return `/admin?tab=repairs&repairId=${encodeURIComponent(repairId)}`;
  }

  if (ticketNo) {
    return `/track?ticket=${encodeURIComponent(ticketNo)}`;
  }

  return "/notifications";
}
