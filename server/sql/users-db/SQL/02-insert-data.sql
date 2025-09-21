-- ===============================================
-- Xincao Trip Web - 用戶測試資料插入
-- ===============================================
-- 功能：插入測試用戶資料
-- 檔案：02-insert-data.sql
-- 說明：專門負責插入用戶測試資料（按照原本內容整理）
-- 前置：需先執行 01-create-table.sql
-- ===============================================

USE chaodb;

-- ===============================================
-- 插入一般會員測試帳號
-- ===============================================

INSERT INTO
    `users` (
        `email`,
        `password`,
        `nickname`,
        `name`,
        `phone`,
        `address`,
        `birthday`,
        `gender`
    )
VALUES (
        'dodo@example.com',
        '$2a$10$N7PPsL14Y87BqrtVstkdqurzzPISs9qnL67Vi9P.R6M2HVDQKItnm',
        '多多',
        '盧建亨',
        '0912345678',
        '台北市大安區忠孝東路四段100號',
        '1999-01-22',
        '男性'
    ),
    (
        'dodoaaaa@dodosssss.com',
        '2a$10$N7PPsL14Y87BqrtVstkdqurzzPISs9qnL67Vi9P.R6M2HVDQKItnm',
        '超級管理員',
        '多多貓123',
        '0923456789',
        '新北市板橋區中山路一段200號',
        '1999-01-22',
        '男性'
    ),
    (
        'lisa.liu@hotmail.com',
        'lisa123456',
        'Lisa愛旅遊',
        '劉麗莎',
        '0934567890',
        '桃園市中壢區中正路50號',
        '1995-11-08',
        '女性'
    ),
    (
        'kevin.lee@gmail.com',
        'kevin789',
        'Kevin冒險王',
        '李志凱',
        '0945678901',
        '台中市西屯區台灣大道三段300號',
        '1990-04-12',
        '男性'
    ),
    (
        'jenny.huang@gmail.com',
        'jenny2025',
        'Jenny小確幸',
        '黃珍妮',
        '0956789012',
        '台南市中西區民族路150號',
        '1993-09-30',
        '女性'
    ),
    (
        'peter.chang@outlook.com',
        'peter999',
        'Peter背包客',
        '張彼得',
        '0967890123',
        '高雄市前金區中正四路80號',
        '1987-12-05',
        '男性'
    ),
    (
        'sandy.wu@gmail.com',
        'sandy555',
        '小沙',
        '吳淑雅',
        '0978901234',
        '新竹市東區光復路二段120號',
        '1996-06-18',
        'other'
    ),
    (
        'jason.lin@gmail.com',
        'jason777',
        'Jason旅遊達人',
        '林傑森',
        '0989012345',
        '嘉義市西區中山路88號',
        '1991-02-14',
        '男性'
    ),
    (
        'vivian.chen@gmail.com',
        'vivian888',
        'Vivian遊世界',
        '陳薇薇安',
        '0990123456',
        '宜蘭縣羅東鎮中正路66號',
        '1994-08-25',
        '女性'
    ),
    (
        'alex.tsai@gmail.com',
        'alex2024',
        'Alex冒險家',
        '蔡亞歷克斯',
        '0901234567',
        '花蓮縣花蓮市中華路200號',
        '1989-10-03',
        '男性'
    );

-- ===============================================
-- 插入管理員帳號
-- ===============================================
INSERT INTO
    `users` (
        `role`,
        `email`,
        `password`,
        `nickname`,
        `name`,
        `phone`,
        `address`,
        `birthday`,
        `gender`
    )
VALUES (
        'admin',
        'dodo@dodo.com',
        '$2a$10$N7PPsL14Y87BqrtVstkdqurzzPISs9qnL67Vi9P.R6M2HVDQKItnm',
        '超級管理員',
        '多多貓',
        '0923456789',
        '新北市板橋區中山路一段200號',
        '1999-01-22',
        '男性'
    );

-- ===============================================
-- 插入DEMO測試帳號
-- ===============================================
INSERT INTO
    `users` (
        `email`,
        `password`,
        `nickname`,
        `name`,
        `phone`,
        `address`,
        `birthday`,
        `gender`
    )
VALUES (
        'xinchao250920@gmail.com',
        '$2a$10$VQBPMfcvKEl4rZeGYaiQf.j3bcksbg.Om6T9VW4BKDslZ5N/vx/Qq',
        '喬喬',
        '王心喬',
        '0911222444',
        '台北市大安區忠孝東路四段100號',
        '1999-11-11',
        '女性'
    );

-- ===============================================
-- 檢查插入結果
-- ===============================================

-- 查看所有用戶
SELECT * FROM `users`;

-- 查看管理員帳號
SELECT * FROM `users` WHERE `role` = 'admin';

-- 查看所有用戶類型
SELECT
    id,
    email,
    nickname,
    role,
    CASE
        WHEN firebase_uid IS NOT NULL
        AND password IS NOT NULL THEN '雙重登入'
        WHEN firebase_uid IS NOT NULL THEN 'Google專用'
        ELSE '傳統登入'
    END AS login_type,
    created_at
FROM users
ORDER BY created_at DESC;