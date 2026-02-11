-- AlterTable
ALTER TABLE `page_content` MODIFY `content` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `repair_requests` ADD COLUMN `assignedToId` VARCHAR(191) NULL,
    ADD COLUMN `customerEmail` VARCHAR(191) NULL,
    ADD COLUMN `customerNotes` TEXT NULL,
    ADD COLUMN `internalNotes` TEXT NULL,
    ADD COLUMN `notificationPreference` VARCHAR(191) NOT NULL DEFAULT 'email',
    ADD COLUMN `notifyOnUpdates` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `priority` ENUM('LOW', 'NORMAL', 'HIGH', 'URGENT') NOT NULL DEFAULT 'NORMAL',
    ADD COLUMN `ticketNo` VARCHAR(191) NULL,
    ADD COLUMN `warrantyDays` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `warrantyUntil` DATETIME(3) NULL;
    
-- TEMP: make status varchar so we can convert safely
ALTER TABLE `repair_requests` MODIFY `status` VARCHAR(191) NOT NULL;

-- Convert existing values to new enum values
UPDATE `repair_requests`
SET `status` = 'SUBMITTED'
WHERE `status` = 'REQUESTED';

-- Now enforce the enum safely
ALTER TABLE `repair_requests`
  MODIFY `status` ENUM('SUBMITTED','RECEIVED','DIAGNOSING','WAITING_PARTS','REPAIRING','READY','DELIVERED','CANCELLED')
  NOT NULL DEFAULT 'SUBMITTED';

-- AlterTable
ALTER TABLE `users` MODIFY `password_reset_token` VARCHAR(191) NULL,
    MODIFY `password_reset_expires` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `PushSubscription` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `endpoint` VARCHAR(191) NOT NULL,
    `p256dh` VARCHAR(191) NOT NULL,
    `auth` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notification` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `type` ENUM('REPAIR_SUBMITTED', 'REPAIR_STATUS_CHANGED', 'QUOTE_CREATED', 'QUOTE_APPROVED', 'QUOTE_DECLINED', 'PICKUP_SCHEDULED', 'DELIVERY_SCHEDULED', 'WARRANTY_CLAIM_SUBMITTED', 'WARRANTY_CLAIM_UPDATED') NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `message` VARCHAR(191) NOT NULL,
    `link` VARCHAR(191) NULL,
    `metadata` JSON NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Notification_userId_isRead_createdAt_idx`(`userId`, `isRead`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RepairStatusHistory` (
    `id` VARCHAR(191) NOT NULL,
    `repairId` VARCHAR(191) NOT NULL,
    `fromStatus` ENUM('SUBMITTED', 'RECEIVED', 'DIAGNOSING', 'WAITING_PARTS', 'REPAIRING', 'READY', 'DELIVERED', 'CANCELLED') NULL,
    `toStatus` ENUM('SUBMITTED', 'RECEIVED', 'DIAGNOSING', 'WAITING_PARTS', 'REPAIRING', 'READY', 'DELIVERED', 'CANCELLED') NOT NULL,
    `changedById` VARCHAR(191) NULL,
    `note` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `RepairStatusHistory_repairId_createdAt_idx`(`repairId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RepairQuote` (
    `id` VARCHAR(191) NOT NULL,
    `repairId` VARCHAR(191) NOT NULL,
    `minCost` INTEGER NULL,
    `maxCost` INTEGER NULL,
    `diagnosisSummary` VARCHAR(191) NOT NULL,
    `partsSummary` VARCHAR(191) NULL,
    `laborCost` INTEGER NULL,
    `expiresAt` DATETIME(3) NULL,
    `status` ENUM('NOT_SET', 'PENDING', 'APPROVED', 'DECLINED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
    `createdById` VARCHAR(191) NULL,
    `approvedAt` DATETIME(3) NULL,
    `declinedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `RepairQuote_repairId_key`(`repairId`),
    INDEX `RepairQuote_status_expiresAt_idx`(`status`, `expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ServiceZone` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `baseFee` INTEGER NOT NULL DEFAULT 0,
    `perKmFee` INTEGER NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ServiceZone_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PickupDelivery` (
    `id` VARCHAR(191) NOT NULL,
    `repairId` VARCHAR(191) NOT NULL,
    `type` ENUM('PICKUP', 'DELIVERY') NOT NULL,
    `status` ENUM('REQUESTED', 'SCHEDULED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'CANCELLED') NOT NULL DEFAULT 'REQUESTED',
    `scheduledAt` DATETIME(3) NULL,
    `address` VARCHAR(191) NOT NULL,
    `googleMapLink` VARCHAR(191) NULL,
    `zoneId` VARCHAR(191) NULL,
    `fee` INTEGER NOT NULL DEFAULT 0,
    `assignedDriverId` VARCHAR(191) NULL,
    `notes` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PickupDelivery_type_status_scheduledAt_idx`(`type`, `status`, `scheduledAt`),
    INDEX `PickupDelivery_repairId_idx`(`repairId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `WarrantyClaim` (
    `id` VARCHAR(191) NOT NULL,
    `repairId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `issueDescription` VARCHAR(191) NOT NULL,
    `status` ENUM('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'RESOLVED') NOT NULL DEFAULT 'SUBMITTED',
    `adminNotes` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `WarrantyClaim_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `WarrantyClaim_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `repair_requests_ticketNo_key` ON `repair_requests`(`ticketNo`);

-- CreateIndex
CREATE INDEX `repair_requests_status_submissionDate_idx` ON `repair_requests`(`status`, `submissionDate`);

-- CreateIndex
CREATE INDEX `repair_requests_assignedToId_idx` ON `repair_requests`(`assignedToId`);

-- AddForeignKey
ALTER TABLE `repair_requests` ADD CONSTRAINT `repair_requests_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `Notification_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairStatusHistory` ADD CONSTRAINT `RepairStatusHistory_repairId_fkey` FOREIGN KEY (`repairId`) REFERENCES `repair_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairStatusHistory` ADD CONSTRAINT `RepairStatusHistory_changedById_fkey` FOREIGN KEY (`changedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairQuote` ADD CONSTRAINT `RepairQuote_repairId_fkey` FOREIGN KEY (`repairId`) REFERENCES `repair_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairQuote` ADD CONSTRAINT `RepairQuote_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PickupDelivery` ADD CONSTRAINT `PickupDelivery_repairId_fkey` FOREIGN KEY (`repairId`) REFERENCES `repair_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PickupDelivery` ADD CONSTRAINT `PickupDelivery_zoneId_fkey` FOREIGN KEY (`zoneId`) REFERENCES `ServiceZone`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PickupDelivery` ADD CONSTRAINT `PickupDelivery_assignedDriverId_fkey` FOREIGN KEY (`assignedDriverId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WarrantyClaim` ADD CONSTRAINT `WarrantyClaim_repairId_fkey` FOREIGN KEY (`repairId`) REFERENCES `repair_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WarrantyClaim` ADD CONSTRAINT `WarrantyClaim_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

