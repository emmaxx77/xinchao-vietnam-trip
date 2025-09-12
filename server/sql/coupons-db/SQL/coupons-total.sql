CREATE DATABASE chaodb;
-- 為什麼還要建資料庫??
-- --------------------------------------------------------

--
-- 資料表結構 `coupons`
CREATE TABLE coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    discount_id TINYINT UNSIGNED NOT NULL COMMENT '1=百分比, 2=固定金額',
    value DECIMAL(10, 2) NOT NULL COMMENT '折扣值：percentage為折扣%數，fixed為折扣金額',
    valid_from DATE NOT NULL COMMENT '優惠券有效期開始日期',
    valid_until DATE NOT NULL COMMENT '優惠券有效期結束日期',
    type_id TINYINT UNSIGNED NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否啟用',
    intro VARCHAR(200),
    -- KEY idx_coupons_active (is_active) 60張而已 用的到????,
    -- KEY idx_coupons_valid_range (valid_from, valid_until) ????,
    FOREIGN KEY (discount_id) REFERENCES coupon_discounts(id),
    FOREIGN KEY (type_id) REFERENCES coupon_types(id),
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

-- --------------------------------------------------------

--
-- 資料表結構 `coupon_discounts`

CREATE TABLE `coupon_discounts` (
    id INT PRIMARY KEY,
    name VARCHAR(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

INSERT INTO `coupon_discounts` (id, name) VALUES
(1, '百分比'), 
(2, '固定金額');

-- --------------------------------------------------------

--
-- 資料表結構 `coupon_types`

CREATE TABLE `coupon_types` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL
)ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

INSERT INTO `coupon_types` (id, name)VALUES
-- (0, '全部') ....1+2就是全部了 謝謝
(1, '僅行程'),
(2, '僅票券');

-- 為什麼要放drop table???
DROP Table user_coupons;

CREATE TABLE user_coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    coupon_id INT NOT NULL COMMENT '優惠券範本ID',
    used_at DATETIME NULL COMMENT '使用優惠券時間，NULL表示未使用',
    valid_from DATE NOT NULL COMMENT '此張用戶券的有效期起（快照）',
    valid_until DATE NOT NULL COMMENT '此張用戶券的有效期迄（快照）',
    -- source_type_id TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1=manual,2=psychology,3=promotion',
    -- admin_user_id INT NOT NULL COMMENT '執行發放的管理員ID',
    -- CONSTRAINT fk_user_coupons_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
    -- CONSTRAINT fk_user_coupons_coupon FOREIGN KEY (coupon_id) REFERENCES coupons (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    -- CONSTRAINT ck_uc_valid_range CHECK (valid_from <= valid_until),  ?? Ben教的外鍵沒有那麼囉嗦喔，要求先拿講義還不看
    -- UNIQUE KEY uk_user_coupon_once (user_id, coupon_id),
    -- KEY idx_user_coupons_user (user_id),
    -- KEY idx_user_coupons_coupon (coupon_id),
    -- KEY idx_uc_valid_range (valid_from, valid_until)
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (coupon_id) REFERENCES coupons(id),
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

-- SHOW WARNINGS  ???


