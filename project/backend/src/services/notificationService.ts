import { PrismaClient, NotificationType } from "@prisma/client";

const prisma = new PrismaClient();

export type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  metadata?: any;
};

export async function notifyUser(input: CreateNotificationInput) {
  return prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      link: input.link ?? null,
      metadata: input.metadata ?? null,
    },
  });
}

export async function notifyUsers(userIds: string[], input: Omit<CreateNotificationInput, "userId">) {
  if (!userIds.length) return { count: 0 };

  // createMany is fast; note it won't return created rows
  return prisma.notification.createMany({
    data: userIds.map((userId) => ({
      userId,
      type: input.type,
      title: input.title,
      message: input.message,
      link: input.link ?? null,
      metadata: input.metadata ?? null,
      isRead: false,
    })),
  });
}

export async function notifyAdmins(input: Omit<CreateNotificationInput, "userId">) {
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" as any },
    select: { id: true },
  });

  return notifyUsers(
    admins.map((a) => a.id),
    input
  );
}
