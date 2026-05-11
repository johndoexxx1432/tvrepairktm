-- Attach push subscriptions to authenticated users. Legacy rows had no user owner,
-- so remove them before adding the required userId foreign key.
DELETE FROM `PushSubscription`;

ALTER TABLE `PushSubscription`
  ADD COLUMN `userId` VARCHAR(191) NOT NULL,
  ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD UNIQUE INDEX `PushSubscription_endpoint_key` (`endpoint`),
  ADD INDEX `PushSubscription_userId_idx` (`userId`);

ALTER TABLE `PushSubscription`
  ADD CONSTRAINT `PushSubscription_userId_fkey`
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
