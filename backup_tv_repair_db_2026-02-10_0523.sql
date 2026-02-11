-- MySQL dump 10.13  Distrib 8.0.36-28, for Linux (x86_64)
--
-- Host: localhost    Database: tv_repair_db
-- ------------------------------------------------------
-- Server version	8.0.36-28

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
/*!50717 SELECT COUNT(*) INTO @rocksdb_has_p_s_session_variables FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'performance_schema' AND TABLE_NAME = 'session_variables' */;
/*!50717 SET @rocksdb_get_is_supported = IF (@rocksdb_has_p_s_session_variables, 'SELECT COUNT(*) INTO @rocksdb_is_supported FROM performance_schema.session_variables WHERE VARIABLE_NAME=\'rocksdb_bulk_load\'', 'SELECT 0') */;
/*!50717 PREPARE s FROM @rocksdb_get_is_supported */;
/*!50717 EXECUTE s */;
/*!50717 DEALLOCATE PREPARE s */;
/*!50717 SET @rocksdb_enable_bulk_load = IF (@rocksdb_is_supported, 'SET SESSION rocksdb_bulk_load = 1', 'SET @rocksdb_dummy_bulk_load = 0') */;
/*!50717 PREPARE s FROM @rocksdb_enable_bulk_load */;
/*!50717 EXECUTE s */;
/*!50717 DEALLOCATE PREPARE s */;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('462e25de-36bc-4cbc-a5af-330537c66359','4b2e811851c30246c72f73bdf569817d4057b2abf8f49e1acce23a39521b0cdb','2025-11-27 14:22:11.000','2025_add_contact_messages','A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 2025_add_contact_messages\n\nDatabase error code: 1050\n\nDatabase error:\nTable \'contact_messages\' already exists\n\nPlease check the query number 1 from the migration file.\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name=\"2025_add_contact_messages\"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name=\"2025_add_contact_messages\"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260',NULL,'2025-11-27 14:18:49.592',0),('4840e4d4-2977-4642-8168-e98cd4a8e75e','13892876f042986b3165879dbdf5500ef0d9ef75d3d0f82cf59ad8d626bcf713','2025-11-25 11:38:54.942','20250812071844_init',NULL,NULL,'2025-11-25 11:38:54.239',1),('56bcbc01-a92e-4b97-b5d7-ecbff7b5b02c','4b2e811851c30246c72f73bdf569817d4057b2abf8f49e1acce23a39521b0cdb','2025-11-27 14:22:11.000','2025_add_contact_messages','','2025-11-27 14:18:30.000','2025-11-27 14:17:59.359',0),('c226e79a-469c-44f9-9cc6-bf28aa16872c','ab3538276a3716e681d834ae2688302f78a5fb65caefeaa43406ca2f63e6d1da','2025-11-25 11:38:54.970','20250929064321_update_user_schema',NULL,NULL,'2025-11-25 11:38:54.942',1),('ce67c1a9-49b6-46cb-97da-d4fab5610b3a','87c1d431f3b09d1b83240fd9e62b0106d43360c1c6bf51761cabf77346a0af81','2025-11-27 14:22:11.000','2025_add_contact_messages','A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 2025_add_contact_messages\n\nDatabase error code: 1050\n\nDatabase error:\nTable \'users\' already exists\n\nPlease check the query number 1 from the migration file.\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name=\"2025_add_contact_messages\"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name=\"2025_add_contact_messages\"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260','2025-11-27 14:18:30.000','2025-11-27 14:00:40.493',0);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `timestamp` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userEmail` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `actionType` enum('USER_LOGIN','USER_LOGOUT','USER_REGISTER','USER_PROFILE_UPDATE','USER_PREFERENCES_UPDATE','USER_PASSWORD_CHANGE','USER_SOCIAL_LOGIN','REPAIR_REQUEST_CREATE','REPAIR_STATUS_UPDATE','REPAIR_VISIBILITY_TOGGLE','REPAIR_REQUEST_DELETE','HERO_SLIDE_CREATE','HERO_SLIDE_UPDATE','HERO_SLIDE_DELETE','BLOG_POST_CREATE','BLOG_POST_UPDATE','BLOG_POST_DELETE','BLOG_COMMENT_CREATE','BLOG_COMMENT_APPROVE','BLOG_COMMENT_REPLY','BLOG_COMMENT_DELETE','FAQ_ITEM_CREATE','FAQ_ITEM_UPDATE','FAQ_ITEM_DELETE','PAGE_CONTENT_UPDATE','POLICY_CONTENT_UPDATE','CAREERS_PAGE_INFO_UPDATE','JOB_OPENING_CREATE','JOB_OPENING_UPDATE','JOB_OPENING_DELETE','USER_CREATE_BY_ADMIN','USER_UPDATE_BY_ADMIN','USER_DELETE_BY_ADMIN','GEMINI_QUERY','NOTIFICATION_READ','ALL_NOTIFICATIONS_READ','APP_SETTINGS_UPDATE','NEWSLETTER_SUBSCRIBE','EMAIL_CAMPAIGN_SEND') COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `details` json DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES ('cmjk0sxqh0001jo7hab6xcwcy','2025-12-24 12:59:08.105','c4567928-bfd0-4f38-abae-3fcd51574bf4','tvrepairkathmandu@gmail.com','EMAIL_CAMPAIGN_SEND','Sent email campaign: \"hhjg kg kj\" to 1 subscribers.','cmjk0sxpx0000jo7hzim8o9yv',NULL),('cmjk5tujv0002jo4jfzv0f0cl','2025-12-24 15:19:48.715','c4567928-bfd0-4f38-abae-3fcd51574bf4','tvrepairkathmandu@gmail.com','EMAIL_CAMPAIGN_SEND','Sent email campaign: \"shahidsingh1432@gmail.com\" to 1 subscribers.','cmjk5tujq0001jo4j99ir01ov',NULL);
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blog_comments`
--

