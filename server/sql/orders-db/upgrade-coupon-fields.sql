-- 訂單表添加優惠券欄位
-- 執行前請先備份資料庫

ALTER TABLE `orders` 
ADD COLUMN `coupon_code` VARCHAR(50) NULL COMMENT '使用的優惠券代碼' AFTER `payment_method`,
ADD COLUMN `coupon_user_id` INT NULL COMMENT '用戶優惠券ID' AFTER `coupon_code`;

-- 添加索引以提高查詢效能
ALTER TABLE `orders` 
ADD INDEX `idx_coupon_code` (`coupon_code`),
ADD INDEX `idx_coupon_user_id` (`coupon_user_id`);

-- 添加外鍵約束（可選，如果需要嚴格的資料完整性）
-- ALTER TABLE `orders` 
-- ADD CONSTRAINT `fk_orders_user_coupon` 
-- FOREIGN KEY (`coupon_user_id`) REFERENCES `user_coupons` (`id`);