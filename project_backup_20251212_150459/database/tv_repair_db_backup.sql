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
INSERT INTO `_prisma_migrations` VALUES ('a7b4377d-52c7-4544-961a-fefbb17ec816','13892876f042986b3165879dbdf5500ef0d9ef75d3d0f82cf59ad8d626bcf713','2025-09-03 12:34:39.965','20250812071844_init',NULL,NULL,'2025-09-03 12:34:39.395',1),('af6ae457-ad33-428d-9fec-e76e0da7897f','ab3538276a3716e681d834ae2688302f78a5fb65caefeaa43406ca2f63e6d1da','2025-09-29 06:43:21.869','20250929064321_update_user_schema',NULL,NULL,'2025-09-29 06:43:21.789',1);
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
INSERT INTO `activity_logs` VALUES ('cmf7nct0c003bjoy5wgla9of6','2025-09-06 02:30:37.020','cmf6moyzr0000joblqj6ic8oy','tvrepairkathmandu@gmail.com','EMAIL_CAMPAIGN_SEND','Sent email campaign: \"Hi everyone \" to 0 subscribers.','cmf7nct09003ajoy5475zrboj',NULL),('cmf7nejid003fjoy5kasgoih7','2025-09-06 02:31:58.022','cmf6moyzr0000joblqj6ic8oy','tvrepairkathmandu@gmail.com','EMAIL_CAMPAIGN_SEND','Sent email campaign: \"Cxfcgcgvhvhghb\" to 2 subscribers.','cmf7nejib003ejoy58e2k7ngz',NULL),('cmgqnblr80001jolwad6elhlo','2025-10-14 14:17:00.645','cmf6moyzr0000joblqj6ic8oy','tvrepairkathmandu@gmail.com','EMAIL_CAMPAIGN_SEND','Sent email campaign: \"Test Campaign\" to 2 subscribers.','cmgqnblqn0000jolwkmx9syf2',NULL),('cmgqnk6ax0003jolwk0xetw07','2025-10-14 14:23:40.522','cmf6moyzr0000joblqj6ic8oy','tvrepairkathmandu@gmail.com','EMAIL_CAMPAIGN_SEND','Sent email campaign: \"Test Campaign\" to 2 subscribers.','cmgqnk6as0002jolwk23t5c2i',NULL),('cmgqntqh20001jo2njmnc7urx','2025-10-14 14:31:06.566','cmf6moyzr0000joblqj6ic8oy','tvrepairkathmandu@gmail.com','EMAIL_CAMPAIGN_SEND','Sent email campaign: \"Test Campaign\" to 2 subscribers.','cmgqntqgw0000jo2n61n1v0wp',NULL);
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
INSERT INTO `blog_comments` VALUES ('cmf737s520006joy52bld1n45','good','2025-09-05 17:06:50.294',1,NULL,NULL,'cmf72zn760004joy5nphsoyl4','cmf6moyzr0000joblqj6ic8oy','Admin','tvrepairkathmandu@gmail.com',NULL),('cmf7mor6r0037joy57v6kv3dh','nice','2025-09-06 02:11:54.915',1,NULL,NULL,'cmf72zn760004joy5nphsoyl4','cmf73tcet0007joy57rg48psd','Punam Kumari Chaudhary','chaudharypunam019@gmail.com',''),('cmfmbd2ao004gjoy5a5h542xa','Ho ho Sahi ho.','2025-09-16 08:51:26.304',1,NULL,NULL,'cmfe5098u004djoy51b9n5miw','cmfmbbwfy004ejoy5ys4rmy23','Ghanshyam Dahal','ghanudahal63@gmail.com','https://res.cloudinary.com/dco5fyk9f/image/upload/v1758012630/xsma8xyjgk59rqjdisjk.jpg');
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
INSERT INTO `blog_posts` VALUES ('cmf72zn760004joy5nphsoyl4','tv care tips','shahid singh','hxhfjf mcucj kci k j usually kvifj kk ','[{\"type\": \"image\", \"altText\": \"1000008927\", \"caption\": \"wow\", \"imageUrlsIndex\": 0}]','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757091581/eomn8mvy3ftcbmoalywh.jpg\"]','','','tv care ','Published','2025-09-05 17:00:30.637','2025-09-05 17:00:30.637'),('cmfe5098u004djoy51b9n5miw','GenZ','Shahid ','नेपालमा पछिल्लो पुस्ता (Gen Z) ले गरेका विरोध र आन्दोलनहरूले समाजमा नयाँ सोच, डिजिटल प्लेटफर्मको सक्रिय प्रयोग र नेतृत्वको शैलीमा परिवर्तन ल्याइरहेको छ। यो vlog मा हामीले Gen Z को विरोधले नेपाललाई कसरी प्रभाव पारेको छ भनेर छोटकरीमा बुझ्नेछौं।','[{\"type\": \"text\", \"content\": \"“नमस्ते साथीहरू! म आज तपाईंहरूलाई नेपालको Gen Z अर्थात् नयाँ पुस्ताले गरेका विरोध र आन्दोलनहरूको असरबारे छोटो जानकारी दिन लागेको छु।”\\n\\nमुख्य भाग\\n“हालको नेपालमा Gen Z—जसलाई हामी १९९० दशकको अन्त्यदेखि २०१० दशकको सुरुवातमा जन्मिएका युवा भन्छौं—सामाजिक सञ्जालमा निकै सक्रिय छन्। यिनीहरूले ह्याशट्याग क्याम्पेन, अनलाइन पेटिसन र सडकमा प्रदर्शन गरेर मुद्दा उठाउने गर्छन्।\\n\\nयसले समाजमा तीन ठूला असरहरू पारेको छ:\\n1️⃣ सचेतना वृद्धि – वातावरणीय मुद्दा, शिक्षा, बेरोजगारी, महिला अधिकार, LGBTQ+ हकजस्ता विषयमा व्यापक बहस भएको छ।\\n2️⃣ राजनीतिमा चासो – युवाहरू अब पुराना दलहरूको आलोचना मात्र होइन, वैकल्पिक नेतृत्व खोज्ने र नयाँ पार्टीलाई समर्थन गर्ने दिशामा छन्।\\n3️⃣ डिजिटल अभियान – फेसबुक, टिकटक, इन्स्टाग्राम र ट्विटर (X) बाट सुरु भएको आवाज मुख्यधार मिडियामा समेत पुग्छ, जसले तत्काल ध्यान खिच्छ।”\\n\\nसमाप्ति (Outro)\\n“त्यसैले Gen Z को विरोधले नेपालमा सामाजिक जागरण, नेतृत्वको स्वरूप र राजनीतिक संस्कृतिमा सकारात्मक दबाब सिर्जना गरेको छ। तपाईंको विचारमा यो पुस्ताले भविष्यमा अझ कस्तो परिवर्तन ल्याउँला? कमेन्टमा लेख्नुहोस्।”\"}, {\"type\": \"image\", \"altText\": \"1758028546128\", \"caption\": \"\", \"imageUrlsIndex\": 0}]','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758028468/xfx7mqfe2ztatrwthuaf.jpg\"]','','','','Published','2025-09-10 15:31:21.638','2025-09-16 13:14:34.881');
/*!40000 ALTER TABLE `blog_posts` ENABLE KEYS */;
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
INSERT INTO `email_campaigns` VALUES ('cmf7nct09003ajoy5475zrboj','Hi everyone ','Dxfgdhf ghctyftvhvb gf tyctyvnvvh yt hg GH hvjy gh ytcgh hg hg hg ghcht hg hg hg hg hg gf hg bf hg GH hg hg GH gt ghfg hg hg hg hg ','Sent','2025-09-06 02:30:37.016','2025-09-06 02:30:37.018',0),('cmf7nejib003ejoy58e2k7ngz','Cxfcgcgvhvhghb','Grdtfgfdfh bv htchtvgn bn bf hgvgnbv gfchv bv hg hg hg hg hg FG hg bv gf GH bf ','Sent','2025-09-06 02:31:58.018','2025-09-06 02:31:58.019',2),('cmgqnblqn0000jolwkmx9syf2','Test Campaign','Test Email','Sent','2025-10-14 14:17:00.621','2025-10-14 14:17:00.623',2),('cmgqnk6as0002jolwk23t5c2i','Test Campaign','Test Email','Sent','2025-10-14 14:23:40.515','2025-10-14 14:23:40.516',2),('cmgqntqgw0000jo2n61n1v0wp','Test Campaign','Test Email','Sent','2025-10-14 14:31:06.559','2025-10-14 14:31:06.560',2);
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
INSERT INTO `faq_items` VALUES ('cmf7n5ckf0038joy5es773wl6','Who owns the tv repair Kathmandu?','Mr. Akash Limbu owns the business where all type of TVs are repaired.','Tv',0),('cmf9d0im1003qjoy5wme1pl3e','Is the warranty available on repair?','Yes warranty is available on each repair based on our warranty info page.','Tv repair',1),('cmfmludow004zjoy5cxdtqyfz','Where is the service center located?','Our Shop is located within Ugratara temple at Ason Chowk.','',3),('cmfxtmttd001ejo3mz8eapc23','Do we exchange old TVs','No. ','General',4),('cmfxv6mdu001fjo3mczb46vn9','Uor Phone number ?','9865272258','General',5),('cmfxwc2q1001gjo3mwtisverv','email?','shahid@gmail.com','General',6),('cmfz4ok43001hjo3my2rgusjp','website ? ','yes','General',7),('cmfz5tq6n001ijo3m998gm6en','warranty ?','Yes ','General',8);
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
INSERT INTO `hero_slides` VALUES ('cmf8tizj8003jjoy5x6ijr5do','Nndn','Vevbsvw','https://res.cloudinary.com/dco5fyk9f/image/upload/v1757196639/yoh9zq9tl8jhhfw2tsvh.jpg','https://res.cloudinary.com/dco5fyk9f/video/upload/v1757196666/ako3kf1qfriyysf6dp8v.mp4','Hi','/contact',1,1,'#333333','#FFFFFF'),('cmfmlp011004yjoy5dlr1cb1x','Our Shop','We are here to serve for your TVs','https://res.cloudinary.com/dco5fyk9f/image/upload/v1758029913/n2hdi1z86bnj0edn0k1l.jpg','https://res.cloudinary.com/dco5fyk9f/video/upload/v1758030035/niwvgi8alwjo78k20slj.mp4','Contact Us','/Call',1,1,'#333333','#FFFFFF'),('cmfmlze770050joy5wuhslw0v','Panel change','32\" samsung','https://res.cloudinary.com/dco5fyk9f/image/upload/v1758030523/zhbyjlsbktbilnagmker.jpg','','services','/services',3,1,'#333333','#FFFFFF'),('cmfmm1qgs0051joy5sqh5rlrh','Panel change','32\" samsung','https://res.cloudinary.com/dco5fyk9f/image/upload/v1758030523/zhbyjlsbktbilnagmker.jpg','','services','/services',3,1,'#333333','#FFFFFF');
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
INSERT INTO `newsletter_subscriptions` VALUES ('cmf7nd8vh003cjoy5wlpw7yfu','shahidsingh1432@gmail.com','2025-09-06 02:30:57.581',1),('cmf7ndien003djoy5yhuvan0l','chaudharypunam019@gmail.com','2025-09-06 02:31:09.935',1);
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
INSERT INTO `page_content` VALUES ('about-us','{\"body\": \"Content for About Us page\", \"title\": \"About Us\", \"sections\": [{\"id\": \"admin-adapted-section\", \"type\": \"fullWidthText\", \"order\": 0, \"title\": \"About Us\", \"textSide\": \"left\", \"paragraphs\": [\"Welcome to TV Repair Kathmandu – your trusted destination for fast, reliable, and affordable TV repair services in the heart of the city. With years of experience, our team of skilled technicians is dedicated to diagnosing and fixing all kinds of television issues, from screen problems and sound errors to power failures and connectivity issues. We work with all major brands and models, ensuring your TV gets the expert care it deserves.\", \"\", \"At TV Repair Kathmandu, customer satisfaction is our top priority. We offer doorstep service across Kathmandu Valley, saving you the hassle of transporting your TV. Whether it’s an LED, LCD, Smart TV, or Plasma, we use genuine parts and provide warranty on repairs for your peace of mind. Trust us to bring your entertainment back to life—quickly and professionally.\"], \"backgroundColor\": \"#ffffff\"}, {\"id\": \"section-1758605080975\", \"type\": \"iconGrid\", \"items\": [{\"id\": \"item-1758605170207\", \"title\": \"New Item\", \"description\": \"Description.\", \"iconIdentifier\": \"trust\"}, {\"id\": \"item-1758605273523\", \"title\": \"New Item\", \"description\": \"Description.\", \"iconIdentifier\": \"trust\"}, {\"id\": \"item-1758605277102\", \"title\": \"New Item\", \"description\": \"Description.\", \"iconIdentifier\": \"trust\"}], \"order\": 1, \"title\": \"New icon Grid Section\", \"columns\": 3}, {\"id\": \"section-1758605089638\", \"type\": \"textWithImage\", \"order\": 2, \"title\": \"New text With Image Section\", \"imageUrl\": \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758605373/bzi3wmtxodondqhh74pe.png\", \"textSide\": \"left\", \"paragraphs\": [\"The availability of these fuels is controlled by the Nepal Oil Corporation (NOC), which imports petroleum products and supplies them to the local market. They have been gradually working on introducing alternative fuels, but the infrastructure for biofuels (like E20 or E85) is not yet widespread.\", \"\", \"As for higher ethanol blends (like E20 or E85), they haven’t been rolled out on a national level yet. Some pilot projects or tests might be underway, but they\'re not common at fuel stations.\", \"\", \"If you\'re looking for specific fuel types or have a vehicle that requires a particular kind of petrol, it might be good to check with local fuel stations or consult the NOC for the most accurate and up-to-date info.\"], \"backgroundImageUrl\": \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758605372/rlinvi3xjbyqegynvsni.png\"}, {\"id\": \"section-1758605094231\", \"type\": \"teamShowcase\", \"order\": 3, \"title\": \"New team Showcase Section\", \"members\": [{\"id\": \"member-1758605465504\", \"name\": \"Shahidd Singh\", \"role\": \"Delivery Boy\", \"order\": 0, \"imageUrl\": \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758605733/kkbpwrplx74udxkf0uje.webp\", \"bioSnippet\": \"He is a dedicated and professional delivery boy for all our delivery services.\"}, {\"id\": \"member-1758605575777\", \"name\": \"Ghan shyam Dahal\", \"role\": \"Power Supply Technician\", \"order\": 1, \"imageUrl\": \"\", \"bioSnippet\": \"Good man\"}], \"subtitle\": \"Our Dedicated Team Members\", \"textColor\": \"#3b3b3b\", \"displayStyle\": \"grid\", \"introductionText\": \"Technicians in our repair workshop are smart working personnels. \"}, {\"id\": \"section-1758605098291\", \"text\": \"Read Our Blogs\", \"type\": \"callToAction\", \"order\": 4, \"title\": \"Watch Us\", \"primaryCtaLink\": \"/blogpage\", \"primaryCtaText\": \"Read Our blogs here\"}, {\"id\": \"section-1758605105954\", \"type\": \"location\", \"order\": 5, \"title\": \"Here we are located. \", \"address\": \"50 metres way to Bangemudha from ason Chowk\", \"subtitle\": \"Visit our workshop or just give a call for diagnosing your tv. \", \"mapEmbedUrl\": \"https://maps.app.goo.gl/zzhVwAnW53eirnrB6\", \"accessibilityInfo\": \"Bike Parking is available. Car parking not available.\"}, {\"id\": \"section-1758605126963\", \"type\": \"fullWidthText\", \"order\": 6, \"title\": \"New full Width Text Section\", \"alignment\": \"left\", \"paragraphs\": [\"New paragraph.\"]}]}','2025-09-25 16:19:28.475'),('careers','{\"body\": \"Content for Careers page\", \"title\": \"Careers\"}','2025-09-16 10:47:51.254'),('contact','{\"body\": \"Content for Contact page\", \"title\": \"Contact\"}','2025-09-16 10:47:51.254'),('faq','{\"body\": \"Contents for FAQ \", \"title\": \"FAQ\", \"header\": {\"title\": \"FAQ  contents to display here\", \"subtitle\": \"Question & answers about our services and all inquiries. \", \"backgroundImageUrl\": \"\", \"backgroundVideoUrl\": \"\"}, \"geminiSection\": {\"title\": \"Tv Repair AI\", \"backgroundImageUrl\": \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758705826/xswipmkcqpvry3kl22yg.png\"}, \"faqListSection\": {\"title\": \"Frequently Asked Questions \", \"backgroundImageUrl\": \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758705115/mixkgo7y21obnjgfmggp.png\"}}','2025-09-25 16:21:26.361'),('privacy-policy','{\"body\": \"Content for Privacy Policy page\", \"title\": \"Privacy Policy\", \"content\": \"<b> First terms <b> Hi we are here to help you with all type of tv repair services. Policies are ywt to come please wait untill the policies are created.\", \"lastUpdated\": \"2025-09-23T03:44:43.515Z\"}','2025-09-23 03:44:46.493'),('services','{\"body\": \"Content for Services page\", \"title\": \"Services\", \"header\": {\"title\": \"Services\", \"subtitle\": \"Jfjfkfkfjcjchchchchchcjcjcjv\"}, \"closingCta\": {\"title\": \"Ready to Fix Your TV?\", \"ctaLink\": \"/contact\", \"ctaText\": \"Get in Touch\", \"description\": \"Contact us today for expert TV repair services.\"}, \"serviceItems\": [{\"id\": \"service-1758636017276\", \"order\": 1, \"title\": \"All type of screens are repaired and replaced \", \"description\": \"We repair all type of screens and replace it \", \"iconIdentifier\": \"screenRepair\"}, {\"id\": \"service-1758636047575\", \"order\": 2, \"title\": \"We really enjoyed \", \"description\": \"We repair the motherboard \", \"iconIdentifier\": \"motherboard\"}], \"supportedBrandsSection\": {\"title\": \"Brands we support \", \"brands\": [{\"id\": \"brand-1758636214312\", \"name\": \"Wow\", \"order\": 1, \"logoUrl\": \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758698478/dx7sxzlecolrlxnyryyr.png\"}, {\"id\": \"brand-1758698561427\", \"name\": \"cnn\", \"order\": 2, \"logoUrl\": \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758698560/vykpir3lryyqrgygtov0.png\"}]}}','2025-09-24 07:23:13.461'),('terms-of-use','{\"body\": \"Content for Terms of Use page\", \"title\": \"Terms of Use\", \"content\": \"Terms of usage is yet to com. Please stay tuned.\", \"lastUpdated\": \"2025-09-16T13:24:38.885Z\"}','2025-09-16 13:22:53.860'),('warranty-info','{\"body\": \"Content for Warranty Info page\", \"title\": \"Warranty Info\", \"content\": \"3 months of warranty is available on every repair under our terms and conditions rule.\", \"lastUpdated\": \"2025-09-16T13:29:06.061Z\"}','2025-09-16 13:27:19.827'),('why-choose-us','{\"body\": \"Content for Why Choose Us page\", \"title\": \"Why Choose Us\"}','2025-09-16 10:47:51.254');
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
INSERT INTO `products` VALUES ('cmf7nszp4003gjoy5tbawew7o','Tv panel','A secondhand tv panel is available with us. It is 32\".',0,'Part','UsedGood','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757126591/lpkmqr9h6kebhrgfty2r.png\"]',1,'2025-09-06 02:43:12.184','2025-09-06 02:43:12.184');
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
INSERT INTO `repair_requests` VALUES ('cmf72qt5s0003joy5mfqq4z7d','cmf6moyzr0000joblqj6ic8oy','Admin','LED','aamsung','gyhdjcjxjdz','power supply issue.','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757091187/bjsbptoom63pkv7skf2v.jpg\", \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757091201/jrlh8izy2svhi8tc1qyc.jpg\", \"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757091216/vbftimkc0rdjln440sra.jpg\"]','2025-09-06 23:35:00.000','DELIVERED','2025-09-05 16:53:38.455','2025-09-05 16:53:38.455','Lat: 27.68026, Lon: 85.34497 (Please add street/landmark if possible)','{\"latitude\": 27.6802571, \"longitude\": 85.3449737}','9065272258',NULL,NULL,NULL,'delivery-requested',NULL,0,''),('cmf9ddebi003xjoy5fyl4jrfp','cmf9d7t0u003rjoy5sgev8ldv','Facebook User','LED','Sony','Sony 32\"','Board problem.','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757230000/pv4zd7zap8esovcjo0to.png\"]','2025-09-07 14:13:00.000','DELIVERED','2025-09-07 07:26:40.829','2025-09-07 07:26:40.829','Lat: 26.66948, Lon: 87.20469 (Please add street/landmark if possible)','{\"latitude\": 26.6694821, \"longitude\": 87.2046864}','9865272258','done',NULL,NULL,'pickup',NULL,0,''),('cmf9dp40s0042joy58od2nlvf','cmf9de793003yjoy5nneqsxy6','Google User','LED','Sony','lg 60 \"','No power supplying.','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757230544/phkiy9txbon7nxa0e99s.jpg\"]','2025-09-07 14:20:00.000','DELIVERED','2025-09-07 07:35:47.356','2025-09-07 07:35:47.356','Lat: 26.66947, Lon: 87.20449 (Please add street/landmark if possible)','{\"latitude\": 26.6694748, \"longitude\": 87.2044892}','9865272258','Done',NULL,NULL,'pickup',NULL,0,''),('cmfauqng9004ajoy5sflzjiju','cmfaungds0044joy5sfhwrzgw','shahid singh','LED','Sony','lg 60 \"','Anything','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1757319638/a4kn5dcytfh5wtfgpff1.png\"]','2025-09-08 20:50:00.000','DELIVERED','2025-09-08 08:20:38.839','2025-09-08 08:20:38.839','Lat: 26.60781, Lon: 87.14413 (cdo office inaruwa)','{\"latitude\": 26.6078093, \"longitude\": 87.1441325}','9865272258','Repair completed',NULL,NULL,'delivery-requested',NULL,0,''),('cmfmjir0d004sjoy562d7agf5','cmf6moyzr0000joblqj6ic8oy','Admin','LED','Sony','Sony 32\"','Power supply issues ','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758026387/t0qdan40azou5z7pmsbo.jpg\"]','2025-09-17 06:53:00.000','REQUESTED','2025-09-16 12:39:48.541','2025-09-16 12:39:48.541','Kalanki',NULL,'9805313608',NULL,NULL,NULL,'pickup',NULL,0,''),('cmfmjkyfg004xjoy5ouwxl6wv','cmfmjj6zo004tjoy5x8qmwdgp','Google User','LED','Samsung ','43\"','Veryicle line ','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758026490/uxybrgl2fgcjq8hhv1d1.jpg\"]','2025-09-17 01:10:00.000','REPAIRED','2025-09-16 12:41:31.468','2025-09-16 12:41:31.468','Koteshwor ','null','9805313608',NULL,NULL,NULL,'pickup',NULL,0,''),('cmfmmf51p0056joy515biktaj','cmfmmbucp0052joy5sc3rofpq','Binod Limbu','LED','Lg','Lg 54\"','Power supply issue','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758031257/zhnpfavl7im3prcsbzuk.jpg\"]','2025-09-17 02:29:00.000','REPAIRED','2025-09-16 14:00:58.956','2025-09-16 14:00:58.956','Kalimati','null','9865272258','ggfjh',NULL,NULL,'delivery-requested',NULL,0,''),('cmfmmfelq0058joy56rbbrhib','cmfmmbucp0052joy5sc3rofpq','Binod Limbu','LED','Lg','Lg 54\"','Power supply issue','[\"https://res.cloudinary.com/dco5fyk9f/image/upload/v1758031270/noxgea3vvkttyrz0rsok.jpg\"]','2025-09-17 02:29:00.000','DELIVERED','2025-09-16 14:01:11.343','2025-09-16 14:01:11.343','Kalimati','null','9865272258',NULL,NULL,NULL,'delivery-requested',NULL,0,'');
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
INSERT INTO `reviews` VALUES ('cmf72mub30001joy5uryre1wg','website-experience','general','cmf6moyzr0000joblqj6ic8oy','Admin','tvrepairkathmandu@gmail.com',5,NULL,'wow','Website Experience','2025-09-05 16:50:33.324',1),('cmf7m68nu0035joy5utzyudxt','repair-quality','general','cmf73tcet0007joy57rg48psd','Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'Good','Repair Quality','2025-09-06 01:57:31.092',1),('cmf7nux8i003ijoy52reit7dj','cmf7nszp4003gjoy5tbawew7o','product','cmf73tcet0007joy57rg48psd','Punam Kumari Chaudhary','chaudharypunam019@gmail.com',5,NULL,'',NULL,'2025-09-06 02:44:42.306',1),('cmf9dkqm90040joy5h74nydqy','repair-quality','general','cmf9de793003yjoy5nneqsxy6','Google User','user.google.038320@example.com',5,NULL,'Very satisfying service','Repair Quality','2025-09-07 07:32:23.357',1),('cmfauogoh0046joy5yi77jc7v','overall-satisfaction','general','cmfaungds0044joy5sfhwrzgw','shahid singh','shahidsinghxxx@gmail.com',5,NULL,'All ok. Good service.','Overall Satisfaction','2025-09-08 08:18:56.752',1),('cmfmbemou004ijoy5pm7mmzm8','customer-service','general','cmfmbbwfy004ejoy5ys4rmy23','Ghanshyam Dahal','ghanudahal63@gmail.com',5,NULL,'Ramro raixa tv repair kathmandu ko service. ','Customer Service','2025-09-16 08:52:39.390',1),('cmfmmccky0054joy5unzfud8w','website-experience','general','cmfmmbucp0052joy5sc3rofpq','Binod Limbu','sanisuman77@gmail.com',5,NULL,'Just wow','Website Experience','2025-09-16 13:58:48.754',1),('cmfs6uvp70001jo3mbzyz7jmh','customer-service','general','cmf6moyzr0000joblqj6ic8oy','Admin','tvrepairkathmandu@gmail.com',5,NULL,'wow','Customer Service','2025-09-20 11:31:56.536',1),('cmftx19vo0005jo3md1618tyx','cmfmmfelq0058joy56rbbrhib','repair','cmf6moyzr0000joblqj6ic8oy','Admin','tvrepairkathmandu@gmail.com',5,NULL,'',NULL,'2025-09-21 16:32:31.042',1),('cmftx1oln0007jo3mrdpwaq7t','cmfmmf51p0056joy515biktaj','repair','cmf6moyzr0000joblqj6ic8oy','Admin','tvrepairkathmandu@gmail.com',5,NULL,'',NULL,'2025-09-21 16:32:50.123',1),('cmftx25hz0009jo3mfnxf1isw','cmfmjkyfg004xjoy5ouwxl6wv','repair','cmf6moyzr0000joblqj6ic8oy','Admin','tvrepairkathmandu@gmail.com',5,NULL,'',NULL,'2025-09-21 16:33:12.023',1),('cmfv0tpb6000cjo3ml3qhmk55','contact-form-submission','general',NULL,'shahid ','tvrepairkathmandu@gmail.com',5,NULL,'hjfjh fjg vjfvk jmfkv j','Contact Form: hi','2025-09-22 11:06:22.432',1),('cmfxfnjzw000fjo3mq3tr0ces','website-experience','general',NULL,'Shashi ','shahidsingh1432@gmail.com',5,NULL,'That\'s amazing experience ','Website Experience','2025-09-24 03:37:02.199',1),('cmg2dpq66001ljo3m097hwgj7','contact-form-submission','general',NULL,'tv ','tvrepairkathmandu@gmail.com',5,NULL,'how did you do this website ','Contact Form: I want to create an app ','2025-09-27 14:41:35.164',1),('cmgvptlpm0003jo2n8sj1ybzp','contact-form-submission','general',NULL,'Should ','shahidsingh1432@gmail.com',5,NULL,'V b gv','Contact Form: Fcfcgc','2025-10-18 03:25:50.505',1),('cmgvptthf0005jo2n7rx72mx4','contact-form-submission','general',NULL,'Should ','shahidsingh1432@gmail.com',5,NULL,'V b bvvhvhg','Contact Form: Vcf','2025-10-18 03:26:00.578',1),('cmhs0vr5d0001jonxd2jhvjmq','cmfmmf51p0056joy515biktaj','repair',NULL,'hwhq','chaudharypunam019@gmail.com',5,NULL,'',NULL,'2025-11-09 18:04:04.270',1);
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
INSERT INTO `users` VALUES ('b4703205-f727-4295-990a-c7c063c9512f','testuser2','test2@example.com','$2a$10$eyQKvTi3TUv.cLaxZ5L4uOPk4dbYwPXSuQVvY50oSeHYDgjgzlTjG','USER',NULL,NULL,NULL,NULL,0,0,'2025-10-14 09:53:51.776',NULL,'2025-10-14 09:53:51.776'),('cceef24a-9a86-46df-800f-0d18dff0ddc4','testuser8','testuser8@example.com','$2a$10$IK6DDtUl83G3qsbyRBYKBuogEIlwBwtQaeJasoWZNQ4.EX20HwCi.','USER','Test User 8','1234567890',NULL,NULL,0,0,'2025-11-05 14:13:36.696',NULL,'2025-11-05 14:13:36.696'),('cmf6moyzr0000joblqj6ic8oy','admin_tv_repair_ktm','tvrepairkathmandu@gmail.com','$2b$10$scF2Hznt0Zk5c/Tsx7yQLeY7FBWte26G2D6q/iMwUnXQrGUOSkqom','ADMIN','Admin',NULL,NULL,NULL,0,0,'2025-09-05 09:24:18.856',NULL,NULL),('cmf73tcet0007joy57rg48psd','punam','chaudharypunam019@gmail.com','$2a$10$GX1BMFZBD1swqtPaGA2Xh.y262b99zNbj391D5safTAB1iaLYfR62','ADMIN','Punam Kumari Chaudhary','9805313608','',NULL,0,0,'2025-09-05 17:23:36.341',NULL,NULL),('cmf7loafc0008joy5znj7vdle','google_user','user.google.013540@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-06 01:43:33.574',NULL,NULL),('cmf7n9amx0039joy5prb3j0c5','Shahid','shahidsingh1432@gmail.com','$2a$10$a.dEPZULxH40MmmNOAahAe.oWuYvRbhFJ12rI.MDgEoQZTaOOw8p2','USER','shahid singh',NULL,NULL,NULL,0,0,'2025-09-06 02:27:53.241',NULL,NULL),('cmf9d7t0u003rjoy5sgev8ldv','facebook_user','user.facebook.739941@example.com',NULL,'USER','Facebook User',NULL,NULL,'facebook',1,0,'2025-09-07 07:22:19.950',NULL,NULL),('cmf9de793003yjoy5nneqsxy6','google_user_b8xh','user.google.038320@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-07 07:27:18.327',NULL,NULL),('cmfaungds0044joy5sfhwrzgw','shahidsing','shahidsinghxxx@gmail.com','$2a$10$dqpAhQ/t3p8xP4Jx0r.Ab.PWNoA/fDu8ddPSlaYSZLbJYpuLg7ZG2','USER','shahid singh','9865272258',NULL,NULL,0,0,'2025-09-08 08:18:09.712',NULL,NULL),('cmfc7jrpe004bjoy5yqha3kyb','google_user_10l0','user.google.618925@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-09 07:06:58.945',NULL,NULL),('cmfdulfhn004cjoy5v9gjgaz7','Suren','suren123@gmail.com','$2a$10$9LfB6XvSxXxwfaaYpIA9duO9wuSxtvAVEG/26qaHqXOQ8xfUkZHDm','USER','Surendra singh','9804022007',NULL,NULL,0,0,'2025-09-10 10:39:53.770',NULL,NULL),('cmfmbbwfy004ejoy5ys4rmy23','Ghanshyam','ghanudahal63@gmail.com','$2a$10$OyQvT6a2m1MXZSq6Pi2m2eeymkAWRvw4mUrtdUe0DElsDM4roWVpm','USER','Ghanshyam Dahal','9818748194','https://res.cloudinary.com/dco5fyk9f/image/upload/v1758012630/xsma8xyjgk59rqjdisjk.jpg',NULL,0,0,'2025-09-16 08:50:32.059',NULL,NULL),('cmfmjj6zo004tjoy5x8qmwdgp','google_user_sj1j','user.google.409242@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-16 12:40:09.252',NULL,NULL),('cmfmmbucp0052joy5sc3rofpq','Binod','sanisuman77@gmail.com','$2a$10$mihgJ0gN5dThTDbPR3B1euGrldp8OEv0BE595c/4GmZsCcSUmCTm2','USER','Binod Limbu','',NULL,NULL,0,0,'2025-09-16 13:58:25.129',NULL,NULL),('cmfs72qkc0002jo3mxljuztfd','google_user_l122','user.google.283120@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-20 11:38:03.132',NULL,NULL),('cmfsc414f0003jo3msg9o2yf3','google_user_z82h','user.google.741530@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-20 13:59:01.550',NULL,NULL),('cmfuhyam7000ajo3mq14mqh62','google_user_kajs','user.google.483902@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-22 02:18:03.966',NULL,NULL),('cmfwmbvfs000djo3mq20oyx93','google_user_xpyk','user.google.768284@example.com',NULL,'USER','Google User',NULL,NULL,'google',1,0,'2025-09-23 13:56:08.296',NULL,NULL),('cmfzhyft8001jjo3mdo9zc5el','testuser','testuser@rucg.org','$2a$10$vIfc6l3eewG2fYLQQ84ifeMc2BZS319YwRZKweaE.tJ1rB3UHDoYO','USER','Test User',NULL,NULL,NULL,0,0,'2025-09-25 14:17:01.581',NULL,NULL);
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

-- Dump completed on 2025-11-19  9:30:55
