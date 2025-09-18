-- ===============================================
-- Xincao Trip Web - 用戶資料表建立
-- ===============================================
-- 功能：會員系統 + Firebase Google 登入整合
-- 檔案：01-create-table.sql
-- 說明：專門負責建立 users 資料表結構
-- ===============================================

USE chaodb;

-- 如果資料表已存在則刪除（重新建立）
DROP TABLE IF EXISTS `users`;

-- ===============================================
-- 建立完整的 Users 資料表
-- ===============================================

CREATE TABLE `users` (
    -- 基本識別資訊
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '用戶唯一識別碼',
    `email` VARCHAR(255) UNIQUE NOT NULL COMMENT '電子郵件，用於登入，必須唯一',
    `password` VARCHAR(255) NULL COMMENT '密碼（經過 bcrypt 加密，Google 登入用戶可為 NULL）',
    `firebase_uid` VARCHAR(255) NULL UNIQUE COMMENT 'Firebase 用戶唯一識別碼，用於 Google 登入整合',
    
    -- 用戶角色與權限
    `role` VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '用戶角色：user一般會員/admin管理員',
    
    -- 個人化資訊
    `nickname` VARCHAR(50) COMMENT '顯示用暱稱，提升用戶體驗',
    `avatar_url` VARCHAR(255) DEFAULT '/user-img/avatar1.jpg' COMMENT '頭像檔案路徑',
    
    -- 會員詳細資料（購物時需補完）
    `name` VARCHAR(100) COMMENT '真實姓名，購物時需補完',
    `phone` VARCHAR(20) COMMENT '聯絡電話，購物時需補完',
    `address` TEXT COMMENT '聯絡地址，僅會員中心用，購物時不收集',
    
    -- 個人資料（會員中心可填寫）
    `birthday` DATE COMMENT '生日，某些行程需要',
    `gender` VARCHAR(10) COMMENT '性別：male男性/female女性/other其他',
    
    -- 時間戳記
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '帳號建立時間',
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最後更新時間'
) COMMENT = '會員/管理員表 - 支援傳統登入 + Firebase Google 登入雙重整合，個人化頭像上傳';

-- ===============================================
-- 建立索引以提升查詢效能
-- ===============================================

-- Firebase UID 索引
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);

-- Role 索引（管理員查詢用）
CREATE INDEX idx_users_role ON users(role);

-- ===============================================
-- 檢查資料表建立結果
-- ===============================================

-- 查看資料表結構
DESCRIBE users;

-- 查看索引
SHOW INDEX FROM users;