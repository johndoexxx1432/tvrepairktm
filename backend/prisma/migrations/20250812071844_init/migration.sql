-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NULL,
    `role` ENUM('USER', 'MODERATOR', 'ADMIN') NOT NULL DEFAULT 'USER',
    `name` VARCHAR(191) NULL,
    `contactNumber` VARCHAR(191) NULL,
    `profilePictureUrl` VARCHAR(191) NULL,
    `socialProvider` VARCHAR(191) NULL,
    `isVerified` BOOLEAN NOT NULL DEFAULT false,
    `pointsBalance` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `preferences` JSON NULL,

    UNIQUE INDEX `users_username_key`(`username`),
    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `repair_requests` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `userName` VARCHAR(191) NOT NULL,
    `tvType` ENUM('LED', 'LCD', 'OLED', 'QLED', 'PLASMA', 'CRT', 'OTHER') NOT NULL,
    `brand` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NULL,
    `issueDescription` VARCHAR(191) NOT NULL,
    `issueImageUrls` JSON NOT NULL,
    `preferredPickupTime` DATETIME(3) NOT NULL,
    `status` ENUM('REQUESTED', 'PICKED_UP', 'DIAGNOSING', 'DIAGNOSED', 'QUOTE_APPROVED', 'QUOTE_REJECTED', 'REPAIRING', 'REPAIRED', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'REQUESTED',
    `submissionDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lastUpdateDate` DATETIME(3) NOT NULL,
    `pickupAddress` VARCHAR(191) NOT NULL,
    `pickupCoordinates` JSON NULL,
    `contactNumber` VARCHAR(191) NOT NULL,
    `adminNotes` TEXT NULL,
    `estimatedCost` DOUBLE NULL,
    `actualCost` DOUBLE NULL,
    `deliveryOption` VARCHAR(191) NOT NULL,
    `deliveryCharge` DOUBLE NULL,
    `isPublic` BOOLEAN NOT NULL DEFAULT false,
    `customerFeedback` TEXT NULL,

    INDEX `repair_requests_userId_fkey`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `page_content` (
    `id` VARCHAR(191) NOT NULL,
    `content` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hero_slides` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `subtitle` VARCHAR(191) NOT NULL,
    `imageUrl` VARCHAR(191) NOT NULL,
    `videoUrl` VARCHAR(191) NULL,
    `ctaText` VARCHAR(191) NOT NULL,
    `ctaLink` VARCHAR(191) NOT NULL,
    `order` INTEGER NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `backgroundColor` VARCHAR(191) NULL,
    `textColor` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `blog_posts` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `author` VARCHAR(191) NOT NULL,
    `snippet` TEXT NOT NULL,
    `fullContentBlocks` JSON NULL,
    `imageUrls` JSON NOT NULL,
    `videoUrl` VARCHAR(191) NULL,
    `audioUrl` VARCHAR(191) NULL,
    `category` VARCHAR(191) NULL,
    `status` ENUM('Draft', 'Published') NOT NULL DEFAULT 'Draft',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `blog_comments` (
    `id` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `timestamp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `isApproved` BOOLEAN NOT NULL DEFAULT false,
    `adminReply` TEXT NULL,
    `replyTimestamp` DATETIME(3) NULL,
    `postId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `authorName` VARCHAR(191) NOT NULL,
    `authorEmailOrPhone` VARCHAR(191) NULL,
    `authorProfilePicUrl` VARCHAR(191) NULL,

    INDEX `blog_comments_postId_fkey`(`postId`),
    INDEX `blog_comments_userId_fkey`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `faq_items` (
    `id` VARCHAR(191) NOT NULL,
    `question` VARCHAR(191) NOT NULL,
    `answer` TEXT NOT NULL,
    `category` VARCHAR(191) NULL,
    `order` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `products` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `price` DOUBLE NOT NULL,
    `category` ENUM('TV', 'Accessory', 'Part', 'Other') NOT NULL,
    `condition` ENUM('New', 'UsedLikeNew', 'UsedGood', 'ForParts') NOT NULL,
    `imageUrls` JSON NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reviews` (
    `id` VARCHAR(191) NOT NULL,
    `targetId` VARCHAR(191) NOT NULL,
    `targetType` ENUM('product', 'repair', 'general') NOT NULL,
    `userId` VARCHAR(191) NULL,
    `authorName` VARCHAR(191) NOT NULL,
    `authorEmail` VARCHAR(191) NULL,
    `rating` INTEGER NOT NULL,
    `title` VARCHAR(191) NULL,
    `comment` TEXT NULL,
    `subject` VARCHAR(191) NULL,
    `timestamp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `isApproved` BOOLEAN NOT NULL DEFAULT false,

    INDEX `reviews_userId_fkey`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `job_openings` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `location` VARCHAR(191) NOT NULL,
    `type` ENUM('FullTime', 'PartTime', 'Internship', 'Contract', 'Apprenticeship') NOT NULL,
    `summary` TEXT NOT NULL,
    `responsibilities` JSON NOT NULL,
    `qualifications` JSON NOT NULL,
    `postedDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `activity_logs` (
    `id` VARCHAR(191) NOT NULL,
    `timestamp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `userId` VARCHAR(191) NOT NULL,
    `userEmail` VARCHAR(191) NULL,
    `actionType` ENUM('USER_LOGIN', 'USER_LOGOUT', 'USER_REGISTER', 'USER_PROFILE_UPDATE', 'USER_PREFERENCES_UPDATE', 'USER_PASSWORD_CHANGE', 'USER_SOCIAL_LOGIN', 'REPAIR_REQUEST_CREATE', 'REPAIR_STATUS_UPDATE', 'REPAIR_VISIBILITY_TOGGLE', 'REPAIR_REQUEST_DELETE', 'HERO_SLIDE_CREATE', 'HERO_SLIDE_UPDATE', 'HERO_SLIDE_DELETE', 'BLOG_POST_CREATE', 'BLOG_POST_UPDATE', 'BLOG_POST_DELETE', 'BLOG_COMMENT_CREATE', 'BLOG_COMMENT_APPROVE', 'BLOG_COMMENT_REPLY', 'BLOG_COMMENT_DELETE', 'FAQ_ITEM_CREATE', 'FAQ_ITEM_UPDATE', 'FAQ_ITEM_DELETE', 'PAGE_CONTENT_UPDATE', 'POLICY_CONTENT_UPDATE', 'CAREERS_PAGE_INFO_UPDATE', 'JOB_OPENING_CREATE', 'JOB_OPENING_UPDATE', 'JOB_OPENING_DELETE', 'USER_CREATE_BY_ADMIN', 'USER_UPDATE_BY_ADMIN', 'USER_DELETE_BY_ADMIN', 'GEMINI_QUERY', 'NOTIFICATION_READ', 'ALL_NOTIFICATIONS_READ', 'APP_SETTINGS_UPDATE', 'NEWSLETTER_SUBSCRIBE', 'EMAIL_CAMPAIGN_SEND') NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `targetId` VARCHAR(191) NULL,
    `details` JSON NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `newsletter_subscriptions` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `newsletter_subscriptions_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `email_campaigns` (
    `id` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(191) NOT NULL,
    `body` TEXT NOT NULL,
    `status` ENUM('Draft', 'Sent') NOT NULL,
    `sentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `recipientCount` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `repair_requests` ADD CONSTRAINT `repair_requests_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `blog_comments` ADD CONSTRAINT `blog_comments_postId_fkey` FOREIGN KEY (`postId`) REFERENCES `blog_posts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `blog_comments` ADD CONSTRAINT `blog_comments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