DROP TABLE IF EXISTS `blog_comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `blog_comments` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `timestamp` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `isApproved` tinyint(1) NOT NULL DEFAULT '0',
  `adminReply` text COLLATE utf8mb4_unicode_ci,
  `replyTimestamp` datetime(3) DEFAULT NULL,
  `postId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `authorName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `authorEmailOrPhone` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `authorProfilePicUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `blog_comments_postId_fkey` (`postId`),
  KEY `blog_comments_userId_fkey` (`userId`),
  CONSTRAINT `blog_comments_postId_fkey` FOREIGN KEY (`postId`) REFERENCES `blog_posts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `blog_comments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blog_comments`
--

LOCK TABLES `blog_comments` WRITE;
/*!40000 ALTER TABLE `blog_comments` DISABLE KEYS */;
/*!40000 ALTER TABLE `blog_comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blog_posts`
--

DROP TABLE IF EXISTS `blog_posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `blog_posts` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `author` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `snippet` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `fullContentBlocks` json DEFAULT NULL,
  `imageUrls` json NOT NULL,
  `videoUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `audioUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Draft','Published') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Draft',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blog_posts`
--

LOCK TABLES `blog_posts` WRITE;
/*!40000 ALTER TABLE `blog_posts` DISABLE KEYS */;
INSERT INTO `blog_posts` VALUES ('cmjif1mzi0007jocrwrtto7fz','hellow','Akash Limbu','teach about hou a tv display could be replaced.','[]','[]','','','','Draft','2025-12-23 10:02:16.350','2025-12-23 10:02:16.350');
/*!40000 ALTER TABLE `blog_posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_messages` (
  `id` varchar(191) COLLATE utf8mb4_general_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_general_ci NOT NULL,
  `phone` varchar(191) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `message` text COLLATE utf8mb4_general_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_campaigns`
--

DROP TABLE IF EXISTS `email_campaigns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_campaigns` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Draft','Sent') COLLATE utf8mb4_unicode_ci NOT NULL,
  `sentAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `recipientCount` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_campaigns`
--

