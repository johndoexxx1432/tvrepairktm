import { NotificationType, Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { sendPushToUser } from "./pushService.js";

export type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  metadata?: Prisma.InputJsonValue | null;
};

type NotificationPayload = Omit<CreateNotificationInput, "userId">;

const defaultNotificationLink = (input: Pick<CreateNotificationInput, "link" | "metadata">) => {
  if (input.link) return input.link;
  const metadata = input.metadata as { repairId?: string | null; ticketNo?: string | null } | null | undefined;
  if (metadata?.ticketNo) return userRepairLink(metadata.ticketNo);
  if (metadata?.repairId) return adminRepairLink(metadata.repairId);
  return "/notifications";
};

async function deliverPushForNotification(notification: {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  createdAt: Date;
}) {
  try {
    const unreadCount = await prisma.notification.count({
      where: { userId: notification.userId, isRead: false },
    });

    await sendPushToUser(notification.userId, {
      notificationId: notification.id,
      title: notification.title,
      body: notification.message,
      message: notification.message,
      link: notification.link || "/notifications",
      unreadCount,
      type: notification.type,
      timestamp: notification.createdAt.toISOString(),
      icon: "/icons/icon-192x192.png",
    });
  } catch (error) {
    console.warn("Best-effort push notification failed:", error);
  }
}

type RepairNotificationContext = {
  id: string;
  ticketNo?: string | null;
  userId?: string | null;
  assignedToId?: string | null;
  userName?: string | null;
  brand?: string | null;
  model?: string | null;
};

const unique = (ids: Array<string | null | undefined>) => [
  ...new Set(ids.filter((id): id is string => Boolean(id))),
];

export const adminRepairLink = (repairId: string) => `/admin?tab=repairs&repairId=${encodeURIComponent(repairId)}`;
export const userRepairLink = (ticketNo?: string | null) =>
  ticketNo ? `/track?ticket=${encodeURIComponent(ticketNo)}` : "/track";

export async function notifyUser(input: CreateNotificationInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      link: defaultNotificationLink(input),
      metadata: input.metadata ?? Prisma.JsonNull,
      isRead: false,
    },
  });

  deliverPushForNotification(notification).catch(() => undefined);
  return notification;
}

export async function notifyUsers(userIds: string[], input: NotificationPayload) {
  const recipientIds = unique(userIds);
  if (!recipientIds.length) return { count: 0 };

  const notifications = await prisma.$transaction(
    recipientIds.map((userId) =>
      prisma.notification.create({
        data: {
          userId,
          type: input.type,
          title: input.title,
          message: input.message,
          link: defaultNotificationLink(input),
          metadata: input.metadata ?? Prisma.JsonNull,
          isRead: false,
        },
      }),
    ),
  );

  notifications.forEach((notification) => {
    deliverPushForNotification(notification).catch(() => undefined);
  });

  return { count: notifications.length };
}

export async function notifyAdmins(input: NotificationPayload) {
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true },
  });

  return notifyUsers(
    admins.map((admin) => admin.id),
    input,
  );
}

export async function notifyAssignedAdminOrTechnician(
  repair: RepairNotificationContext,
  input: NotificationPayload,
) {
  return notifyUsers(unique([repair.assignedToId]), input);
}

export async function notifyRepairCustomer(
  repair: RepairNotificationContext,
  input: Omit<NotificationPayload, "link" | "metadata"> & Partial<Pick<NotificationPayload, "link" | "metadata">>,
) {
  if (!repair.userId) return { count: 0 };

  await notifyUser({
    userId: repair.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    link: input.link ?? userRepairLink(repair.ticketNo),
    metadata:
      input.metadata ??
      ({ repairId: repair.id, ticketNo: repair.ticketNo ?? null } as Prisma.InputJsonObject),
  });

  return { count: 1 };
}

