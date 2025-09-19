-- --------------------------------------------------------

--
-- 資料表結構 `coupon_types`

CREATE TABLE `coupon_types` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL
)ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

INSERT INTO `coupon_types` (id, name) VALUES
(1, '僅行程'),
(2, '僅票券');

-- --------------------------------------------------------

--
-- 資料表結構 `coupons`
CREATE TABLE coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    title VARCHAR(10) NOT NULL,
    value DECIMAL(10, 2) NOT NULL COMMENT '折扣值：percentage為折扣%數，fixed為折扣金額',
    valid_from DATE NOT NULL COMMENT '優惠券有效期開始日期',
    valid_until DATE NOT NULL COMMENT '優惠券有效期結束日期',
    type_id INT NOT NULL COMMENT '商品類型',
    is_active INT(1) NOT NULL DEFAULT 1,
    intro VARCHAR(200),
    FOREIGN KEY (type_id) REFERENCES coupon_types(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;
-- --------------------------------------------------------

--
-- 資料表結構 `user_coupons`

CREATE TABLE user_coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    coupon_id INT NOT NULL COMMENT '優惠券範本ID',
    used_at DATETIME NULL COMMENT '使用優惠券時間，NULL表示未使用',
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (coupon_id) REFERENCES coupons(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;


-- 過期優惠券先insert到 dodo@example.com

 INSERT INTO `user_coupons` (user_id, coupon_id)VALUES
 (1, 1),
 (1, 2),
 (1, 3),
 (1, 4),
 (1, 5);
