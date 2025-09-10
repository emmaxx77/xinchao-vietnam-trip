use `chaodb`

-- 行程封面圖片加入最後一筆行程的封面圖
INSERT INTO
    `trip_images` (
        `trip_id`,
        file_name,
        sort_order
    )
VALUES (
        103,
        'trip_107_d250ed4c.png',
        1
    )
    -- 行程封面圖片加入最後一筆行程的封面圖

-- 取總筆數
SELECT COUNT(*) AS total FROM trips

-- 列表篩選全部商品(每頁25筆)
SELECT
    t.id,
    t.name,
    t.info,
    t.price,
    t.duration,
    t.booking_start_at,
    r.name AS region,
    c.name AS city,
    m.name AS main_cate,
    s.name AS sub_cate,
    i.file_name
FROM
    trips AS t
    JOIN regions AS r ON t.region_id = r.id
    JOIN cities AS c ON t.city_id = c.id
    JOIN main_cate AS m ON t.main_cate_id = m.id
    JOIN sub_cate AS s ON t.sub_cate_id = s.id
    LEFT JOIN trip_images AS i ON t.id = i.trip_id
    AND i.sort_order = 1
WHERE
    t.name LIKE '%富國島%'
    OR t.info LIKE '%富國島%'
ORDER BY t.id ASC
LIMIT 25
OFFSET
    0;

-- 詳細頁(基本資料)
SELECT
    t.id,
    t.name,
    r.name AS region,
    c.name AS city,
    m.name AS main_cate,
    s.name AS sub_cate,
    t.info,
    t.price,
    t.duration
FROM
    trips AS t
    JOIN regions AS r ON t.region_id = r.id
    JOIN cities AS c ON t.city_id = c.id
    JOIN main_cate AS m ON t.main_cate_id = m.id
    JOIN sub_cate AS s ON t.sub_cate_id = s.id
WHERE
    t.id = 1;

-- 詳細頁(封面圖片)
SELECT * FROM trip_images WHERE trip_id = 1;

-- 詳細頁(每日排程)
SELECT * FROM trip_schedules WHERE trip_id = 23 ORDER BY day_no ASC;

-- 詳細頁(注意事項)
SELECT * FROM notices WHERE trip_id = 31;

-- 取得地區+城市(sidebar)
SELECT * FROM regions;

SELECT
    r.id AS region_id,
    r.name AS region_name,
    c.id AS city_id,
    c.name AS city_name
FROM cities AS c
    JOIN regions AS r ON region_id = r.id;

-- 篩選用
SELECT
    t.id,
    t.name,
    t.info,
    t.price,
    t.duration,
    t.booking_start_at,
    r.name AS region,
    c.name AS city,
    m.name AS main_cate,
    s.name AS sub_cate,
    i.file_name
FROM
    trips AS t
    JOIN regions AS r ON t.region_id = r.id
    JOIN cities AS c ON t.city_id = c.id
    JOIN main_cate AS m ON t.main_cate_id = m.id
    JOIN sub_cate AS s ON t.sub_cate_id = s.id
    LEFT JOIN trip_images AS i ON t.id = i.trip_id
    AND i.sort_order = 1
WHERE
    -- 篩選地區
    (
        r.id = 1
        OR c.id IN (2, 6, 4)
    )
    -- 篩選主題
    AND (
        m.id IN (1)
        OR s.id IN (1, 3, 13)
    )
    -- 篩選出發日期
    AND booking_start_at >= 2025 -08 -20
    -- 篩選價格
    AND price >= 1500
    AND price <= 5000
ORDER BY t.id ASC
LIMIT 25
OFFSET
    0;

-- 排序用
SELECT
    t.id,
    t.name,
    t.info,
    t.price,
    t.duration,
    t.booking_start_at,
    r.name AS region,
    c.name AS city,
    m.name AS main_cate,
    s.name AS sub_cate,
    i.file_name
FROM
    trips AS t
    JOIN regions AS r ON t.region_id = r.id
    JOIN cities AS c ON t.city_id = c.id
    JOIN main_cate AS m ON t.main_cate_id = m.id
    JOIN sub_cate AS s ON t.sub_cate_id = s.id
    LEFT JOIN trip_images AS i ON t.id = i.trip_id
    AND i.sort_order = 1
    -- ORDER BY t.published_at DESC
    -- ORDER BY t.price ASC
ORDER BY t.price DESC
LIMIT 25
OFFSET
    0;

-- 取該行程或票券的評論加圖片
SELECT r.id, r.user_id, u.nickname, u.avatar_url, r.trip_id, r.rating, r.title, r.content, r.created_at, ri.file_name
FROM
    reviews AS r
    LEFT JOIN users AS u ON r.user_id = u.id
    LEFT JOIN review_images AS ri ON r.id = ri.review_id
WHERE
    trip_id = 31;

SELECT * FROM review_images WHERE review_id = 324;

SELECT * FROM review_images WHERE review_id = 324;

SELECT r.id, r.user_id, u.nickname, u.avatar_url, r.ticket_id, r.rating, r.title, r.content, r.created_at, ri.file_name
FROM
    reviews AS r
    LEFT JOIN users AS u ON r.user_id = u.id
    LEFT JOIN review_images AS ri ON r.id = ri.review_id
WHERE
    ticket_id = 31;

SELECT
    t.id,
    t.name,
    t.price,
    t.duration,
    t.info,
    t.booking_start_at,
    t.views,
    r.name AS region,
    c.name AS city,
    m.name AS main_cate,
    s.name AS sub_cate,
    i.file_name,
    COUNT(re.id) AS review_count,
    IFNULL(AVG(re.rating), 0) AS avg_rating
FROM
    trips AS t
    JOIN regions AS r ON t.region_id = r.id
    JOIN cities AS c ON t.city_id = c.id
    JOIN main_cate AS m ON t.main_cate_id = m.id
    JOIN sub_cate AS s ON t.sub_cate_id = s.id
    LEFT JOIN trip_images AS i ON t.id = i.trip_id
    LEFT JOIN reviews AS re ON t.id = re.trip_id

     SELECT
      t.id,
      t.name,
      t.intro,
      ts.price,
      COUNT(r.id) AS review_count,
      IFNULL(AVG(r.rating), 0) AS avg_rating
    FROM tickets AS t
      LEFT JOIN ticket_specs AS ts ON ts.ticket_id = t.id
      LEFT JOIN reviews AS r ON r.ticket_id = t.id
      GROUP BY t.id
      ORDER BY avg_rating DESC
      LIMIT 10