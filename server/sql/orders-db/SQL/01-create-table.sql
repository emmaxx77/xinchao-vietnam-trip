-- ===============================================
-- Xincao Trip Web - 訂單系統資料表建立
-- ===============================================
-- 功能：建立訂單相關資料表
-- 檔案：01-create-table.sql
-- 說明：專門負責建立訂單系統資料表結構
-- 執行：需先執行 users-db、trips_reviews-db、ticket-db
-- ===============================================

USE chaodb;

-- ===============================================
-- 主要訂單表
-- ===============================================

CREATE TABLE `orders` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '訂單唯一識別碼',
  `user_id` INT NOT NULL COMMENT '下單用戶ID，即負責人/聯絡人',
  `order_number` VARCHAR(20) UNIQUE NOT NULL COMMENT '訂單編號，如：VN20250826001，用戶友善顯示',
  `contact_name` VARCHAR(100) NOT NULL COMMENT '聯絡人姓名',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '聯絡電話',
  `contact_email` VARCHAR(255) NOT NULL COMMENT '聯絡Email',
  `total_amount` DECIMAL(10,2) NOT NULL COMMENT '訂單總金額（未折扣前）',
  `discount_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '優惠券折扣金額',
  `final_amount` DECIMAL(10,2) NOT NULL COMMENT '最終付款金額（折扣後）',
  `status` VARCHAR(20) DEFAULT 'pending' COMMENT '狀態：pending待付款/paid已付款/completed已完成/cancelled已取消/failed付款失敗',
  `payment_method` VARCHAR(20) NOT NULL COMMENT '付款方式：credit_card信用卡/ecpay綠界支付，前端radio選擇',
  `coupon_code` VARCHAR(50) NULL COMMENT '使用的優惠券代碼',
  `coupon_user_id` INT NULL COMMENT '用戶優惠券ID',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '訂單建立時間（即付款成功時間）',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最後更新時間',
  
  -- 外鍵約束
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) COMMENT = '服務型商品訂單表';

-- ===============================================
-- 訂單項目表
-- ===============================================

CREATE TABLE `order_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `trip_id` INT COMMENT '行程ID，購買行程時使用，與ticket_id二選一',
  `ticket_id` INT COMMENT '票券ID，購買票券時使用，與trip_id二選一',
  `ticket_spec_id` INT COMMENT '票券規格ID，ticket商品必填，trip商品為NULL',
  `item_type` VARCHAR(20) NOT NULL COMMENT '商品類型：trip行程/ticket票券',
  `selected_date` DATE COMMENT 'trip必填參加日期，ticket選填使用日期',
  `quantity` INT NOT NULL COMMENT '購買數量：行程參加人數或票券張數',
  `item_name` VARCHAR(200) NOT NULL COMMENT '商品名稱快照，即使原商品刪除也能顯示',
  `unit_price` DECIMAL(10,2) NOT NULL COMMENT '購買時單價快照，防止漲價影響歷史訂單',
  `spec_text` VARCHAR(100) COMMENT '規格描述快照，如：成人票、兒童票，僅ticket商品有',
  
  -- 外鍵約束
  FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`),
  FOREIGN KEY (`trip_id`) REFERENCES `trips` (`id`),
  FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`),
  FOREIGN KEY (`ticket_spec_id`) REFERENCES `ticket_specs` (`id`)
) COMMENT = '設計理念：雙保險機制
1. 關聯外鍵：支援後台統計、庫存管理、數據分析
2. 快照資料：保證歷史訂單完整性，不受原商品變動影響

使用場景：
- 訂單詳情：直接用快照資料，快速顯示
- 後台統計：用關聯資料，JOIN分析
- 庫存管理：用trip_id/ticket_id扣減庫存';

-- ===============================================
-- 建立索引以提高查詢效能
-- ===============================================

-- 訂單表索引
ALTER TABLE `orders` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_order_number` (`order_number`),
ADD INDEX `idx_status` (`status`),
ADD INDEX `idx_coupon_code` (`coupon_code`),
ADD INDEX `idx_coupon_user_id` (`coupon_user_id`),
ADD INDEX `idx_created_at` (`created_at`);

-- 訂單項目表索引
ALTER TABLE `order_items`
ADD INDEX `idx_order_id` (`order_id`),
ADD INDEX `idx_trip_id` (`trip_id`),
ADD INDEX `idx_ticket_id` (`ticket_id`),
ADD INDEX `idx_item_type` (`item_type`);

-- ===============================================
-- 檢查建立結果
-- ===============================================

-- 查看表格結構
DESCRIBE `orders`;
DESCRIBE `order_items`;

-- 查看索引
SHOW INDEX FROM `orders`;
SHOW INDEX FROM `order_items`;