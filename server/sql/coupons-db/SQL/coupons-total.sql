CREATE DATABASE chaodb;

SELECT DATABASE();

USE chaodb;

DROP TABLE coupons

CREATE TABLE coupons (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '優惠券範本唯一識別碼',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '優惠券代碼，如：WELCOME100、SUMMER2025',
    name VARCHAR(100) NOT NULL COMMENT '優惠券名稱，如：新會員專屬優惠券',
    type TINYINT UNSIGNED NOT NULL COMMENT '1=百分比, 2=固定金額',
    value DECIMAL(10, 2) NOT NULL COMMENT '折扣值：percentage為折扣%數，fixed為折扣金額',
    valid_from DATE NOT NULL COMMENT '優惠券有效期開始日期',
    valid_until DATE NOT NULL COMMENT '優惠券有效期結束日期',
    applicable_to TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '0=全部,1=僅行程,2=僅票券',
    is_active TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否啟用',
    KEY idx_coupons_active (is_active),
    KEY idx_coupons_valid_range (valid_from, valid_until)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '優惠券範本表 - 定義優惠券規則與限制';


CREATE TABLE coupon_types (
    id TINYINT PRIMARY KEY,
    label VARCHAR(20) NOT NULL
);
INSERT INTO coupon_types VALUES (1, '百分比'), (2, '固定金額');


CREATE TABLE applicable_types (
    id TINYINT PRIMARY KEY,
    label VARCHAR(20) NOT NULL
);
INSERT INTO
    applicable_types
VALUES (0, '全部'),
    (1, '僅行程'),
    (2, '僅票券');

DROP Table user_coupons;

CREATE TABLE user_coupons (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用戶優惠券唯一識別碼',
    user_id INT NOT NULL COMMENT '擁有優惠券的用戶ID',
    coupon_id INT NOT NULL COMMENT '優惠券範本ID',
    used_at DATETIME NULL COMMENT '使用優惠券時間，NULL表示未使用',
    valid_from DATE NOT NULL COMMENT '此張用戶券的有效期起（快照）',
    valid_until DATE NOT NULL COMMENT '此張用戶券的有效期迄（快照）',
    source_type_id TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1=manual,2=psychology,3=promotion',
    admin_user_id INT NOT NULL COMMENT '執行發放的管理員ID',
    CONSTRAINT fk_user_coupons_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_user_coupons_coupon FOREIGN KEY (coupon_id) REFERENCES coupons (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT ck_uc_valid_range CHECK (valid_from <= valid_until),
    UNIQUE KEY uk_user_coupon_once (user_id, coupon_id),
    KEY idx_user_coupons_user (user_id),
    KEY idx_user_coupons_coupon (coupon_id),
    KEY idx_uc_valid_range (valid_from, valid_until)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'users×coupons；個券有效期為快照，不受母券後續異動影響';


CREATE TABLE source_types (
  id TINYINT PRIMARY KEY,
  label VARCHAR(20) NOT NULL
);
INSERT INTO source_types VALUES
(1, '人工發放'),
(2, '心理測驗'),
(3, '行銷活動');

SELECT * FROM user_coupons

SHOW WARNINGS