LOCK TABLES `email_campaigns` WRITE;
/*!40000 ALTER TABLE `email_campaigns` DISABLE KEYS */;
INSERT INTO `email_campaigns` VALUES ('cmjk0sxpx0000jo7hzim8o9yv','hhjg kg kj','hi, you are selected','Sent','2025-12-24 12:59:08.082','2025-12-24 12:59:08.084',1),('cmjk5tujq0001jo4j99ir01ov','shahidsingh1432@gmail.com','Vhb hnvvjvbch','Sent','2025-12-24 15:19:48.705','2025-12-24 15:19:48.711',1);
/*!40000 ALTER TABLE `email_campaigns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `faq_items`
--

DROP TABLE IF EXISTS `faq_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `faq_items` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `question` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `answer` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `faq_items`
--

LOCK TABLES `faq_items` WRITE;
/*!40000 ALTER TABLE `faq_items` DISABLE KEYS */;
INSERT INTO `faq_items` VALUES ('cmjk5r97s0000jo4jypwvkun5','Do we provide warrenty on repair?','Yes we do.','All type of repairs ',3),('faq_1','How long does a TV repair take?','Most repairs are completed within 24–48 hours.','General',1),('faq_2','Do you offer home pickup?','Yes, we provide doorstep pickup and delivery.','Services',2),('faq_3','Is there a diagnosis fee?','Diagnosis is free if you proceed with the repair.','Pricing',3);
/*!40000 ALTER TABLE `faq_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hero_slides`
--

DROP TABLE IF EXISTS `hero_slides`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hero_slides` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtitle` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `imageUrl` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `videoUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ctaText` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ctaLink` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `order` int NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `backgroundColor` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `textColor` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hero_slides`
--

LOCK TABLES `hero_slides` WRITE;
/*!40000 ALTER TABLE `hero_slides` DISABLE KEYS */;
INSERT INTO `hero_slides` VALUES ('cmjif00e10006jocrm13sbtp4','screen broken','We replace you TV`s display','https://res.cloudinary.com/dco5fyk9f/image/upload/v1766484059/g9as9kioixyqveobfm3e.png','','contact','/contact',3,1,'#333333','#FFFFFF'),('slide_1','Fast TV Repair Service','Expert technicians ready to assist you','/images/repair1.jpg',NULL,'Request Repair','/repair',1,1,'#00000080','#FFFFFF'),('slide_2','Affordable Pricing','Transparent and honest service','/images/repair2.jpg',NULL,'View Services','/services',2,1,'#00000080','#FFFFFF'),('slide_3','Trusted by 10,000+ Customers','Quality you can rely on','/images/repair3.jpg',NULL,'Why Choose Us','/why-choose-us',3,1,'#00000080','#FFFFFF');
/*!40000 ALTER TABLE `hero_slides` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_openings`
--

DROP TABLE IF EXISTS `job_openings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_openings` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('FullTime','PartTime','Internship','Contract','Apprenticeship') COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `responsibilities` json NOT NULL,
  `qualifications` json NOT NULL,
  `postedDate` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_openings`
--

LOCK TABLES `job_openings` WRITE;
/*!40000 ALTER TABLE `job_openings` DISABLE KEYS */;
INSERT INTO `job_openings` VALUES ('job_1','TV Repair Technician','Kathmandu','FullTime','We need an experienced TV repair technician.','[\"3+ years experience\", \"Knowledge of LED/OLED systems\"]','[\"Diploma in electronics\", \"Good communication skills\"]','2025-11-27 11:07:46.000',1),('job_2','Customer Support Representative','Kathmandu','FullTime','Assist customers with daily queries and troubleshooting.','[\"Handle customer calls\", \"Provide repair updates\"]','[\"Must speak Nepali clearly\", \"Basic computer skills\"]','2025-11-27 11:07:46.000',1);
/*!40000 ALTER TABLE `job_openings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `newsletter_subscriptions`
--

DROP TABLE IF EXISTS `newsletter_subscriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `newsletter_subscriptions` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `newsletter_subscriptions_email_key` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `newsletter_subscriptions`
--

LOCK TABLES `newsletter_subscriptions` WRITE;
/*!40000 ALTER TABLE `newsletter_subscriptions` DISABLE KEYS */;
INSERT INTO `newsletter_subscriptions` VALUES ('cmjif483g0008jocrjeojscfx','shahidsingh1234@gmail.com','2025-12-23 10:04:17.020',1);
/*!40000 ALTER TABLE `newsletter_subscriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `page_content`
--

DROP TABLE IF EXISTS `page_content`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `page_content` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` json NOT NULL,
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `page_content`
--

LOCK TABLES `page_content` WRITE;
/*!40000 ALTER TABLE `page_content` DISABLE KEYS */;
INSERT INTO `page_content` VALUES ('about-us','{\"body\": \"Your content here\", \"title\": \"About Us\"}','2025-11-27 09:38:23.000'),('careers','{\"content\": \"Add careers info\"}','2025-11-27 09:38:23.000'),('contact','{\"body\": \"Your content here\", \"title\": \"Contact Us\"}','2025-11-27 09:38:23.000'),('faq','{\"items\": []}','2025-11-27 09:38:23.000'),('privacy-policy','{\"content\": \"Add policy here\"}','2025-11-27 09:38:23.000'),('services','{\"body\": \"Your content here\", \"title\": \"Our Services\"}','2025-11-27 09:38:23.000'),('terms-of-use','{\"content\": \"Add terms here\"}','2025-11-27 09:38:23.000'),('warranty-info','{\"content\": \"Add warranty info\"}','2025-11-27 09:38:23.000'),('why-choose-us','{\"body\": \"Your content here\", \"title\": \"Why Choose Us\"}','2025-11-27 09:38:23.000');
/*!40000 ALTER TABLE `page_content` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` double NOT NULL,
  `category` enum('TV','Accessory','Part','Other') COLLATE utf8mb4_unicode_ci NOT NULL,
  `condition` enum('New','UsedLikeNew','UsedGood','ForParts') COLLATE utf8mb4_unicode_ci NOT NULL,
  `imageUrls` json NOT NULL,
  `isPublished` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES ('cmk7pywrx0004jo5lul9jan66','Shahid singh','Seeeeeeee',0,'Other','New','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1768014196/uv52ok5bscsoa06ielxe.jpg\"]',1,'2026-01-10 03:02:19.246','2026-01-10 03:03:17.799'),('prod_1','Samsung 43\" LED TV','Fully tested and refurbished',22000,'TV','UsedLikeNew','[\"/images/prod1.jpg\"]',1,'2025-11-27 10:54:37.000','2025-11-27 10:54:37.000'),('prod_2','TV Wall Mount','Premium heavy-duty wall mount',1200,'Accessory','New','[\"/images/prod2.jpg\"]',1,'2025-11-27 10:54:37.000','2025-11-27 10:54:37.000');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `repair_requests`
--

DROP TABLE IF EXISTS `repair_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `repair_requests` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `userName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tvType` enum('LED','LCD','OLED','QLED','PLASMA','CRT','OTHER') COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `model` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `issueDescription` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `issueImageUrls` json NOT NULL,
  `preferredPickupTime` datetime(3) NOT NULL,
  `status` enum('REQUESTED','PICKED_UP','DIAGNOSING','DIAGNOSED','QUOTE_APPROVED','QUOTE_REJECTED','REPAIRING','REPAIRED','DELIVERED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'REQUESTED',
  `submissionDate` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `lastUpdateDate` datetime(3) NOT NULL,
  `pickupAddress` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pickupCoordinates` json DEFAULT NULL,
  `contactNumber` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `adminNotes` text COLLATE utf8mb4_unicode_ci,
  `estimatedCost` double DEFAULT NULL,
  `actualCost` double DEFAULT NULL,
  `deliveryOption` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deliveryCharge` double DEFAULT NULL,
  `isPublic` tinyint(1) NOT NULL DEFAULT '0',
  `customerFeedback` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `repair_requests_userId_fkey` (`userId`),
  CONSTRAINT `repair_requests_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `repair_requests`
--

LOCK TABLES `repair_requests` WRITE;
/*!40000 ALTER TABLE `repair_requests` DISABLE KEYS */;
INSERT INTO `repair_requests` VALUES ('cmjlefg9e0001joqmi73qy0hm','305937ba-ca29-41dc-95f4-02683ff30353','Kanxa','LED','samsung','kjhkl lkjh k','jhgwjkh guykw guflg uiwyf guyjwfe','[]','2025-12-26 06:22:00.000','REQUESTED','2025-12-25 12:08:19.730','2025-12-25 12:08:19.730','koteshwor',NULL,'9865272258','kjh flsku',4000,5000,'pickup',NULL,0,''),('cmjlg7dfn0001jo051pf8bblp','c4567928-bfd0-4f38-abae-3fcd51574bf4','Limbu','LED','samsung','ld43sa','display broken','[]','2025-12-27 07:12:00.000','REQUESTED','2025-12-25 12:58:02.051','2025-12-25 12:58:02.051','Lat: 27.70746, Lon: 85.31131 (Please add street/landmark if possible)','{\"latitude\": 27.7074591, \"longitude\": 85.3113055}','9813350052',NULL,NULL,NULL,'delivery-requested',NULL,0,''),('cmjlga5h90003jo05kj061sv1','c4567928-bfd0-4f38-abae-3fcd51574bf4','Limbu','LED','LG','ls40Da','panel change','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1766667610/xxji08ipcxhxk9raerml.png\"]','2025-12-26 07:13:00.000','REQUESTED','2025-12-25 13:00:11.709','2025-12-25 13:00:11.709','Lat: 27.70746, Lon: 85.31131 (Please add street/landmark if possible)','{\"latitude\": 27.7074591, \"longitude\": 85.3113055}','9813350052',NULL,NULL,NULL,'delivery-requested',NULL,0,''),('cmjlgddpm0005jo058lx8ehhx',NULL,'mark singh','LED','Sony','la43ds','lining vertical','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1766667761/bunis5xuek0bufsbbgi5.png\"]','2025-12-27 07:15:00.000','REQUESTED','2025-12-25 13:02:42.346','2025-12-25 13:02:42.346','Lat: 27.70746, Lon: 85.31131 (Please add street/landmark if possible)','{\"latitude\": 27.7074591, \"longitude\": 85.3113055}','9865272258',NULL,NULL,NULL,'delivery-requested',NULL,0,''),('cmjlkdx550001jo9dx8v5khhr','f1a65e6a-8617-43b0-9c3f-0f3b8d3696cb','Punam Kumari Chaudhary','LED','wega','ls42da','Blank screen','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1766674356/zgmarmrhu92srxmgenpv.jpg\"]','2025-12-26 09:03:00.000','REQUESTED','2025-12-25 14:55:05.982','2025-12-25 14:55:05.982','Lat: 27.68038, Lon: 85.34511 (Please add street/landmark if possible)','{\"latitude\": 27.6803784, \"longitude\": 85.3451065}','9805313608',NULL,NULL,NULL,'delivery-requested',NULL,0,''),('cmjmpduw00003jo9dov92x9yi','c4567928-bfd0-4f38-abae-3fcd51574bf4','Limbu','LED','Sony','Ls 50ad','No sound','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1766743366/wc2wzjogr9b0oepoy5ei.jpg\"]','2025-12-27 04:14:00.000','REQUESTED','2025-12-26 10:02:47.326','2025-12-26 10:02:47.326','Akros Vet Distributors Pvt Ltd, JA77, Gyanodaya Galli, Mahadevasthan, Koteshwar, Kathmandu-32, Kathmandu Metropolitan City, Kathmandu, Bagamati Province, 44810, Nepal','{\"latitude\": 27.6794836, \"longitude\": 85.3447848}','9813350052',NULL,NULL,NULL,'delivery-requested',NULL,0,''),('cmjmwjjge000djo9d6z2apzaz','c4567928-bfd0-4f38-abae-3fcd51574bf4','Limbu','LED','samsung','ls40Da','no sound\n','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1766755388/kjykfyyq0xw6w8hmcgcu.png\"]','2025-12-27 07:35:00.000','REQUESTED','2025-12-26 13:23:09.757','2025-12-26 13:23:09.757','बर्मु चुक, Nhaikantalla, Kathmandu Metropolitan City, Kathmandu, Bagamati Province, 44600, Nepal','{\"latitude\": 27.7074606, \"longitude\": 85.31131}','9813350052',NULL,NULL,NULL,'pickup',NULL,0,'');
/*!40000 ALTER TABLE `repair_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetType` enum('product','repair','general') COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `authorName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `authorEmail` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rating` int NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `subject` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `timestamp` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `isApproved` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `reviews_userId_fkey` (`userId`),
  CONSTRAINT `reviews_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES ('cmihngiws0001jogixv6be68y','contact-form-submission','general',NULL,'Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'hwhqqhhq','Contact Form: gahqh','2025-11-27 16:30:19.322',1),('cmihnk83m0007jogib16vnbsf','contact-form-submission','general',NULL,'Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,' sbabvavq','Contact Form: hshhqhq','2025-11-27 16:33:11.938',1),('cmihnzurg0009jogiq55g5lx0','job-application','general',NULL,'Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'\n                Applicant Name: Punam Kumari Chaudhary\n                Email: chaudharypunam019@gmail.com\n                Phone: \n                CV Link: https://res.cloudinary.com/dco5fyk9f/raw/upload/v1764261920/swre556knaslocjenvbz.docx\n                --- Cover Letter ---\n                vghb\n            ','Application for TV Repair Technician','2025-11-27 16:45:21.148',1),('cmiho2iam000bjoginve553v2','job-application','general',NULL,'Punam Kumari Chaudhary','chaudharypunam1432@gmail.com',5,NULL,'\n                Applicant Name: Punam Kumari Chaudhary\n                Email: chaudharypunam1432@gmail.com\n                Phone: 9865272258\n                CV Link: https://res.cloudinary.com/dco5fyk9f/raw/upload/v1764262044/fbdtl4w114f6egijyxau.docx\n                --- Cover Letter ---\n                fff\n            ','Application for TV Repair Technician','2025-11-27 16:47:24.958',1),('cmiho4gbv000djogixrcjfpdg','product-quality','general',NULL,'chaudharypunam019@gmail.com','chaudharypunam019@gmail.com',5,NULL,'wow','Product Quality','2025-11-27 16:48:55.723',1),('cmiini5v70001joad2vykomjv','contact-form-submission','general',NULL,'Tv repair Kathmandu','tvrepairkathmandu@gmail.com',5,NULL,'hgfjhgkjhgjkhgjh','Contact Form: ghfhgn','2025-11-28 09:19:21.907',1),('cmiinkme80003joad8pvabz1b','contact-form-submission','general',NULL,'Aakash','shahidsingh1432@gmail.com',5,NULL,'hjgjhgkug yjgk uhk','Contact Form: ghfhgn','2025-11-28 09:21:16.640',1),('cmiinl5nd0005joad5aradjxq','contact-form-submission','general',NULL,'Aakash','shahidsingh1432@gmail.com',5,NULL,'hfcjh gukyjg ykjhg bkj','Contact Form: hvhm','2025-11-28 09:21:41.593',1),('cmiinlfyb0007joaduhtrwcd7','contact-form-submission','general',NULL,'Tv repair Kathmandu','shahidsingh1432@gmail.com',5,NULL,'jhgfjh','Contact Form: hvhm','2025-11-28 09:21:54.947',1),('cmiinsedu0009joad1moqknmx','contact-form-submission','general',NULL,'shahid singh','shahidsingh1432@gmail.com',5,NULL,'BzbsbsnzBs','Contact Form: Haban','2025-11-28 09:27:19.506',1),('cmiiuipfp0001joi258qgl63m','contact-form-submission','general',NULL,'mark singh','shahidsingh1432@gmail.com',5,NULL,'uyguygiuj','Contact Form: jjhgjhgjbh','2025-11-28 12:35:44.580',1),('cmiiuj4n80003joi271y4xtmj','contact-form-submission','general',NULL,'mark singh','shahidsingh1432@gmail.com',5,NULL,'ykgiku gukyg ukyg uyk','Contact Form: jhgfjgkj g kib','2025-11-28 12:36:04.292',1),('cmiiumqqm0005joi2f8t7hsrm','repair-quality','general',NULL,'Maron singh','markushsingh1432@gmail.com',5,NULL,'Wow','Repair Quality','2025-11-28 12:38:52.894',1),('cmiiun7dt0007joi2k25yma99','contact-form-submission','general',NULL,'Maron singh','markushsingh1432@gmail.com',5,NULL,'Bsbsbs d d','Contact Form: Gshsvs','2025-11-28 12:39:14.464',1),('cmij4e0ck0001jo2ataii7f4l','prod_3','product',NULL,'Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'',NULL,'2025-11-28 17:12:01.603',1),('cmij4elsy0003jo2ake4h8hoh','contact-form-submission','general',NULL,'Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'bwhwbwbebr','Contact Form: uwuwz','2025-11-28 17:12:29.410',1),('cmikhh3340007jo2a55fv0g56','contact-form-submission','general',NULL,'Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'bshwzsze dzdzwhq','Contact Form: zwzqhqvwvshe shwhw','2025-11-29 16:06:06.303',1),('cmilo2bvw0001jocfelqnhe56','contact-form-submission','general',NULL,'RK SINGH','majghh@gmail.com',5,NULL,'j gfkjg kjg vkjg vkj','Contact Form: gfkj hgkuyj hgkvj','2025-11-30 11:58:21.356',1),('cmilo2i4s0003jocfwwani03e','contact-form-submission','general',NULL,'RK SINGH','majghh@gmail.com',5,NULL,'jhgkj gkjg iuk gik','Contact Form: ghj','2025-11-30 11:58:29.452',1),('cmilo2n9h0005jocfvs5e4x2y','contact-form-submission','general',NULL,'RK SINGH','majghh@gmail.com',5,NULL,'ghgfjhvn','Contact Form: hgfjvh','2025-11-30 11:58:36.101',1),('cmir9g2m90001jo1r9anth66r','contact-form-submission','general',NULL,'shahid ','shahidsingh1432@gmail.com',5,NULL,'hkgkhfksd','Contact Form: jjhgjhgjbh','2025-12-04 09:55:45.343',1),('cmir9gk8w0003jo1r8op293ck','contact-form-submission','general',NULL,'mark singh','shahidsingh1432@gmail.com',5,NULL,'hbfdsjhiul khgoiukfsh oisulk ghiosulfy hioulk','Contact Form: fgadkkbk','2025-12-04 09:56:08.192',1),('cmjisvh1q0001jowwat97hhut','contact-form-submission','general','f1a65e6a-8617-43b0-9c3f-0f3b8d3696cb','Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'hi','Contact Form: rucg.org','2025-12-23 16:29:23.341',1),('cmjjcorzv0003joww02x19hk7','contact-form-submission','general','f1a65e6a-8617-43b0-9c3f-0f3b8d3696cb','Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'hhgg','Contact Form: gghh','2025-12-24 01:44:03.257',1),('cmjnu50410007joadf0y8zjyp','contact-form-submission','general','ca243542-beb7-4468-aae4-b94549d0a1ba','shahid singh','shahidsingh1432@gmail.com',5,NULL,'Repair this week ','Contact Form: Tv hang','2025-12-27 05:03:38.448',1),('rev_1','general_1','general',NULL,'Ramesh Shrestha',NULL,5,NULL,'Amazing service!','Service Review','2025-11-27 10:54:44.000',0),('rev_2','rep_1','repair',NULL,'Sunita Lama',NULL,4,NULL,'Pickup was fast!','Samsung LED Repair','2025-11-27 10:54:44.000',0),('rev_3','prod_1','product',NULL,'Dipesh Karki',NULL,5,NULL,'Bought a refurbished TV!','Samsung 43\" LED TV','2025-11-27 10:54:44.000',0);
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('USER','MODERATOR','ADMIN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'USER',
  `name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contactNumber` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profilePictureUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `socialProvider` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isVerified` tinyint(1) NOT NULL DEFAULT '0',
  `pointsBalance` int NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `preferences` json DEFAULT NULL,
  `updatedAt` datetime(3) DEFAULT NULL,
  `password_reset_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_reset_expires` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_username_key` (`username`),
  UNIQUE KEY `users_email_key` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('305937ba-ca29-41dc-95f4-02683ff30353','Tharu','tharukanxa610@gmail.com','$2a$10$35LKUCQfLUAUF3mrNzShNOYII/TmZ7YFQzmoZLdcSYpDcwBAJgPry','USER','Kanxa','',NULL,NULL,0,0,'2025-12-23 07:54:17.483',NULL,'2025-12-23 07:54:17.483',NULL,NULL),('626b818e-5be1-4b65-af3d-0498915021e3','gore','aakash308826@gmail.com','$2a$10$ULv2y.M6aAnTwmTsSQ69KujRqzt/GJ8aAlR2g4yMeOVMLrFbyULH2','USER','gore singh','9823708451',NULL,NULL,0,0,'2025-11-30 09:20:18.989',NULL,'2025-11-30 09:20:18.989',NULL,NULL),('b58971a5-b757-49ca-ac99-3f5e4613342a','BEM','bishramekatamandali@gmail.com','$2a$10$xAwtDesvMBd5TDbwD9yRheK78nvpeYyJOwhBLk68O2rR1wgwH96mq','USER','Bisshram Ekata Mandali','9865272258',NULL,NULL,0,0,'2026-02-09 15:22:34.673',NULL,'2026-02-09 15:22:34.673',NULL,NULL),('c4567928-bfd0-4f38-abae-3fcd51574bf4','Akash','tvrepairkathmandu@gmail.com','$2a$10$cSrwZfjc1U9rO/174JPx9evTgqdhILsi.GyGCT2q9rcU1EyWS0r3W','ADMIN','Limbu','9813350052',NULL,NULL,0,0,'2025-12-23 08:53:30.161',NULL,'2025-12-23 08:53:30.161',NULL,NULL),('ca243542-beb7-4468-aae4-b94549d0a1ba','Shahidsingh','shahidsingh1432@gmail.com','$2a$10$0PLqMadCYqkYRpHEg7f8Ze39heOLbK1xxZubl.3Vd1hQV6yOP2IvO','USER','shahid singh','9865272258','https://res.cloudinary.com/dco5fyk9f/image/upload/v1766743912/bs6wnizwxabhaszsjycg.jpg',NULL,0,0,'2025-12-26 10:11:53.492',NULL,'2025-12-26 10:11:53.492',NULL,NULL),('f1a65e6a-8617-43b0-9c3f-0f3b8d3696cb','punamchaudhary','chaudharypunam019@gmail.com','$2a$10$1U.A4LFIoUVBlKB0PewwTOVSqozGH05dgI1aCnVt7vuDteVez3Y6i','USER','Punam Kumari Chaudhary','9805313608','https://res.cloudinary.com/dco5fyk9f/image/upload/v1766507260/kmigj6jatm8bzzhdtplk.jpg',NULL,0,0,'2025-12-23 16:27:41.287',NULL,'2025-12-23 16:27:41.287',NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!50112 SET @disable_bulk_load = IF (@is_rocksdb_supported, 'SET SESSION rocksdb_bulk_load = @old_rocksdb_bulk_load', 'SET @dummy_rocksdb_bulk_load = 0') */;
/*!50112 PREPARE s FROM @disable_bulk_load */;
/*!50112 EXECUTE s */;
/*!50112 DEALLOCATE PREPARE s */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-10  5:23:24
