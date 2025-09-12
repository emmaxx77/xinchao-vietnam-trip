INSERT INTO user_coupons (user_id, coupon_id, used_at, valid_from, valid_until, source_type_id, admin_user_id) VALUES
(1,  1, NULL, '2025-08-31', '2025-09-10', 3, 1),
(2,  3, NULL, '2025-09-07', '2025-09-14', 2, 1),
(3,  5, NULL, '2025-09-05', '2025-09-19', 1, 1),
(4,  7, NULL, '2025-09-10', '2025-09-24', 3, 1),
(5,  9, NULL, '2025-09-12', '2025-09-26', 2, 1),
(6, 11, NULL, '2025-09-01', '2025-09-30', 1, 1),
(7, 13, NULL, '2025-09-08', '2025-10-08', 3, 1),
(8, 15, NULL, '2025-09-15', '2025-10-15', 2, 1),
(9, 17, NULL, '2025-09-20', '2025-10-20', 1, 1),
(10,19, NULL, '2025-09-25', '2025-10-25', 3, 1);




INSERT INTO user_coupons
(user_id, coupon_id, used_at, valid_from, valid_until, source_type_id, admin_user_id)
VALUES
(1, 54, NULL, '2025-04-10', '2025-07-10', 3, 1);

UPDATE user_coupons
SET used_at = NULL,
    valid_from = '2025-04-10',
    valid_until = '2025-07-10',
    source_type_id = 3,
    admin_user_id = 1
WHERE user_id = 1 AND coupon_id = 54;


UPDATE user_coupons
SET used_at = '2025-09-02 00:00:00'
WHERE user_id = 1 AND coupon_id = 74;

SELECT * FROM user_coupons;

ALTER TABLE user_coupons
  ADD COLUMN snap_code          VARCHAR(50)  NULL,
  ADD COLUMN snap_name          VARCHAR(100) NULL,
  ADD COLUMN snap_type          TINYINT      NULL,   -- 1=百分比,2=金額
  ADD COLUMN snap_value         DECIMAL(10,2) NULL,
  ADD COLUMN snap_applicable_to TINYINT      NULL;   -- 1=行程,2=票券


ALTER TABLE user_coupons
  ADD COLUMN deleted_at DATETIME NULL COMMENT '軟刪除時間';

SELECT * FROM user_coupons
UPDATE coupons SET is_active = 0 WHERE id IN (...);

