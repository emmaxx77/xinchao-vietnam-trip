# Users DB - 用戶資料庫說明

## 概述

用戶資料庫模組，支援傳統登入和 Firebase Google 登入雙重整合。

## 檔案結構

```
users-db/
├── SQL/
│   ├── 01-create-table.sql    # 建立用戶資料表
│   ├── 02-insert-data.sql     # 插入測試資料
│   ├── users.sql              # 原始檔案（保留）
│   └── firebase-integration.sql # Firebase 整合（保留）
└── README.md                   # 本檔案
```

## 快速開始(懶人包)

### 1. 使用 XAMPP phpMyAdmin (推薦)

1. 啟動 XAMPP，確保 Apache 和 MySQL 服務運行
2. 開啟瀏覽器，前往 `http://localhost/phpmyadmin`
3. 選擇或建立 `chaodb` 資料庫
4. 點擊「SQL」分頁
5. 依序執行以下檔案：
   - 先執行 `01-create-table.sql` 內容
   - 再執行 `02-insert-data.sql` 內容

### 2. 使用 XAMPP 命令列

```bash
# 進入 XAMPP MySQL 目錄 (Windows)
cd C:\xampp\mysql\bin

# 1. 建立資料表結構
mysql -u xin -p chaodb < 01-create-table.sql
# 密碼：a12345

# 2. 插入測試資料
mysql -u xin -p chaodb < 02-insert-data.sql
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
   - `01-create-table.sql`
   - `02-insert-data.sql`

## 資料表結構

### Users Table

| 欄位           | 類型                | 說明                 |
| -------------- | ------------------- | -------------------- |
| `id`           | INT PK              | 用戶唯一識別碼       |
| `email`        | VARCHAR(255) UNIQUE | 登入用電子郵件       |
| `password`     | VARCHAR(255) NULL   | bcrypt 加密密碼      |
| `firebase_uid` | VARCHAR(255) NULL   | Google 登入識別碼    |
| `role`         | VARCHAR(20)         | 用戶角色：user/admin |
| `nickname`     | VARCHAR(50)         | 顯示暱稱             |
| `avatar_url`   | VARCHAR(255)        | 頭像路徑             |
| `name`         | VARCHAR(100)        | 真實姓名             |
| `phone`        | VARCHAR(20)         | 聯絡電話             |
| `address`      | TEXT                | 聯絡地址             |
| `birthday`     | DATE                | 生日                 |
| `gender`       | VARCHAR(10)         | 性別                 |
| `created_at`   | DATETIME            | 建立時間             |
| `updated_at`   | DATETIME            | 更新時間             |

## 測試帳號

### 管理員帳號

- **Email**: `dodo@dodo.com`
- **密碼**: `a12345`
- **角色**: admin

### 一般用戶帳號

- **Email**: `dodo@example.com`
- **密碼**: `a12345`
- **角色**: user

## 🎯 登入方式支援

### 1. 傳統登入

- 有 `email` + `password`
- `firebase_uid` 為 NULL

### 2. Google 專用登入

- 有 `email` + `firebase_uid`
- `password` 為 NULL

### 3. 雙重登入

- 有 `email` + `password` + `firebase_uid`
- 可同時支援兩種登入方式

## 常用查詢

### 查看所有用戶類型

```sql
SELECT
    id, email, nickname, role,
    CASE
        WHEN firebase_uid IS NOT NULL AND password IS NOT NULL THEN '雙重登入'
        WHEN firebase_uid IS NOT NULL THEN 'Google專用'
        ELSE '傳統登入'
    END AS login_type,
    created_at
FROM users
ORDER BY created_at DESC;
```

### 查看管理員帳號

```sql
SELECT * FROM users WHERE role = 'admin';
```

## 注意事項

1. **密碼安全**:

   - 生產環境請修改預設密碼
   - 所有密碼都應使用 bcrypt 加密

2. **Firebase 整合**:

   - `firebase_uid` 用於 Google 登入
   - 需配合前端 Firebase SDK

3. **索引優化**:
   - `email` 有唯一索引
   - `firebase_uid` 有一般索引
   - `role` 有一般索引

## 相關檔案

- **前端認證**: `client/hooks/use-auth.js`
- **後端 API**: `server/routes/users.js`
- **Firebase 設定**: `client/lib/firebase.js`
