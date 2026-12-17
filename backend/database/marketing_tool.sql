/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.4.10-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: marketing_tool
-- ------------------------------------------------------
-- Server version	11.4.10-MariaDB-log

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `app_settings`
--

DROP TABLE IF EXISTS `app_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `app_settings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `key` varchar(255) NOT NULL,
  `value` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `app_settings_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `app_settings`
--

LOCK TABLES `app_settings` WRITE;
/*!40000 ALTER TABLE `app_settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `app_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_lists`
--

DROP TABLE IF EXISTS `contact_lists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_lists` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `name` varchar(140) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `contact_lists_user_id_foreign` (`user_id`),
  CONSTRAINT `contact_lists_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_lists`
--

LOCK TABLES `contact_lists` WRITE;
/*!40000 ALTER TABLE `contact_lists` DISABLE KEYS */;
/*!40000 ALTER TABLE `contact_lists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contacts`
--

DROP TABLE IF EXISTS `contacts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `contacts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `contact_list_id` bigint(20) unsigned DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `phone` varchar(40) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `company_name` varchar(160) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `last_messaged_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `contacts_user_id_foreign` (`user_id`),
  KEY `contacts_contact_list_id_foreign` (`contact_list_id`),
  CONSTRAINT `contacts_contact_list_id_foreign` FOREIGN KEY (`contact_list_id`) REFERENCES `contact_lists` (`id`) ON DELETE SET NULL,
  CONSTRAINT `contacts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contacts`
--

LOCK TABLES `contacts` WRITE;
/*!40000 ALTER TABLE `contacts` DISABLE KEYS */;
INSERT INTO `contacts` VALUES
(1,2,NULL,'Abhay Sahany','+919897282660','abhaysahany1982@gmail.com','Lifeleads','abcd','2026-12-17 02:00:35','2026-12-17 01:19:52','2026-12-17 02:00:35');
/*!40000 ALTER TABLE `contacts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `external_api_keys`
--

DROP TABLE IF EXISTS `external_api_keys`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `external_api_keys` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `created_by` bigint(20) unsigned NOT NULL,
  `name` varchar(120) NOT NULL,
  `key_hash` varchar(64) NOT NULL,
  `key_preview` varchar(32) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `requests_count` bigint(20) unsigned NOT NULL DEFAULT 0,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `external_api_keys_key_hash_unique` (`key_hash`),
  KEY `external_api_keys_created_by_foreign` (`created_by`),
  CONSTRAINT `external_api_keys_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `external_api_keys`
--

LOCK TABLES `external_api_keys` WRITE;
/*!40000 ALTER TABLE `external_api_keys` DISABLE KEYS */;
/*!40000 ALTER TABLE `external_api_keys` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inbound_leads`
--

DROP TABLE IF EXISTS `inbound_leads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `inbound_leads` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `matched_user_id` bigint(20) unsigned DEFAULT NULL,
  `external_user_id` varchar(80) NOT NULL,
  `name` varchar(150) NOT NULL,
  `mobile` varchar(30) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `requirement` text DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'New',
  `source_ip` varchar(45) DEFAULT NULL,
  `raw_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`raw_payload`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `inbound_leads_matched_user_id_foreign` (`matched_user_id`),
  KEY `inbound_leads_external_user_id_index` (`external_user_id`),
  CONSTRAINT `inbound_leads_matched_user_id_foreign` FOREIGN KEY (`matched_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inbound_leads`
--

LOCK TABLES `inbound_leads` WRITE;
/*!40000 ALTER TABLE `inbound_leads` DISABLE KEYS */;
/*!40000 ALTER TABLE `inbound_leads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_activities`
--

DROP TABLE IF EXISTS `lead_activities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lead_activities` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `activity_code` varchar(32) NOT NULL,
  `lead_id` bigint(20) unsigned NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `activity_date` date NOT NULL,
  `activity_type` varchar(80) NOT NULL,
  `notes` text DEFAULT NULL,
  `outcome` varchar(80) DEFAULT NULL,
  `next_follow_up_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `lead_activities_activity_code_unique` (`activity_code`),
  KEY `lead_activities_lead_id_foreign` (`lead_id`),
  KEY `lead_activities_user_id_foreign` (`user_id`),
  CONSTRAINT `lead_activities_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `lead_activities_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_activities`
--

LOCK TABLES `lead_activities` WRITE;
/*!40000 ALTER TABLE `lead_activities` DISABLE KEYS */;
INSERT INTO `lead_activities` VALUES
(1,'ACT-0001',1,3,'2026-12-16','LinkedIn Connection','gdfgdf','Replied','2026-12-16','2026-12-16 08:01:10','2026-12-16 08:01:10');
/*!40000 ALTER TABLE `lead_activities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_daily_trackers`
--

DROP TABLE IF EXISTS `lead_daily_trackers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lead_daily_trackers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `track_date` date NOT NULL,
  `team_member` varchar(120) NOT NULL,
  `new_leads` int(10) unsigned NOT NULL DEFAULT 0,
  `calls_made` int(10) unsigned NOT NULL DEFAULT 0,
  `emails_messages` int(10) unsigned NOT NULL DEFAULT 0,
  `follow_ups` int(10) unsigned NOT NULL DEFAULT 0,
  `meetings` int(10) unsigned NOT NULL DEFAULT 0,
  `deals_won` int(10) unsigned NOT NULL DEFAULT 0,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lead_daily_trackers_user_id_foreign` (`user_id`),
  CONSTRAINT `lead_daily_trackers_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_daily_trackers`
--

LOCK TABLES `lead_daily_trackers` WRITE;
/*!40000 ALTER TABLE `lead_daily_trackers` DISABLE KEYS */;
INSERT INTO `lead_daily_trackers` VALUES
(1,3,'2026-12-16','Simple User',0,0,0,0,0,0,NULL,'2026-12-16 08:01:30','2026-12-16 08:01:30');
/*!40000 ALTER TABLE `lead_daily_trackers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leads`
--

DROP TABLE IF EXISTS `leads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `leads` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `lead_code` varchar(32) NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `date_added` date NOT NULL,
  `company_name` varchar(255) NOT NULL,
  `country` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `lead_type` varchar(80) DEFAULT NULL,
  `industry` varchar(100) DEFAULT NULL,
  `contact_name` varchar(150) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `mobile_whatsapp` varchar(50) DEFAULT NULL,
  `estimated_deal_value` decimal(12,2) NOT NULL DEFAULT 0.00,
  `source_type` varchar(80) DEFAULT NULL,
  `lead_status` varchar(60) NOT NULL DEFAULT 'New',
  `next_follow_up_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `leads_lead_code_unique` (`lead_code`),
  KEY `leads_user_id_foreign` (`user_id`),
  CONSTRAINT `leads_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leads`
--

LOCK TABLES `leads` WRITE;
/*!40000 ALTER TABLE `leads` DISABLE KEYS */;
INSERT INTO `leads` VALUES
(1,'LL-0001',3,'2026-12-16','Lifeleads','India','Uttar Pradesh','Meerut',NULL,NULL,'Abhay Sahany','abhaysahany1982@gmail.com','+918439992660',0.00,NULL,'New','2026-12-16','2026-12-16 08:00:51','2026-12-16 08:01:10');
/*!40000 ALTER TABLE `leads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_campaigns`
--

DROP TABLE IF EXISTS `marketing_campaigns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `marketing_campaigns` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `campaign_code` varchar(32) NOT NULL,
  `strategy_id` bigint(20) unsigned NOT NULL,
  `name` varchar(255) NOT NULL,
  `objective` text DEFAULT NULL,
  `target_audience` text DEFAULT NULL,
  `offer_message` text DEFAULT NULL,
  `channel` varchar(80) NOT NULL DEFAULT 'LinkedIn',
  `funnel_stage` varchar(60) NOT NULL DEFAULT 'Awareness',
  `primary_kpi` varchar(120) DEFAULT NULL,
  `target_value` decimal(12,2) NOT NULL DEFAULT 0.00,
  `actual_result` decimal(12,2) NOT NULL DEFAULT 0.00,
  `budget` decimal(14,2) NOT NULL DEFAULT 0.00,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `owner` varchar(100) NOT NULL DEFAULT 'Marketing',
  `status` varchar(40) NOT NULL DEFAULT 'Planned',
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `marketing_campaigns_campaign_code_unique` (`campaign_code`),
  KEY `marketing_campaigns_strategy_id_foreign` (`strategy_id`),
  KEY `marketing_campaigns_created_by_foreign` (`created_by`),
  CONSTRAINT `marketing_campaigns_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `marketing_campaigns_strategy_id_foreign` FOREIGN KEY (`strategy_id`) REFERENCES `marketing_strategies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_campaigns`
--

LOCK TABLES `marketing_campaigns` WRITE;
/*!40000 ALTER TABLE `marketing_campaigns` DISABLE KEYS */;
INSERT INTO `marketing_campaigns` VALUES
(1,'C-001',1,'LinkedIn Founder Outreach','Book qualified discovery calls','US SaaS / SMB founders','Free project consultation','LinkedIn','Conversion','Qualified meetings',10.00,0.00,15000.00,NULL,NULL,'Business Development','Active',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39'),
(2,'C-002',1,'Website Landing Page + Search','Generate inbound project enquiries','US businesses searching for development partners','Request a project estimate','Google Search','Conversion','Qualified leads',20.00,0.00,25000.00,NULL,NULL,'Marketing','Planned',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39'),
(3,'C-003',2,'Case Study Publishing','Build credibility and support sales conversations','Prospects evaluating vendors','Relevant project outcomes','LinkedIn','Consideration','Engagement',100.00,0.00,5000.00,NULL,NULL,'Content','Planned',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39');
/*!40000 ALTER TABLE `marketing_campaigns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_planners`
--

DROP TABLE IF EXISTS `marketing_planners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `marketing_planners` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `name` varchar(180) NOT NULL,
  `aim` varchar(255) DEFAULT NULL,
  `plan_type` varchar(80) NOT NULL,
  `budget` decimal(14,2) NOT NULL DEFAULT 0.00,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `primary_goal` varchar(100) NOT NULL DEFAULT 'Leads',
  `status` varchar(40) NOT NULL DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `marketing_planners_user_id_foreign` (`user_id`),
  CONSTRAINT `marketing_planners_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_planners`
--

LOCK TABLES `marketing_planners` WRITE;
/*!40000 ALTER TABLE `marketing_planners` DISABLE KEYS */;
/*!40000 ALTER TABLE `marketing_planners` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_strategies`
--

DROP TABLE IF EXISTS `marketing_strategies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `marketing_strategies` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `strategy_code` varchar(32) NOT NULL,
  `name` varchar(255) NOT NULL,
  `target_audience` text DEFAULT NULL,
  `core_offer` text DEFAULT NULL,
  `primary_goal` varchar(80) NOT NULL DEFAULT 'Leads',
  `kpi_metric` varchar(120) DEFAULT NULL,
  `target_value` decimal(12,2) NOT NULL DEFAULT 0.00,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `owner` varchar(100) NOT NULL DEFAULT 'Marketing',
  `status` varchar(40) NOT NULL DEFAULT 'Planned',
  `notes` text DEFAULT NULL,
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `marketing_strategies_strategy_code_unique` (`strategy_code`),
  KEY `marketing_strategies_created_by_foreign` (`created_by`),
  CONSTRAINT `marketing_strategies_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_strategies`
--

LOCK TABLES `marketing_strategies` WRITE;
/*!40000 ALTER TABLE `marketing_strategies` DISABLE KEYS */;
INSERT INTO `marketing_strategies` VALUES
(1,'S-001','US B2B Software Lead Generation','US small and mid-sized businesses','Custom web/app development with discovery call','Leads','Qualified leads',50.00,NULL,NULL,'Business Development','Active','Example row — replace with your actual strategy.',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39'),
(2,'S-002','Authority & Trust Building','Founders, decision-makers, technical buyers','Case studies, expertise and proof of delivery','Brand Awareness','Discovery calls influenced',15.00,NULL,NULL,'Marketing','Planned','Example row — replace or delete.',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39');
/*!40000 ALTER TABLE `marketing_strategies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_tactics`
--

DROP TABLE IF EXISTS `marketing_tactics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `marketing_tactics` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tactic_code` varchar(32) NOT NULL,
  `campaign_id` bigint(20) unsigned NOT NULL,
  `title` varchar(255) NOT NULL,
  `channel_format` varchar(80) DEFAULT NULL,
  `execution_details` text DEFAULT NULL,
  `owner` varchar(100) NOT NULL DEFAULT 'Marketing',
  `priority` varchar(30) NOT NULL DEFAULT 'Medium',
  `start_date` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `status` varchar(40) NOT NULL DEFAULT 'Not Started',
  `effort_hours` decimal(8,1) NOT NULL DEFAULT 0.0,
  `output_result` varchar(255) DEFAULT NULL,
  `metric_value` decimal(12,2) NOT NULL DEFAULT 0.00,
  `next_step` varchar(255) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `marketing_tactics_tactic_code_unique` (`tactic_code`),
  KEY `marketing_tactics_campaign_id_foreign` (`campaign_id`),
  KEY `marketing_tactics_created_by_foreign` (`created_by`),
  CONSTRAINT `marketing_tactics_campaign_id_foreign` FOREIGN KEY (`campaign_id`) REFERENCES `marketing_campaigns` (`id`) ON DELETE CASCADE,
  CONSTRAINT `marketing_tactics_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_tactics`
--

LOCK TABLES `marketing_tactics` WRITE;
/*!40000 ALTER TABLE `marketing_tactics` DISABLE KEYS */;
INSERT INTO `marketing_tactics` VALUES
(1,'T-001',1,'Build a list of 100 relevant founders','LinkedIn','Use agreed ICP filters; verify fit before outreach.','Business Development','High',NULL,NULL,'In Progress',4.0,'Prospect list',0.00,'Review list quality','Example task.',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39'),
(2,'T-002',1,'Write 3-message outreach sequence','LinkedIn','Create personalized opening, follow-up and meeting ask.','Marketing','High',NULL,NULL,'Not Started',3.0,'Approved sequence',0.00,'Get review','Example task.',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39'),
(3,'T-003',3,'Publish one customer case study','LinkedIn','Problem -> solution -> measurable outcome -> CTA.','Content','Medium',NULL,NULL,'Not Started',5.0,'Published post',0.00,'Collect performance data','Example task.',NULL,'2026-12-16 07:38:39','2026-12-16 07:38:39');
/*!40000 ALTER TABLE `marketing_tactics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES
(1,'0001_01_01_000000_create_users_table',1),
(2,'0001_01_01_000001_create_cache_table',1),
(3,'0001_01_01_000002_create_jobs_table',1),
(4,'2026_12_16_120940_create_personal_access_tokens_table',1),
(5,'2026_12_16_121000_add_sso_fields_to_users_and_create_sso_nonces',1),
(6,'2026_12_16_130000_add_admin_permissions_to_users_table',1),
(7,'2026_12_16_140000_create_marketing_strategy_tables',1),
(8,'2026_12_16_150000_create_lead_generation_tables',1),
(9,'2026_12_16_160000_create_whatsapp_marketing_tables',1),
(10,'2026_12_16_170000_create_marketing_tools_tables',1),
(11,'2026_12_16_180000_create_contacts_tables',1),
(12,'2026_12_16_190000_create_marketing_planners_table',1),
(13,'2026_12_16_200000_add_approval_fields_to_mt_contents',1),
(14,'2026_12_16_210000_create_short_urls_table',1),
(15,'2026_12_17_090000_create_app_settings_table',1),
(16,'2026_12_17_100000_create_whatsapp_gateway_tables',1),
(17,'2026_12_17_110000_create_inbound_leads_table',1),
(18,'2026_12_17_113000_create_external_api_keys_table',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mt_categories`
--

DROP TABLE IF EXISTS `mt_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `mt_categories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `content_type` varchar(30) NOT NULL DEFAULT 'both',
  `status` varchar(30) NOT NULL DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `mt_categories_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mt_categories`
--

LOCK TABLES `mt_categories` WRITE;
/*!40000 ALTER TABLE `mt_categories` DISABLE KEYS */;
INSERT INTO `mt_categories` VALUES
(1,'Greetings','greetings','both','Active','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(2,'Business','business','both','Active','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(3,'Offers','offers','both','Active','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(4,'Follow-up Messages','follow-up-messages','text','Active','2026-12-16 10:24:04','2026-12-16 10:24:04');
/*!40000 ALTER TABLE `mt_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mt_contents`
--

DROP TABLE IF EXISTS `mt_contents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `mt_contents` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned NOT NULL,
  `subcategory_id` bigint(20) unsigned DEFAULT NULL,
  `content_type` varchar(20) NOT NULL,
  `title` varchar(180) NOT NULL,
  `text_body` text DEFAULT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `default_caption` varchar(255) DEFAULT NULL,
  `approval_status` varchar(30) NOT NULL DEFAULT 'approved',
  `rejection_reason` varchar(255) DEFAULT NULL,
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `submitted_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `mt_contents_category_id_foreign` (`category_id`),
  KEY `mt_contents_subcategory_id_foreign` (`subcategory_id`),
  KEY `mt_contents_created_by_foreign` (`created_by`),
  KEY `mt_contents_submitted_by_foreign` (`submitted_by`),
  CONSTRAINT `mt_contents_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `mt_categories` (`id`) ON DELETE CASCADE,
  CONSTRAINT `mt_contents_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `mt_contents_subcategory_id_foreign` FOREIGN KEY (`subcategory_id`) REFERENCES `mt_subcategories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `mt_contents_submitted_by_foreign` FOREIGN KEY (`submitted_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mt_contents`
--

LOCK TABLES `mt_contents` WRITE;
/*!40000 ALTER TABLE `mt_contents` DISABLE KEYS */;
INSERT INTO `mt_contents` VALUES
(1,1,1,'image','Good Morning — Fresh Start',NULL,'/whatsapp-samples/good-morning.svg','Start your day with balanced goals and bright prospects.','approved',NULL,NULL,NULL,'2026-12-16 10:24:04','2026-12-16 10:24:04'),
(2,1,2,'image','Festive Greetings & Joy',NULL,'/whatsapp-samples/festival-wishes.svg','Warm festive wishes from our team to yours!','approved',NULL,NULL,NULL,'2026-12-16 10:24:04','2026-12-16 10:24:04'),
(3,2,4,'image','100% Satisfaction Guarantee',NULL,'/whatsapp-samples/satisfaction-guarantee.svg','Quality products & reliable service.','approved',NULL,NULL,NULL,'2026-12-16 10:24:04','2026-12-16 10:24:04'),
(4,3,6,'image','Weekend Mega Sale 20% Off',NULL,'/whatsapp-samples/weekend-sale.svg','Flat 20% discount on Sundays — Limited Time!','approved',NULL,NULL,NULL,'2026-12-16 10:24:04','2026-12-16 10:24:04'),
(5,4,8,'text','New Lead Welcome Message','Hello {{name}},\nThank you for connecting with {{business_name}}! Let us know a convenient time for a quick discovery call.',NULL,NULL,'approved',NULL,NULL,NULL,'2026-12-16 10:24:04','2026-12-16 10:24:04'),
(6,4,9,'text','Proposal Follow-up Reminder','Hi {{name}},\nJust following up on the proposal we shared from {{business_name}}. Happy to answer any questions or schedule a quick walkthrough!',NULL,NULL,'approved',NULL,NULL,NULL,'2026-12-16 10:24:04','2026-12-16 10:24:04'),
(7,3,6,'text','Weekend Offer Broadcast Text','Special Weekend Offer from {{business_name}}!\nEnjoy Flat 20% OFF on all orders placed before Sunday midnight. Call {{phone}} to book now!',NULL,NULL,'approved',NULL,NULL,NULL,'2026-12-16 10:24:04','2026-12-16 10:24:04'),
(8,2,5,'image','fghgfhfg',NULL,'/storage/mt-contents/HqeesBiezouPWx1L75WQXgdNaWx0bofCk5Y5OULZ.png','fghfghdfgh','approved',NULL,2,2,'2026-12-16 11:18:58','2026-12-16 11:18:58'),
(9,4,8,'image','ghfgh',NULL,'/storage/mt-contents/DuALHHXMLHwkGJpvveyd9n58VIQ6R9UmSNoT5bh2.png','fghgf','approved',NULL,3,3,'2026-12-16 11:22:10','2026-12-16 11:24:51'),
(10,2,NULL,'text','abcd','🚀 क्या आपका WhatsApp Group भी बन सकता है आपका Business Network?\r\n\r\nअब समय है अपने WhatsApp Group और Social Network को एक नए Business Opportunity में बदलने का! 💼\r\n\r\nIntroducing VYAPAR ADNET – Social Advertising Network\r\n\r\nअपने मौजूदा WhatsApp Groups और Social Media Network का उपयोग करके:\r\n\r\n✅ Real Businesses & Services का प्रचार करें\r\n✅ नए Customers और Business Enquiries तक पहुँचें\r\n✅ अपने Network के माध्यम से Business Opportunities बनाएँ\r\n✅ Eligible Business Generated पर Performance-Based Commission कमाएँ\r\n\r\n🎯 इसकी खास बातें:\r\n\r\nNo Joining Fee\r\n\r\nNo Investment Required\r\n\r\nUse Your Existing Social Network\r\n\r\nPromote Real Businesses & Services\r\n\r\n🔥 Don\'t just build a WhatsApp Group, build a Business Network!\r\n\r\n👉 अपना Advertising Network शुरू करने और अधिक जानकारी के लिए आज ही संपर्क करें:\r\n\r\n📞 9897282660\r\n🌐 www.vyaparadnet.com\r\n\r\nVYAPAR ADNET\r\nAdvertise. Connect. Earn.',NULL,NULL,'approved',NULL,2,NULL,'2026-12-17 01:57:38','2026-12-17 01:57:38'),
(11,2,NULL,'text','sdfgds','🚀 क्या आपका WhatsApp Group भी बन सकता है आपका Business Network?\r\n\r\nअब समय है अपने WhatsApp Group और Social Network को एक नए Business Opportunity में बदलने का! 💼\r\n\r\nIntroducing VYAPAR ADNET – Social Advertising Network\r\n\r\nअपने मौजूदा WhatsApp Groups और Social Media Network का उपयोग करके:\r\n\r\n✅ Real Businesses & Services का प्रचार करें\r\n✅ नए Customers और Business Enquiries तक पहुँचें\r\n✅ अपने Network के माध्यम से Business Opportunities बनाएँ\r\n✅ Eligible Business Generated पर Performance-Based Commission कमाएँ\r\n\r\n🎯 इसकी खास बातें:\r\n\r\nNo Joining Fee\r\n\r\nNo Investment Required\r\n\r\nUse Your Existing Social Network\r\n\r\nPromote Real Businesses & Services\r\n\r\n🔥 Don\'t just build a WhatsApp Group, build a Business Network!\r\n\r\n👉 अपना Advertising Network शुरू करने और अधिक जानकारी के लिए आज ही संपर्क करें:\r\n\r\n📞 9897282660\r\n🌐 www.vyaparadnet.com\r\n\r\nVYAPAR ADNET\r\nAdvertise. Connect. Earn.',NULL,NULL,'approved',NULL,2,NULL,'2026-12-17 01:58:14','2026-12-17 01:58:14');
/*!40000 ALTER TABLE `mt_contents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mt_saved_contents`
--

DROP TABLE IF EXISTS `mt_saved_contents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `mt_saved_contents` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `source_content_id` bigint(20) unsigned DEFAULT NULL,
  `category_id` bigint(20) unsigned DEFAULT NULL,
  `subcategory_id` bigint(20) unsigned DEFAULT NULL,
  `content_type` varchar(20) NOT NULL,
  `title` varchar(180) NOT NULL,
  `text_body` text DEFAULT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `mt_saved_contents_user_id_foreign` (`user_id`),
  KEY `mt_saved_contents_source_content_id_foreign` (`source_content_id`),
  KEY `mt_saved_contents_category_id_foreign` (`category_id`),
  KEY `mt_saved_contents_subcategory_id_foreign` (`subcategory_id`),
  CONSTRAINT `mt_saved_contents_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `mt_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `mt_saved_contents_source_content_id_foreign` FOREIGN KEY (`source_content_id`) REFERENCES `mt_contents` (`id`) ON DELETE SET NULL,
  CONSTRAINT `mt_saved_contents_subcategory_id_foreign` FOREIGN KEY (`subcategory_id`) REFERENCES `mt_subcategories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `mt_saved_contents_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mt_saved_contents`
--

LOCK TABLES `mt_saved_contents` WRITE;
/*!40000 ALTER TABLE `mt_saved_contents` DISABLE KEYS */;
INSERT INTO `mt_saved_contents` VALUES
(1,2,5,4,8,'text','New Lead Welcome Message (Custom)','Hello Abhay Kumar,\nThank you for connecting with {{business_name}}! Let us know a convenient time for a quick discovery call.',NULL,NULL,'2026-12-16 10:29:16','2026-12-16 10:29:16'),
(2,2,4,3,6,'image','Weekend Mega Sale 20% Off (Custom)',NULL,'/storage/mt-saved/ac5701cb-b222-4885-a54f-1620245e5a5b.png','{\"share_caption\":\"Weekend Mega Sale 20% Off (Custom)\\n#marketing #business #growth\"}','2026-12-16 10:39:54','2026-12-16 10:48:41'),
(3,2,10,2,NULL,'text','abcd (Custom)','🚀 क्या आपका WhatsApp Group भी बन सकता है आपका Business Network?\n\nअब समय है अपने WhatsApp Group और Social Network को एक नए Business Opportunity में बदलने का! 💼\n\nIntroducing VYAPAR ADNET – Social Advertising Network\n\nअपने मौजूदा WhatsApp Groups और Social Media Network का उपयोग करके:\n\n✅ Real Businesses & Services का प्रचार करें\n✅ नए Customers और Business Enquiries तक पहुँचें\n✅ अपने Network के माध्यम से Business Opportunities बनाएँ\n✅ Eligible Business Generated पर Performance-Based Commission कमाएँ\n\n🎯 इसकी खास बातें:\n\nNo Joining Fee\n\nNo Investment Required\n\nUse Your Existing Social Network\n\nPromote Real Businesses & Services\n\n🔥 Don\'t just build a WhatsApp Group, build a Business Network!\n\n👉 अपना Advertising Network शुरू करने और अधिक जानकारी के लिए आज ही संपर्क करें:\n\n📞 8439992660\n🌐 www.vyaparadnet.com\n\nVYAPAR ADNET\nAdvertise. Connect. Earn.',NULL,NULL,'2026-12-17 02:00:26','2026-12-17 02:00:26');
/*!40000 ALTER TABLE `mt_saved_contents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mt_subcategories`
--

DROP TABLE IF EXISTS `mt_subcategories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `mt_subcategories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `mt_subcategories_category_id_foreign` (`category_id`),
  CONSTRAINT `mt_subcategories_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `mt_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mt_subcategories`
--

LOCK TABLES `mt_subcategories` WRITE;
/*!40000 ALTER TABLE `mt_subcategories` DISABLE KEYS */;
INSERT INTO `mt_subcategories` VALUES
(1,1,'Good Morning','good-morning','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(2,1,'Festival Wishes','festival-wishes','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(3,1,'Motivation','motivation','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(4,2,'Trust & Quality','trust-quality','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(5,2,'Electrical & Services','electrical-services','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(6,3,'Weekend Offers','weekend-offers','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(7,3,'Month End Offer','month-end-offer','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(8,4,'Lead Welcome','lead-welcome','2026-12-16 10:24:04','2026-12-16 10:24:04'),
(9,4,'Proposal Follow-up','proposal-follow-up','2026-12-16 10:24:04','2026-12-16 10:24:04');
/*!40000 ALTER TABLE `mt_subcategories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) unsigned NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES
(4,'App\\Models\\User',2,'marketing-tool-auth','197380d9d507b64b14292bae08ea4def8859c94689f5cec8930bf0769e9cc8bf','[\"*\"]','2026-12-16 07:45:47',NULL,'2026-12-16 07:42:32','2026-12-16 07:45:47'),
(13,'App\\Models\\User',2,'marketing-tool-auth','b4782e9ffd57f6c0c39fb215d049431bbc1f7da07948dd5479948da453f452a2','[\"*\"]','2026-12-16 11:25:36',NULL,'2026-12-16 11:22:16','2026-12-16 11:25:36'),
(15,'App\\Models\\User',2,'marketing-tool-auth','1edcb33e8d9d48b74b4c0762a4a8e957189c102d08e6ca7b742171046dd3e76e','[\"*\"]','2026-12-16 23:45:01',NULL,'2026-12-16 22:13:21','2026-12-16 23:45:01');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `short_urls`
--

DROP TABLE IF EXISTS `short_urls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `short_urls` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `short_code` varchar(60) NOT NULL,
  `original_url` text NOT NULL,
  `title` varchar(180) DEFAULT NULL,
  `clicks` bigint(20) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `short_urls_short_code_unique` (`short_code`),
  KEY `short_urls_user_id_foreign` (`user_id`),
  CONSTRAINT `short_urls_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `short_urls`
--

LOCK TABLES `short_urls` WRITE;
/*!40000 ALTER TABLE `short_urls` DISABLE KEYS */;
INSERT INTO `short_urls` VALUES
(1,3,'s4NzZq','http://localhost:5173/digital-marketing/short-links',NULL,0,1,'2026-12-16 11:37:32','2026-12-16 11:37:32');
/*!40000 ALTER TABLE `short_urls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sso_nonces`
--

DROP TABLE IF EXISTS `sso_nonces`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sso_nonces` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nonce` varchar(128) NOT NULL,
  `expires_at` timestamp NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sso_nonces_nonce_unique` (`nonce`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sso_nonces`
--

LOCK TABLES `sso_nonces` WRITE;
/*!40000 ALTER TABLE `sso_nonces` DISABLE KEYS */;
INSERT INTO `sso_nonces` VALUES
(10,'Nq7cCWXnXKKLMjdbLl0Dlo8QXIROXWqE','2026-12-16 11:15:18','2026-12-16 11:14:18','2026-12-16 11:14:18');
/*!40000 ALTER TABLE `sso_nonces` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `main_panel_user_id` varchar(255) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `role` varchar(80) DEFAULT 'Marketer',
  `business_name` varchar(150) DEFAULT NULL,
  `is_admin` tinyint(1) NOT NULL DEFAULT 0,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `avatar` varchar(255) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_main_panel_user_id_index` (`main_panel_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(1,'MEM-1001','Abhay Sahany','abhay@mainpanel.test','+91 84399 92660','Marketer','Sargi Boutique Shop',0,NULL,NULL,NULL,'$2y$12$bnYkvCjNoi5mpKchAcI4/.psJzjLHH0WjTMnW1hP/H9OPBnNrHd3K',NULL,'2026-12-16 07:10:57','2026-12-16 07:10:57'),
(2,'MEM-1001','Root Admin','admin@mainpanel.test','+91 90000 10001','Root Admin','Main Panel HQ',1,'[\"manage_users\",\"approve_templates\",\"system_settings\",\"view_audit_logs\"]',NULL,NULL,'$2y$12$1UyS7R6Sahe7l/q09VTgPuM6nQ7OSlHeCqzc9jeWal8LiIXB4HHVC',NULL,'2026-12-16 07:31:30','2026-12-16 07:38:39'),
(3,'MEM-2001','Simple User','user@mainpanel.test','+91 84399 92660','Marketer','Sargi Boutique Shop',0,NULL,NULL,NULL,'$2y$12$JxVqDdLMC/CAlXCFjO8nL.H7QZEN7M67H.I1T7jHnwlwbax3LnajG',NULL,'2026-12-16 07:31:30','2026-12-16 07:42:13');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whatsapp_categories`
--

DROP TABLE IF EXISTS `whatsapp_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `whatsapp_categories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `icon` varchar(50) DEFAULT 'sparkles',
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `whatsapp_categories_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whatsapp_categories`
--

LOCK TABLES `whatsapp_categories` WRITE;
/*!40000 ALTER TABLE `whatsapp_categories` DISABLE KEYS */;
INSERT INTO `whatsapp_categories` VALUES
(1,'Greetings','greetings','heart',1,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(2,'Trending','trending','trending-up',2,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(3,'Business','business','briefcase',3,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(4,'Offers','offers','percent',4,1,'2026-12-16 09:51:28','2026-12-16 09:51:28');
/*!40000 ALTER TABLE `whatsapp_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whatsapp_message_logs`
--

DROP TABLE IF EXISTS `whatsapp_message_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `whatsapp_message_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `contact_id` bigint(20) unsigned DEFAULT NULL,
  `recipient_phone` varchar(30) NOT NULL,
  `message_text` text DEFAULT NULL,
  `media_path` varchar(255) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'sent',
  `gateway_message_id` varchar(120) DEFAULT NULL,
  `error_message` text DEFAULT NULL,
  `sent_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `whatsapp_message_logs_user_id_foreign` (`user_id`),
  CONSTRAINT `whatsapp_message_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whatsapp_message_logs`
--

LOCK TABLES `whatsapp_message_logs` WRITE;
/*!40000 ALTER TABLE `whatsapp_message_logs` DISABLE KEYS */;
INSERT INTO `whatsapp_message_logs` VALUES
(1,2,1,'+919897282660','Weekend Mega Sale 20% Off (Custom)','/storage/mt-saved/ac5701cb-b222-4885-a54f-1620245e5a5b.png','failed',NULL,'bad-request','2026-12-17 01:20:08','2026-12-17 01:20:08','2026-12-17 01:20:08'),
(2,2,1,'+919897282660','Weekend Mega Sale 20% Off (Custom)','/storage/mt-saved/ac5701cb-b222-4885-a54f-1620245e5a5b.png','failed',NULL,'bad-request','2026-12-17 01:25:07','2026-12-17 01:25:07','2026-12-17 01:25:07'),
(3,2,1,'919897282660','Weekend Mega Sale 20% Off (Custom)','/storage/mt-saved/ac5701cb-b222-4885-a54f-1620245e5a5b.png','sent','3EB0D8D82422185AA4B5B6',NULL,'2026-12-17 01:47:41','2026-12-17 01:47:41','2026-12-17 01:47:41'),
(4,2,1,'919897282660','Hello Abhay Kumar,\nThank you for connecting with Lifeleads! Let us know a convenient time for a quick discovery call.',NULL,'sent','3EB01524A37449C2C25224',NULL,'2026-12-17 01:48:38','2026-12-17 01:48:38','2026-12-17 01:48:38'),
(5,2,1,'919897282660','Weekend Mega Sale 20% Off (Custom)','/storage/mt-saved/ac5701cb-b222-4885-a54f-1620245e5a5b.png','sent','3EB0614181AB7619A5DA50',NULL,'2026-12-17 01:52:33','2026-12-17 01:52:33','2026-12-17 01:52:33'),
(6,2,1,'919897282660','Hello Abhay Kumar,\nThank you for connecting with Lifeleads! Let us know a convenient time for a quick discovery call.',NULL,'sent','3EB03E58C05ECF833B723F',NULL,'2026-12-17 01:52:52','2026-12-17 01:52:52','2026-12-17 01:52:52'),
(7,2,1,'919897282660','Weekend Mega Sale 20% Off (Custom)','/storage/mt-saved/ac5701cb-b222-4885-a54f-1620245e5a5b.png','sent','3EB0CE06C648E90ABE723B',NULL,'2026-12-17 01:54:07','2026-12-17 01:54:07','2026-12-17 01:54:07'),
(8,2,1,'919897282660','Hello Abhay Kumar,\nThank you for connecting with Lifeleads! Let us know a convenient time for a quick discovery call.',NULL,'sent','3EB093028984C7DFAFB19F',NULL,'2026-12-17 01:55:12','2026-12-17 01:55:12','2026-12-17 01:55:12'),
(9,2,1,'919897282660','Hello Abhay Kumar,\nThank you for connecting with Lifeleads! Let us know a convenient time for a quick discovery call.',NULL,'sent','3EB0280D1AD91DF823CCEA',NULL,'2026-12-17 01:56:28','2026-12-17 01:56:28','2026-12-17 01:56:28'),
(10,2,1,'919897282660','🚀 क्या आपका WhatsApp Group भी बन सकता है आपका Business Network?\n\nअब समय है अपने WhatsApp Group और Social Network को एक नए Business Opportunity में बदलने का! 💼\n\nIntroducing VYAPAR ADNET – Social Advertising Network\n\nअपने मौजूदा WhatsApp Groups और Social Media Network का उपयोग करके:\n\n✅ Real Businesses & Services का प्रचार करें\n✅ नए Customers और Business Enquiries तक पहुँचें\n✅ अपने Network के माध्यम से Business Opportunities बनाएँ\n✅ Eligible Business Generated पर Performance-Based Commission कमाएँ\n\n🎯 इसकी खास बातें:\n\nNo Joining Fee\n\nNo Investment Required\n\nUse Your Existing Social Network\n\nPromote Real Businesses & Services\n\n🔥 Don\'t just build a WhatsApp Group, build a Business Network!\n\n👉 अपना Advertising Network शुरू करने और अधिक जानकारी के लिए आज ही संपर्क करें:\n\n📞 8439992660\n🌐 www.vyaparadnet.com\n\nVYAPAR ADNET\nAdvertise. Connect. Earn.',NULL,'sent','3EB08D5565A5FAA1FB742D',NULL,'2026-12-17 02:00:35','2026-12-17 02:00:35','2026-12-17 02:00:35');
/*!40000 ALTER TABLE `whatsapp_message_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whatsapp_subcategories`
--

DROP TABLE IF EXISTS `whatsapp_subcategories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `whatsapp_subcategories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `whatsapp_subcategories_category_id_foreign` (`category_id`),
  CONSTRAINT `whatsapp_subcategories_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `whatsapp_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whatsapp_subcategories`
--

LOCK TABLES `whatsapp_subcategories` WRITE;
/*!40000 ALTER TABLE `whatsapp_subcategories` DISABLE KEYS */;
INSERT INTO `whatsapp_subcategories` VALUES
(1,1,'Good Morning','good-morning',1,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(2,1,'Festival Wishes','festival-wishes',2,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(3,1,'Customer Appreciation','customer-appreciation',3,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(4,2,'Motivation','motivation',1,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(5,2,'Milestone','milestone',2,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(6,3,'Trust & Quality','trust-quality',1,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(7,3,'Consultancy','consultancy',2,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(8,4,'Weekend Offers','weekend-offers',1,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(9,4,'Month End Offer','month-end-offer',2,1,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(10,4,'Festive Sale','festive-sale',3,1,'2026-12-16 09:51:28','2026-12-16 09:51:28');
/*!40000 ALTER TABLE `whatsapp_subcategories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whatsapp_templates`
--

DROP TABLE IF EXISTS `whatsapp_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `whatsapp_templates` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned NOT NULL,
  `subcategory_id` bigint(20) unsigned DEFAULT NULL,
  `title` varchar(160) NOT NULL,
  `image_path` varchar(255) NOT NULL,
  `default_additional_text` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `whatsapp_templates_category_id_foreign` (`category_id`),
  KEY `whatsapp_templates_subcategory_id_foreign` (`subcategory_id`),
  KEY `whatsapp_templates_created_by_foreign` (`created_by`),
  CONSTRAINT `whatsapp_templates_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `whatsapp_categories` (`id`) ON DELETE CASCADE,
  CONSTRAINT `whatsapp_templates_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `whatsapp_templates_subcategory_id_foreign` FOREIGN KEY (`subcategory_id`) REFERENCES `whatsapp_subcategories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whatsapp_templates`
--

LOCK TABLES `whatsapp_templates` WRITE;
/*!40000 ALTER TABLE `whatsapp_templates` DISABLE KEYS */;
INSERT INTO `whatsapp_templates` VALUES
(1,1,1,'Good Morning — Fresh Start','/whatsapp-samples/good-morning.svg','Wishing you a productive and bright day ahead!',1,NULL,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(2,1,2,'Festive Greetings & Joy','/whatsapp-samples/festival-wishes.svg','Warm festive wishes from our team to yours!',1,NULL,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(3,2,5,'100% Customer Trust Milestone','/whatsapp-samples/milestone-100k.svg','Thank you for trusting us on this journey!',1,NULL,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(4,3,6,'100% Satisfaction Guarantee','/whatsapp-samples/satisfaction-guarantee.svg','Flat 10% discount on Sundays',1,NULL,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(5,4,8,'Weekend Mega Sale 20% Off','/whatsapp-samples/weekend-sale.svg','Flat 20% discount on Sundays — Limited Time!',1,NULL,'2026-12-16 09:51:28','2026-12-16 09:51:28'),
(6,4,9,'Month-End Clearance Discounts','/whatsapp-samples/month-end-clearance.svg','Grab month-end deals before stock runs out!',1,NULL,'2026-12-16 09:51:28','2026-12-16 09:51:28');
/*!40000 ALTER TABLE `whatsapp_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'marketing_tool'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-17 15:01:00
