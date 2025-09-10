-- Firebase 整合：為 users 資料表新增 firebase_uid 欄位
-- 執行此 SQL 來支援 Google 登入功能

-- 新增 firebase_uid 欄位到 users 資料表
ALTER TABLE users 
ADD COLUMN firebase_uid VARCHAR(255) NULL UNIQUE 
COMMENT 'Firebase 用戶唯一識別碼，用於 Google 登入整合';

-- 修改 password 欄位允許 NULL（Google 登入用戶不需要密碼）
ALTER TABLE users 
MODIFY COLUMN password VARCHAR(255) NULL 
COMMENT '密碼（Google 登入用戶為 NULL）';

-- 建立索引以提升查詢效能
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);

-- 顯示修改後的資料表結構
DESCRIBE users;