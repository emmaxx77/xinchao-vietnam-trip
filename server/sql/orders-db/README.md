# Orders DB - 訂單資料庫說明

## 概述

訂單資料庫模組，專為服務型商品設計，支援 Trip 和 Ticket 混合訂單。

## 檔案結構

```
orders-db/
├── SQL/
│   ├── 01-create-table.sql     # 建立訂單資料表
│   └── 02-insert-data.sql      # 插入測試資料
├── orders.sql                  # 原始檔案（保留）
├── upgrade-coupon-fields.sql   # 優惠券欄位升級（保留）
└── README.md                   # 本檔案
```

## 快速開始（懶人包）

### 1. 使用 XAMPP phpMyAdmin（推薦）

1. 啟動 XAMPP，確保 Apache 和 MySQL 服務運行
2. 開啟瀏覽器，前往 `http://localhost/phpmyadmin`
3. 選擇或建立 `chaodb` 資料庫
4. 點擊「SQL」分頁
5. 依序執行以下檔案：
   - 先執行 `SQL/01-create-table.sql` 內容
   - 再執行 `SQL/02-insert-data.sql` 內容

### 2. 使用 XAMPP 命令列

```bash
# 進入 XAMPP MySQL 目錄 (Windows)
cd C:\xampp\mysql\bin

# 1. 建立資料表結構
mysql -u xin -p chaodb < SQL/01-create-table.sql
# 密碼：a12345

# 2. 插入測試資料
mysql -u xin -p chaodb < SQL/02-insert-data.sql
# 密碼：a12345
```

### 3. 使用 MySQL Workbench

1. 開啟 MySQL Workbench
2. 連接設定：
   - Host: `localhost`
   - Port: `3306`
   - Username: `xin`
   - Password: `a12345`
3. 選擇 `chaodb` 資料庫
4. 依序執行：
   - `SQL/01-create-table.sql`
   - `SQL/02-insert-data.sql`

## 資料表結構

### Orders Table

| 欄位              | 類型          | 說明                 |
| ----------------- | ------------- | -------------------- |
| `id`              | INT PK        | 訂單唯一識別碼       |
| `user_id`         | INT           | 下單用戶 ID          |
| `order_number`    | VARCHAR(20)   | 訂單編號（用戶友善） |
| `contact_name`    | VARCHAR(100)  | 聯絡人姓名           |
| `contact_phone`   | VARCHAR(20)   | 聯絡電話             |
| `contact_email`   | VARCHAR(255)  | 聯絡 Email           |
| `total_amount`    | DECIMAL(10,2) | 訂單總金額           |
| `discount_amount` | DECIMAL(10,2) | 優惠券折扣金額       |
| `final_amount`    | DECIMAL(10,2) | 最終付款金額         |
| `status`          | VARCHAR(20)   | 訂單狀態             |
| `payment_method`  | VARCHAR(20)   | 付款方式             |
| `coupon_code`     | VARCHAR(50)   | 優惠券代碼           |
| `coupon_user_id`  | INT           | 用戶優惠券 ID        |
| `created_at`      | DATETIME      | 建立時間             |
| `updated_at`      | DATETIME      | 更新時間             |

### Order Items Table

| 欄位             | 類型          | 說明                  |
| ---------------- | ------------- | --------------------- |
| `id`             | INT PK        | 項目唯一識別碼        |
| `order_id`       | INT           | 所屬訂單 ID           |
| `trip_id`        | INT           | 行程 ID（可選）       |
| `ticket_id`      | INT           | 票券 ID（可選）       |
| `ticket_spec_id` | INT           | 票券規格 ID           |
| `item_type`      | VARCHAR(20)   | 商品類型：trip/ticket |
| `selected_date`  | DATE          | 選擇日期              |
| `quantity`       | INT           | 購買數量              |
| `item_name`      | VARCHAR(200)  | 商品名稱快照          |
| `unit_price`     | DECIMAL(10,2) | 單價快照              |
| `spec_text`      | VARCHAR(100)  | 規格描述快照          |

## 訂單狀態

### 完整狀態流程

- **pending**: 待付款（訂單已建立，等待付款）
- **paid**: 已付款（付款成功，等待處理）
- **completed**: 已完成（服務完成）
- **cancelled**: 已取消（用戶或系統取消）
- **failed**: 付款失敗（付款處理失敗）

## 測試資料

### 測試訂單概要

- **訂單 1**: 混合商品（trip + ticket），已完成
- **訂單 2**: 單一旅遊商品，已付款
- **訂單 3**: 票券商品（多規格），待付款

所有測試訂單均使用：

- **Email**: `dodo@example.com`
- **聯絡人**: 盧建亨
- **電話**: 0912345678

## 🎯 設計特色

### 服務型商品專用

- **無配送地址**: 專注聯絡資訊（姓名+電話+Email）
- **混合訂單**: 同時支援 Trip 和 Ticket 商品
- **彈性日期**: Trip 必填日期，Ticket 選填日期

### 雙保險機制

1. **關聯外鍵**: 支援後台統計、庫存管理、數據分析
2. **快照資料**: 保證歷史訂單完整性，不受原商品變動影響

### 使用場景

- **訂單詳情**: 直接用快照資料，快速顯示
- **後台統計**: 用關聯資料，JOIN 分析
- **庫存管理**: 用 trip_id/ticket_id 扣減庫存

## 常用查詢

### 查看用戶所有訂單

```sql
SELECT * FROM orders WHERE user_id = 1 ORDER BY created_at DESC;
```

### 查看訂單詳情（含商品）

```sql
SELECT
    o.order_number, o.status, o.final_amount,
    oi.item_name, oi.quantity, oi.unit_price, oi.selected_date
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE o.order_number = 'VN20250118001';
```

### 查看訂單統計

```sql
SELECT
    status,
    COUNT(*) as order_count,
    SUM(final_amount) as total_revenue
FROM orders
GROUP BY status;
```

## 相關檔案

- **前端結帳**: `client/app/cart/checkout/page.js`
- **後端 API**: `server/routes/orders.js`
- **購物車 API**: `server/routes/cart.js`
