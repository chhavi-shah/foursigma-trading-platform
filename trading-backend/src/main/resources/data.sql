/* MySQL trading_db initialization script */

CREATE DATABASE IF NOT EXISTS trading_db;
USE trading_db;

-- Table structure for table `orders`
DROP TABLE IF EXISTS `orders`;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `stock_ticker` varchar(8) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `volume` int NOT NULL,
  `buy_or_sell` enum('BUY','SELL') NOT NULL,
  `status_code` int NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ticker` (`stock_ticker`),
  KEY `idx_status` (`status_code`),
  CONSTRAINT `orders_chk_1` CHECK ((`volume` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `orders` with symbols from the market data feed
LOCK TABLES `orders` WRITE;
INSERT INTO `orders` VALUES
  (1,'aapl',105.97,10,'BUY',0,'2025-05-11 05:43:41',NULL),
  (2,'ibm',147.23,15,'BUY',0,'2025-05-11 17:43:41',NULL),
  (3,'fb',111.42,50,'BUY',0,'2025-05-11 05:03:41',NULL),
  (4,'nvda',33.95,8,'SELL',0,'2025-05-11 05:43:41',NULL),
  (5,'amgn',145.76,12,'BUY',0,'2025-05-11 05:43:41',NULL),
  (6,'aapl',112.33,10,'SELL',0,'2025-06-11 05:43:41',NULL),
  (7,'ibm',156.07,15,'BUY',0,'2025-06-11 05:43:41',NULL),
  (8,'fb',118.10,50,'SELL',0,'2025-06-11 05:43:41',NULL),
  (9,'nvda',36.01,8,'BUY',0,'2025-06-11 05:43:41',NULL),
  (10,'amgn',154.50,12,'SELL',0,'2025-06-11 05:43:41',NULL),
  (11,'aapl',119.07,10,'BUY',0,'2025-07-11 05:43:41',NULL),
  (12,'ibm',165.43,15,'SELL',0,'2025-07-11 05:43:41',NULL),
  (13,'fb',125.19,50,'BUY',0,'2025-07-11 05:43:41',NULL),
  (14,'nvda',38.17,8,'SELL',0,'2025-07-11 05:43:41',NULL),
  (15,'amgn',163.77,12,'BUY',0,'2025-07-11 05:43:41',NULL),
  (16,'aapl',126.21,10,'SELL',0,'2025-08-11 05:43:41',NULL),
  (17,'ibm',175.35,15,'BUY',0,'2025-08-11 05:43:41',NULL),
  (18,'fb',132.70,50,'SELL',0,'2025-08-11 05:43:41',NULL),
  (19,'nvda',40.46,8,'BUY',0,'2025-08-11 05:43:41',NULL),
  (20,'amgn',173.59,12,'SELL',0,'2025-08-11 05:43:41',NULL);
UNLOCK TABLES;
