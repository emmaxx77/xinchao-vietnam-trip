use `chaodb`;

-- 地區表(trip與ticket共用)

CREATE TABLE `regions` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `name` varchar(20) NOT NULL
)

INSERT INTO
    `regions` (`id`, `name`)
VALUES (1, '北越'),
    (2, '中越'),
    (3, '南越'),
    (4, '富國島');

-- 城市表(trip與ticket共用)

CREATE TABLE `cities` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `region_id` int NOT NULL,
    `name` varchar(20) NOT NULL,
    FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`)
)

INSERT INTO
    `cities` (`id`, `region_id`, `name`)
VALUES (1, 1, '河內'),
    (2, 1, '沙壩'),
    (3, 1, '清化'),
    (4, 1, '下龍市'),
    (5, 1, '海防市'),
    (6, 1, '義安'),
    (7, 2, '順化'),
    (8, 2, '峴港'),
    (9, 2, '會安'),
    (10, 2, '歸仁'),
    (11, 3, '胡志明市'),
    (12, 3, '芽莊'),
    (13, 3, '大叻'),
    (14, 3, '濱切'),
    (15, 3, '頭頓'),
    (16, 4, '富國島');

-- 主分類表

CREATE TABLE `main_cate` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `name` varchar(20) NOT NULL
)

INSERT INTO
    `main_cate` (`id`, `name`)
VALUES (1, '精選觀光玩法'),
    (2, '療癒放鬆之旅'),
    (3, '交通觀光假期'),
    (4, '野趣冒險旅程'),
    (5, '在地文化體驗');

-- 子分類表

CREATE TABLE `sub_cate` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `main_cate_id` int NOT NULL,
    `name` varchar(20) NOT NULL,
    FOREIGN KEY (`main_cate_id`) REFERENCES `main_cate` (`id`)
)

INSERT INTO
    `sub_cate` (`id`, `main_cate_id`, `name`)
VALUES (1, 1, '一日/半日遊'),
    (2, 1, '多日遊'),
    (3, 1, '生態之旅'),
    (4, 1, '步行之旅'),
    (5, 1, '美食之旅'),
    (6, 2, '郵輪假期'),
    (7, 2, 'SPA&按摩'),
    (8, 2, '溫泉泡湯'),
    (9, 2, '美容保養'),
    (10, 2, '購物之旅'),
    (11, 3, '自行車觀光'),
    (12, 3, '摩托車觀光'),
    (13, 3, '觀光巴士'),
    (14, 3, '遊輪'),
    (15, 3, '空中觀光'),
    (16, 4, '健行'),
    (17, 4, '露營'),
    (18, 4, '水上活動'),
    (19, 4, '登山'),
    (20, 4, '高爾夫'),
    (21, 5, '手作工作坊'),
    (22, 5, '咖啡體驗課程'),
    (23, 5, '料理課程'),
    (24, 5, '服裝體驗'),
    (25, 5, '攝影');

-- 行程主表

CREATE TABLE `trips` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `name` varchar(100) NOT NULL,
    `main_cate_id` int NOT NULL,
    `sub_cate_id` int NOT NULL,
    `region_id` int NOT NULL,
    `city_id` int NOT NULL,
    `info` text NOT NULL,
    `price` int NOT NULL,
    `stock` int NOT NULL DEFAULT 1,
    `duration` int NOT NULL DEFAULT 1,
    `booking_start_at` datetime DEFAULT NULL,
    `booking_end_at` datetime DEFAULT NULL,
    `views` int DEFAULT 0,
    `published_at` datetime DEFAULT NULL,
    `unpublished_at` datetime DEFAULT NULL,
    `created_at` datetime NOT NULL DEFAULT current_timestamp(),
    `updated_at` datetime DEFAULT NULL ON UPDATE current_timestamp(),
    `is_valid` tinyint DEFAULT 1,
    FOREIGN KEY (`main_cate_id`) REFERENCES `main_cate` (`id`),
    FOREIGN KEY (`sub_cate_id`) REFERENCES `sub_cate` (`id`),
    FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`),
    FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`)
)

-- 行程封面圖(等trips建立好再建)
CREATE TABLE `trip_images` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `trip_id` int NOT NULL,
    `file_name` varchar(150) NOT NULL,
    `sort_order` int DEFAULT 1,
    FOREIGN KEY (`trip_id`) REFERENCES `trips` (`id`)
)

-- 每日行程表(等trips建立好再建)
CREATE TABLE `trip_schedules` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `trip_id` int NOT NULL,
    `day_no` int NOT NULL,
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `subtitle` VARCHAR(100) NOT NULL,
    `icon_type` INT NOT NULL,
    `description` TEXT NOT NULL,
    `file_name` VARCHAR(150) DEFAULT NULL,
    FOREIGN KEY (`trip_id`) REFERENCES `trips` (`id`)
)

-- 行程注意事項表(等trips建立好再建)

CREATE TABLE `notices` (
    `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `trip_id` int(11) NOT NULL,
    `text` text DEFAULT NULL,
    `sort_order` int(11) NOT NULL DEFAULT 1,
    FOREIGN KEY (`trip_id`) REFERENCES `trips` (`id`)
)


-- 評論主表(等users, trips, tickets的表建立好再建)

CREATE TABLE `reviews` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `trip_id` INT NULL,
    `ticket_id` INT NULL,
    `rating` TINYINT NOT NULL,
    `title` VARCHAR(100) NULL,
    `content` text NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    `is_valid` tinyint DEFAULT 1,
    Foreign Key (`user_id`) REFERENCES `users` (`id`),
    Foreign Key (`trip_id`) REFERENCES `trips` (`id`),
    Foreign Key (`ticket_id`) REFERENCES `tickets` (`id`)
)

-- 評論圖片表(等reviews的表建立好再建)
CREATE TABLE `review_images` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `review_id` INT NOT NULL,
    `file_name` VARCHAR(100) NOT NULL,
    `sort_order` TINYINT NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Foreign Key (`review_id`) REFERENCES `reviews` (`id`)
)

