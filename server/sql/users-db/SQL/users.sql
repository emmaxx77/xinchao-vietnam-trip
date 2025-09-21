use chaodb;

SELECT * FROM `users` WHERE `email` = 'dodo@example.com';

SELECT * FROM `users`;

-- ===============================================
-- Users Table 建立指令 (MySQL)
-- ===============================================
DROP TABLE `users`;

CREATE TABLE `users` (
    `id` int PRIMARY KEY AUTO_INCREMENT COMMENT '用戶唯一識別碼',
    `email` varchar(255) UNIQUE NOT NULL COMMENT '電子郵件，用於登入，必須唯一',
    `password` varchar(255) COMMENT '密碼（應經過加密處理）',
    `role` varchar(20) NOT NULL DEFAULT 'user' COMMENT '用戶角色：user一般會員/admin管理員，支援未來擴展super_admin等',
    `nickname` varchar(50) COMMENT '顯示用暱稱，提升用戶體驗',
    `name` varchar(100) COMMENT '真實姓名，購物時需補完',
    `phone` varchar(20) COMMENT '聯絡電話，購物時需補完',
    `address` text COMMENT '聯絡地址，僅會員中心用，購物時不收集',
    `birthday` date COMMENT '生日，會員中心可填寫，某些行程需要',
    `gender` varchar(10) COMMENT '性別：male男性/female女性/other其他，會員中心可填寫',
    `avatar_url` varchar(255) DEFAULT '/user-img/avatar2.png' COMMENT '頭像檔案路徑',
    `created_at` datetime DEFAULT(CURRENT_TIMESTAMP) COMMENT '帳號建立時間',
    `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最後更新時間'
);

-- ===============================================
-- 插入 10 筆假資料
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
VALUES
    (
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

    ALTER TABLE `users` COMMENT = '會員/管理員表 - 新增頭像功能，支援暱稱顯示、忘記密碼、個人化頭像上傳';

