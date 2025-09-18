-- ===============================================
-- Xincao Trip Web - 訂單測試資料插入
-- ===============================================
-- 功能：插入訂單測試資料
-- 檔案：02-insert-data.sql
-- 說明：專門負責插入訂單測試資料（用於開發測試）
-- 前置：需先執行 01-create-table.sql
-- ===============================================

USE chaodb;

-- ===============================================
-- 插入測試訂單資料
-- ===============================================

-- 測試訂單1：混合商品（trip + ticket）
INSERT INTO `orders` (
    `user_id`, `order_number`, `contact_name`, `contact_phone`, `contact_email`,
    `total_amount`, `discount_amount`, `final_amount`, `status`, `payment_method`
) VALUES (
    1, 'VN20250118001', '盧建亨', '0912345678', 'dodo@example.com',
    7500.00, 500.00, 7000.00, 'completed', 'ecpay'
);

-- 測試訂單項目1-1：旅遊商品
INSERT INTO `order_items` (
    `order_id`, `trip_id`, `item_type`, `selected_date`, `quantity`,
    `item_name`, `unit_price`
) VALUES (
    1, 1, 'trip', '2025-02-15', 2,
    '下龍灣一日遊', 2500.00
);

-- 測試訂單項目1-2：票券商品
INSERT INTO `order_items` (
    `order_id`, `ticket_id`, `ticket_spec_id`, `item_type`, `quantity`,
    `item_name`, `unit_price`, `spec_text`
) VALUES (
    1, 1, 1, 'ticket', 2,
    '河內歌劇院門票', 1250.00, '成人票'
);

-- 測試訂單2：單一旅遊商品
INSERT INTO `orders` (
    `user_id`, `order_number`, `contact_name`, `contact_phone`, `contact_email`,
    `total_amount`, `discount_amount`, `final_amount`, `status`, `payment_method`
) VALUES (
    1, 'VN20250118002', '盧建亨', '0912345678', 'dodo@example.com',
    3000.00, 0.00, 3000.00, 'paid', 'credit_card'
);

-- 測試訂單項目2-1：旅遊商品
INSERT INTO `order_items` (
    `order_id`, `trip_id`, `item_type`, `selected_date`, `quantity`,
    `item_name`, `unit_price`
) VALUES (
    2, 2, 'trip', '2025-03-01', 1,
    '胡志明市美食之旅', 3000.00
);

-- 測試訂單3：待付款訂單
INSERT INTO `orders` (
    `user_id`, `order_number`, `contact_name`, `contact_phone`, `contact_email`,
    `total_amount`, `discount_amount`, `final_amount`, `status`, `payment_method`
) VALUES (
    1, 'VN20250118003', '盧建亨', '0912345678', 'dodo@example.com',
    1800.00, 200.00, 1600.00, 'pending', 'ecpay'
);

-- 測試訂單項目3-1：票券商品（多規格）
INSERT INTO `order_items` (
    `order_id`, `ticket_id`, `ticket_spec_id`, `item_type`, `quantity`,
    `item_name`, `unit_price`, `spec_text`
) VALUES (
    3, 2, 3, 'ticket', 1,
    '胡志明市水上木偶戲門票', 1000.00, '成人票'
),
(
    3, 2, 4, 'ticket', 1,
    '胡志明市水上木偶戲門票', 800.00, '兒童票'
);

-- ===============================================
-- 檢查插入結果
-- ===============================================

-- 查看所有訂單
SELECT * FROM `orders`;

-- 查看所有訂單項目
SELECT * FROM `order_items`;

-- 查看訂單統計
SELECT 
    status,
    COUNT(*) as order_count,
    SUM(final_amount) as total_revenue
FROM `orders` 
GROUP BY status;

-- 查看完整訂單詳情（包含商品資訊）
SELECT 
    o.order_number,
    o.contact_name,
    o.status,
    o.final_amount,
    oi.item_type,
    oi.item_name,
    oi.quantity,
    oi.unit_price,
    oi.selected_date,
    oi.spec_text
FROM `orders` o
JOIN `order_items` oi ON o.id = oi.order_id
ORDER BY o.created_at DESC, oi.id;