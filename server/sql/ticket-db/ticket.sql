-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- 主機： 127.0.0.1
-- 產生時間： 2025-06-14 17:29:33
-- 伺服器版本： 10.4.32-MariaDB
-- PHP 版本： 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- 資料庫： `chaodb`
--

-- --------------------------------------------------------

-- 資料表結構 `types`
--
CREATE TABLE `types`(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--
-- 傾印資料表的資料 `types`
--
INSERT INTO `types` (name) VALUES
('門票'),
('交通');
SELECT * FROM types;
-- --------------------------------------------------------
--
-- 資料表結構 `acts`
CREATE TABLE `acts`(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    type_id INT,
    FOREIGN KEY (type_id) REFERENCES types(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 傾印資料表的資料 `acts`
INSERT INTO `acts` (name, type_id) VALUES
('公園＆花園',	1),
('樂園',	1),
('自然風景',	1),
('展演活動',	1),
('動物園＆水族館',	1),
('博物館＆美術館',	1),
('景點通票',	1),
('歷史景點',	1),
('巴士',	2),
('包車接送',	2),
('機車租借',	2),
('鐵路車票',	2);

-- --------------------------------------------------------

--
-- 資料表結構 `tickets`
CREATE TABLE `tickets`(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    stock INT DEFAULT 0,
    views INT DEFAULT 0,
    region_id INT,
    city_id INT,
    type_id INT,
    act_id INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    published_at datetime DEFAULT NULL,
    unpublished_at datetime DEFAULT NULL,
    is_valid TINYINT(1) DEFAULT 1,
    intro VARCHAR(10000),
    FOREIGN KEY (region_id) REFERENCES regions(id),
    FOREIGN KEY (city_id) REFERENCES cities(id),
    FOREIGN KEY (type_id) REFERENCES types(id),
    FOREIGN KEY (act_id) REFERENCES acts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
--
-- 資料表結構 `ticket_specs`
CREATE TABLE `ticket_specs` (
  id int(11) PRIMARY KEY AUTO_INCREMENT NOT NULL,
  text text DEFAULT NULL,
  price DECIMAL(10,0) DEFAULT 0,
  ticket_id int(11) NOT NULL,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
--
-- 資料表結構 `ticket_points`
CREATE TABLE `ticket_points` (
  id int(11) PRIMARY KEY AUTO_INCREMENT NOT NULL,
  text text DEFAULT NULL,
  ticket_id int(11) NOT NULL,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
--
-- 資料表結構 `ticket_notices`
CREATE TABLE `ticket_notices` (
  id int(11) PRIMARY KEY AUTO_INCREMENT NOT NULL,
  text text DEFAULT NULL,
  ticket_id int(11) NOT NULL,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
--
-- 資料表結構 `ticket_images`
CREATE TABLE `ticket_images` (
    id INT PRIMARY KEY AUTO_INCREMENT,
    path VARCHAR(200),
    text text DEFAULT NULL,
    ticket_id int(11) NOT NULL,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
--
-- 資料表結構 `user_favorites`
CREATE TABLE user_favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    trip_id INT DEFAULT NULL,
    ticket_id INT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    -- 防止同一個會員重複收藏同一筆行程或票券
    UNIQUE KEY unique_trip_favorite (user_id, trip_id),
    UNIQUE KEY unique_ticket_favorite (user_id, ticket_id),
    -- 確保至少有一個欄位有值 (MySQL 8.0+ 支援 CHECK)
    CONSTRAINT chk_one_not_null CHECK (
        (trip_id IS NOT NULL AND ticket_id IS NULL) OR
        (trip_id IS NULL AND ticket_id IS NOT NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
