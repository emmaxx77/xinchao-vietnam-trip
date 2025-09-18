CREATE TABLE `orders` (
  `id` int PRIMARY KEY AUTO_INCREMENT COMMENT '訂單唯一識別碼',
  `user_id` int NOT NULL COMMENT '下單用戶ID，即負責人/聯絡人',
  `order_number` varchar(20) UNIQUE NOT NULL COMMENT '訂單編號，如：VN20250826001，用戶友善顯示',
  `contact_name` varchar(100) NOT NULL COMMENT '聯絡人姓名',
  `contact_phone` varchar(20) NOT NULL COMMENT '聯絡電話',
  `contact_email` varchar(255) NOT NULL COMMENT '聯絡Email',
  `total_amount` decimal(10,2) NOT NULL COMMENT '訂單總金額（未折扣前）',
  `discount_amount` decimal(10,2) DEFAULT 0 COMMENT '優惠券折扣金額',
  `final_amount` decimal(10,2) NOT NULL COMMENT '最終付款金額（折扣後）',
  `status` varchar(20) DEFAULT 'confirmed' COMMENT '狀態：confirmed確認中/completed已完成/cancelled已取消',
  `payment_method` varchar(20) NOT NULL COMMENT '付款方式：credit_card信用卡/ecpay綠界支付，前端radio選擇',
  `created_at` datetime DEFAULT (CURRENT_TIMESTAMP) COMMENT '訂單建立時間（即付款成功時間）',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最後更新時間'
);

CREATE TABLE `order_items` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `trip_id` int COMMENT '行程ID，購買行程時使用，與ticket_id二選一',
  `ticket_id` int COMMENT '票券ID，購買票券時使用，與trip_id二選一',
  `ticket_spec_id` int COMMENT '票券規格ID，ticket商品必填，trip商品為NULL',
  `item_type` varchar(20) NOT NULL COMMENT '商品類型：trip行程/ticket票券',
  `selected_date` date COMMENT 'trip必填參加日期，ticket選填使用日期',
  `quantity` int NOT NULL COMMENT '購買數量：行程參加人數或票券張數',
  `item_name` varchar(200) NOT NULL COMMENT '商品名稱快照，即使原商品刪除也能顯示',
  `unit_price` decimal(10,2) NOT NULL COMMENT '購買時單價快照，防止漲價影響歷史訂單',
  `spec_text` varchar(100) COMMENT '規格描述快照，如：成人票、兒童票，僅ticket商品有'
);

ALTER TABLE `orders` COMMENT = '服務型商品訂單表';

ALTER TABLE `order_items` COMMENT = '設計理念：雙保險機制
1. 關聯外鍵：支援後台統計、庫存管理、數據分析
2. 快照資料：保證歷史訂單完整性，不受原商品變動影響

使用場景：
- 訂單詳情：直接用快照資料，快速顯示
- 後台統計：用關聯資料，JOIN分析
- 庫存管理：用trip_id/ticket_id扣減庫存
';

ALTER TABLE `orders` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `order_items` ADD FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);

ALTER TABLE `order_items` ADD FOREIGN KEY (`trip_id`) REFERENCES `trips` (`id`);

ALTER TABLE `order_items` ADD FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`);

ALTER TABLE `order_items` ADD FOREIGN KEY (`ticket_spec_id`) REFERENCES `ticket_specs` (`id`);