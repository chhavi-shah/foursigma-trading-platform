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
  (1,'aapl',105.97,10,'BUY',0,'2025-08-21 05:43:41',NULL),
  (2,'ibm',147.234,15,'BUY',0,'2025-08-21 05:43:41',NULL),
  (3,'fb',111.42,50,'BUY',0,'2025-08-21 05:43:41',NULL),
  (4,'nvda',33.95,8,'SELL',0,'2025-08-21 05:43:41',NULL),
  (5,'amgn',145.76,12,'BUY',0,'2025-08-21 05:43:41',NULL);
UNLOCK TABLES;