export async function notifyRepairSubmitted(repair: RepairNotificationContext) {
  const ticketNo = repair.ticketNo ?? repair.id;
  const adminPayload: NotificationPayload = {
    type: "REPAIR_SUBMITTED",
    title: "New repair request",
    message: `${repair.userName || "A customer"} submitted repair request ${ticketNo}`,
    link: adminRepairLink(repair.id),
    metadata: { repairId: repair.id, ticketNo },
  };

  await Promise.all([
    notifyAdmins(adminPayload),
    notifyRepairCustomer(repair, {
      type: "REPAIR_SUBMITTED",
      title: "Repair request submitted",
      message: `Your repair request was submitted (Ticket ${ticketNo})`,
      link: userRepairLink(ticketNo),
      metadata: { repairId: repair.id, ticketNo },
    }),
  ]);
}

export async function notifyRepairStatusChanged(
  repair: RepairNotificationContext & { status?: string | null },
  previousStatus?: string | null,
) {
  const ticketNo = repair.ticketNo ?? repair.id;
  return notifyRepairCustomer(repair, {
    type: "REPAIR_STATUS_CHANGED",
    title: "Repair status updated",
    message: `Ticket ${ticketNo} is now ${repair.status || "updated"}`,
    link: userRepairLink(ticketNo),
    metadata: {
      repairId: repair.id,
      ticketNo,
      previousStatus: previousStatus ?? null,
      status: repair.status ?? null,
    },
  });
}

export async function notifyQuoteCreated(repair: RepairNotificationContext) {
  const ticketNo = repair.ticketNo ?? repair.id;
  return notifyRepairCustomer(repair, {
    type: "QUOTE_CREATED",
    title: "Repair quote ready",
    message: `A quote is ready for ticket ${ticketNo}`,
    link: userRepairLink(ticketNo),
    metadata: { repairId: repair.id, ticketNo },
  });
}

export async function notifyQuoteDecisionAdmins(
  repair: RepairNotificationContext,
  decision: "QUOTE_APPROVED" | "QUOTE_DECLINED",
) {
  const ticketNo = repair.ticketNo ?? repair.id;
  return notifyAdmins({
    type: decision,
    title: decision === "QUOTE_APPROVED" ? "Quote approved" : "Quote declined",
    message: `${repair.userName || "Customer"} ${decision === "QUOTE_APPROVED" ? "approved" : "declined"} quote for ${ticketNo}`,
    link: adminRepairLink(repair.id),
    metadata: { repairId: repair.id, ticketNo },
  });
}

export async function notifyPickupOrDeliveryScheduled(
  repair: RepairNotificationContext,
  type: "PICKUP_SCHEDULED" | "DELIVERY_SCHEDULED",
) {
  const ticketNo = repair.ticketNo ?? repair.id;
  return notifyRepairCustomer(repair, {
    type,
    title: type === "PICKUP_SCHEDULED" ? "Pickup scheduled" : "Delivery scheduled",
    message: `${type === "PICKUP_SCHEDULED" ? "Pickup" : "Delivery"} was scheduled for ticket ${ticketNo}`,
    link: userRepairLink(ticketNo),
    metadata: { repairId: repair.id, ticketNo },
  });
}

export async function notifyWarrantyClaimSubmitted(repair: RepairNotificationContext) {
  const ticketNo = repair.ticketNo ?? repair.id;
  return notifyAdmins({
    type: "WARRANTY_CLAIM_SUBMITTED",
    title: "Warranty claim submitted",
    message: `${repair.userName || "Customer"} submitted a warranty claim for ${ticketNo}`,
    link: adminRepairLink(repair.id),
    metadata: { repairId: repair.id, ticketNo },
  });
}

export async function notifyWarrantyClaimUpdated(repair: RepairNotificationContext) {
  const ticketNo = repair.ticketNo ?? repair.id;
  return notifyRepairCustomer(repair, {
    type: "WARRANTY_CLAIM_UPDATED",
    title: "Warranty claim updated",
    message: `Warranty claim for ticket ${ticketNo} was updated`,
    link: userRepairLink(ticketNo),
    metadata: { repairId: repair.id, ticketNo },
  });
}
