Coupons 資料庫使用說明（coupons-db/SQL）

執行方式（MySQL CLI 範例）
- 直接執行檔案：
  - `coupons-total.sql`
  - `coupons-data.sql`
  - `coupons-user.sql`

適用檔案
- coupons-total.sql：建立資料庫與核心資料表（coupons、coupon_types、applicable_types、user_coupons、source_types）。
- coupons-data.sql：批次匯入 coupons 基礎資料。
- coupons-user.sql：示範指派用戶的優惠券紀錄，並含可能的欄位調整（ALTER TABLE）。

建置順序
1) 建表：執行 `coupons-total.sql`
   - 建立並切換至 `chaodb`。
   - 建立表：`coupons`、`coupon_types`、`applicable_types`、`user_coupons`、`source_types`。
   - 依賴：需先存在 `users(id)`，否則 `user_coupons.user_id` 外鍵會失敗。
2) 匯入優惠券資料：執行 `coupons-data.sql`
   - 插入欄位：`code, name, type, value, valid_from, valid_until, applicable_to, is_active`。
   - 類型說明：`type` 1=百分比折扣、2=固定金額；`applicable_to` 0=全部、1=行程、2=票券。
   - 注意：`code` 為 UNIQUE，重複執行可能衝突。

驗證清單
- 資料庫與資料表：
  - `SHOW DATABASES LIKE 'chaodb';`
  - `USE chaodb; SHOW TABLES;`
- 筆數：
  - `SELECT COUNT(*) FROM coupons;`
  - `SELECT COUNT(*) FROM user_coupons;`
- 狀態／有效期間索引：
  - `EXPLAIN SELECT * FROM coupons WHERE is_active=1 AND CURDATE() BETWEEN valid_from AND valid_until;`

注意事項
- 外鍵依賴：需先有 `users(id)`，否則 `user_coupons` 外鍵無法建立。
- 字元集：表使用 `utf8mb4_unicode_ci`，請確保連線編碼一致以避免亂碼。
- 重複執行：`coupons` 的 `code` 為 UNIQUE；重跑匯入可能失敗，必要時先清除或改用 `INSERT ... ON DUPLICATE KEY UPDATE`。
- 破壞性動作：若 `coupons-total.sql` 含 `DROP TABLE`／`CREATE DATABASE`，請先評估再執行，避免資料遺失。
