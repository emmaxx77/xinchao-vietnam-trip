import express from "express";
import multer from "multer";
import mysql from "mysql2/promise";
import connection from "../connect.js";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

// 封面圖+排程圖 storage 合併：用 file.fieldname 判斷要放哪
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === "cover_images") {
      cb(null, "public/uploads/trip_img/cover_images");
    } else if (file.fieldname === "schedule_images") {
      cb(null, "public/uploads/trip_img/schedules");
    }
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + Date.now() + "-" + uuidv4() + ext);
  },
});

const upload = multer({ storage });

/**
 * 搜尋產品函式
 * @param {string} search - 搜尋關鍵詞
 * @param {number} offset - 偏移量（用於分頁）
 * @param {number} limit - 每頁數量
 * @returns {Promise<{items: Array, total: number}>}
 */

// 取得地區+城市(用在sidebar)
router.get("/regions", async (req, res) => {
  try {
    const rsql = `
      SELECT
          r.id AS region_id,
          r.name AS region_name,
          c.id AS city_id,
          c.name AS city_name
      FROM cities AS c
          JOIN regions AS r ON region_id = r.id`;

    let [rows] = await connection.execute(rsql);

    // 轉成巢狀格式
    const regions = [];
    const map = {};

    rows.forEach((row) => {
      const { region_id, region_name, city_id, city_name } = row;

      if (!map[region_id]) {
        map[region_id] = {
          id: region_id,
          name: region_name,
          cities: [],
        };
        regions.push(map[region_id]);
      }

      map[region_id].cities.push({
        id: city_id,
        name: city_name,
      });
    });

    res.status(200).json({
      status: "success",
      data: regions,
      message: "已獲取地區及城市",
    });
  } catch (error) {
    console.log(error);
    const statusCode = error.code ?? 401;
    const statusText = error.status ?? "error";
    const message = error.message ?? "讀取地區和程式錯誤，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// 取得主分類+子分類(用在sidebar)
router.get("/categories", async (req, res) => {
  try {
    const rsql = `
      SELECT
          m.id AS main_cate_id,
          m.name AS main_cate_name,
          s.id AS sub_cate_id,
          s.name AS sub_cate_name
      FROM sub_cate AS s
          JOIN main_cate AS m ON main_cate_id = m.id`;

    let [rows] = await connection.execute(rsql);

    // 轉成巢狀格式
    const mainCate = [];
    const map = {};

    rows.forEach((row) => {
      const { main_cate_id, main_cate_name, sub_cate_id, sub_cate_name } = row;

      if (!map[main_cate_id]) {
        map[main_cate_id] = {
          id: main_cate_id,
          name: main_cate_name,
          subCate: [],
        };
        mainCate.push(map[main_cate_id]);
      }

      map[main_cate_id].subCate.push({
        id: sub_cate_id,
        name: sub_cate_name,
      });
    });

    res.status(200).json({
      status: "success",
      data: mainCate,
      message: "已獲取主分類及子分類",
    });
  } catch (error) {
    console.log(error);
    const statusCode = error.code ?? 401;
    const statusText = error.status ?? "error";
    const message = error.message ?? "讀取主分類及子分類錯誤，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// 獲取所有行程(+分頁+搜尋+地區)
router.get("/", async (req, res) => {
  try {
    // console.log("query params:", req.query);
    // 從 query 拿 page & limit，預設 page=1, limit=24
    // region, city, maincate, subcate做多選
    // 網址類似...?region=1&region=2
    const {
      search = "",
      region,
      city,
      maincate,
      subcate,
      date,
      minprice,
      maxprice,
      page,
      sort,
    } = req.query;

    const pageNum = parseInt(page) || 1;
    let limit = 24;
    const offset = (pageNum - 1) * limit;

    // 組合不同條件下的(AND)
    let andConditions = [];
    let andValues = [];

    // 地區和城市可自由組合多選
    let regionConditions = [];
    let regionValues = [];

    // 主類別和子類別可自由組合多選
    let categoryConditions = [];
    let categoryValues = [];

    if (search) {
      andConditions.push("(t.name LIKE ? OR t.info LIKE ?)");
      andValues.push(`%${search}%`, `%${search}%`);
    }

    // 單選情況下
    // if (region) {
    //   console.log("req.query.region:", region, typeof region);
    //   const regionNum = parseInt(region, 10);
    //   if (!isNaN(regionNum)) {
    //     conditions.push("r.id = ?");
    //     values.push(regionNum);
    //   }
    // }

    if (region) {
      // 判斷是字串(單選)還是陣列(複選)
      const regionArray = Array.isArray(region)
        ? region.map((v) => Number(v))
        : [Number(region)];
      // 將陣列的內容用 ? , ? ,
      regionConditions.push(
        `r.id IN (${regionArray.map(() => "?").join(",")})`
      );
      regionValues.push(...regionArray);
    }

    if (city) {
      // 判斷是字串(單選)還是陣列(複選)
      const cityArray = Array.isArray(city)
        ? city.map((v) => Number(v))
        : [Number(city)];
      // 將陣列的內容用 ? , ? ,
      regionConditions.push(`c.id IN (${cityArray.map(() => "?").join(",")})`);
      regionValues.push(...cityArray);
    }

    if (maincate) {
      // 判斷是字串(單選)還是陣列(複選)
      const maincateArray = Array.isArray(maincate)
        ? maincate.map((v) => Number(v))
        : [Number(maincate)];
      // 將陣列的內容用 ? , ? ,
      categoryConditions.push(
        `m.id IN (${maincateArray.map(() => "?").join(",")})`
      );
      categoryValues.push(...maincateArray);
    }

    if (subcate) {
      // 判斷是字串(單選)還是陣列(複選)
      const subcateArray = Array.isArray(subcate)
        ? subcate.map((v) => Number(v))
        : [Number(subcate)];
      // 將陣列的內容用 ? , ? ,
      categoryConditions.push(
        `s.id IN (${subcateArray.map(() => "?").join(",")})`
      );
      categoryValues.push(...subcateArray);
    }

    if (date) {
      andConditions.push(`booking_start_at <= ? AND booking_end_at >= ?`);
      andValues.push(`${date} 00:00:00`, `${date} 00:00:00`);
    }

    if (minprice) {
      andConditions.push(`price >= ? `);
      andValues.push(`${minprice}`);
    }

    if (maxprice) {
      andConditions.push(`price <= ? `);
      andValues.push(`${maxprice}`);
    }

    // 最後的組合(分不同情況)
    let parts = [];
    let values = [];

    if (regionConditions.length) {
      parts.push("(" + regionConditions.join(" OR ") + ")");
      values.push(...regionValues);
    }

    if (categoryConditions.length) {
      parts.push("(" + categoryConditions.join(" OR ") + ")");
      values.push(...categoryValues);
    }

    if (andConditions.length) {
      parts.push(andConditions.join(" AND "));
      values.push(...andValues);
    }

    // 最後篩選變數組合
    const where = parts.length ? "WHERE " + parts.join(" AND ") : "";

    const sortKey = (sort || "").trim().toLowerCase();
    let orderBy = "ORDER BY t.id ASC";

    // 排序(價格低到高、高到低、最新上架)
    if (sort === "price-asc") {
      orderBy = "ORDER BY t.price ASC";
    } else if (sortKey === "price-desc") {
      orderBy = "ORDER BY t.price DESC";
    } else if (sortKey === "newest") {
      orderBy = "ORDER BY t.published_at DESC";
    } else {
      orderBy = "ORDER BY t.id ASC";
    }

    // 取得分頁(每頁25筆)
    const sql = `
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
      AND i.sort_order = 1
    ${where}
    GROUP BY t.id 
    ${orderBy}
    LIMIT ? OFFSET ?
  `;

    // console.log("SQL:", sql);
    // console.log("Values:", [...values, limit, offset]);

    let [trips] = await connection.execute(sql, [...values, limit, offset]);

    // 取得總筆數(+有篩選情況下的)
    const totalSql = `
      SELECT 
        COUNT(*) AS total 
      FROM
      trips AS t
        JOIN regions AS r ON t.region_id = r.id
        JOIN cities AS c ON t.city_id = c.id
        JOIN main_cate AS m ON t.main_cate_id = m.id
        JOIN sub_cate AS s ON t.sub_cate_id = s.id
        ${where}
      `;

    let [totalTrips] = await connection.execute(totalSql, values);
    const total = totalTrips[0].total;
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      status: "success",
      data: trips,
      pagination: {
        total,
        page: pageNum,
        limit,
        totalPages,
      },
      message: "已獲取所有行程",
    });
  } catch (error) {
    console.log(error);
    console.error("DB Error:", error);

    // 預設 http 狀態碼
    let statusCode = 500;

    const statusText = error.status ?? "error";
    const message = error.message ?? "讀取所有行程錯誤，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// 熱門行程 top10
router.get("/hot", async (req, res) => {
  try {
    const sqlHot = `
    SELECT
      t.id,
      t.name as name,
      r.name as region,
      c.name as city,
      s.name as subCate,
      t.info,
      t.price,
      t.duration,
      i.file_name,
      COUNT(re.id) AS review_count,
      IFNULL(AVG(re.rating), 0) AS avg_rating
    FROM trips AS t
      LEFT JOIN cities AS c ON t.city_id = c.id
      LEFT JOIN regions AS r ON t.region_id = r.id
      LEFT JOIN sub_cate AS s ON s.id = t.sub_cate_id
      LEFT JOIN trip_images AS i ON t.id = i.trip_id
      LEFT JOIN reviews AS re ON re.trip_id = t.id
      AND i.sort_order = 1
      GROUP BY t.id
      ORDER BY avg_rating DESC
      LIMIT 10`;

    let [hotTrip] = await connection.execute(sqlHot);

    res.status(200).json({
      status: "success",
      data: hotTrip,
      message: "已獲取熱門排行前十行程",
    });
  } catch (error) {
    console.log(error);
    const statusCode = error.code ?? 401;
    const statusText = error.status ?? "error";
    const message = error.message ?? "讀取熱門排行前十行程，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// 獲取單一行程
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;

    // 獲取單一行程基本資料
    const sqlTrips = `
      SELECT
          t.id,
          t.name,
          t.region_id,
          t.city_id,
          t.main_cate_id,
          t.sub_cate_id,
          r.name AS region,
          c.name AS city,
          m.name AS main_cate,
          s.name AS sub_cate,
          t.info,
          t.price,
          t.duration,
          t.stock,
          t.booking_start_at,
          t.booking_end_at,
          t.published_at
      FROM
          trips AS t
          JOIN regions AS r ON t.region_id = r.id
          JOIN cities AS c ON t.city_id = c.id
          JOIN main_cate AS m ON t.main_cate_id = m.id
          JOIN sub_cate AS s ON t.sub_cate_id = s.id
      WHERE
          t.id = ?
    `;

    let trip = await connection.execute(sqlTrips, [id]).then(([result]) => {
      return result[0];
    });

    // 檢查是否有此行程
    if (!trip) {
      const err = new Error("找不到行程");
      err.code = 404;
      err.status = "fail";
      throw err;
    }

    // 獲取單一行程封面圖片(用來輪播)
    const sqlImg = `SELECT * FROM trip_images WHERE trip_id = ?`;
    let tripImg = await connection.execute(sqlImg, [id]).then(([result]) => {
      return result;
    });

    // 獲取單一行程每日安排(放在行程內容的元件)
    const sqlSchedule = `SELECT * FROM trip_schedules WHERE trip_id = ? ORDER BY day_no ASC, id ASC`;
    let tripSchedule = await connection
      .execute(sqlSchedule, [id])
      .then(([result]) => {
        return result;
      });

    // 詳細頁(注意事項)
    const sqlNotices = `SELECT * FROM notices WHERE trip_id = ?`;
    let tripNotices = await connection
      .execute(sqlNotices, [id])
      .then(([result]) => {
        return result;
      });

    // 該行程評論
    const sqlReviews = `
      SELECT r.id, r.user_id, u.nickname, u.avatar_url, r.trip_id, r.rating, r.title, r.content, r.created_at, ri.file_name
        FROM
            reviews AS r
            LEFT JOIN users AS u ON r.user_id = u.id
            LEFT JOIN review_images AS ri ON r.id = ri.review_id
        WHERE
            trip_id = ?`;
    let tripReviews = await connection
      .execute(sqlReviews, [id])
      .then(([result]) => {
        return result;
      });

    res.status(200).json({
      status: "success",
      data: trip,
      tripImg,
      tripSchedule,
      tripNotices,
      tripReviews,
      message: "已獲取該行程基本資訊、封面圖、每日排程及相關評論",
    });
  } catch (error) {
    console.log(error);
    const statusCode = error.code ?? 401;
    const statusText = error.status ?? "error";
    const message = error.message ?? "讀取單一行程錯誤，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

/* 後台用API */
// 新增行程
router.post(
  "/",
  upload.fields([
    { name: "cover_images", maxCount: 10 },
    { name: "schedule_images", maxCount: 20 },
  ]),
  async (req, res) => {
    try {
      console.log("req.body:", req.body);
      console.log("req.files:", req.files);
      console.log("封面圖:", req.files["cover_images"]);
      console.log("行程圖:", req.files["schedule_images"]);

      // schdules, notices 為物件陣列
      const {
        name,
        main_cate_id,
        sub_cate_id,
        region_id,
        city_id,
        info,
        price,
        stock,
        duration,
        booking_start_at,
        booking_end_at,
        published_at,
      } = req.body;

      const files = req.files;

      // 存行程內容
      const sqlTrip =
        "INSERT INTO `trips` (name, main_cate_id,sub_cate_id, region_id,city_id, info, price, stock, duration, booking_start_at, booking_end_at ,published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

      const tripParams = [
        name,
        main_cate_id,
        sub_cate_id,
        region_id,
        city_id,
        info,
        price,
        stock,
        duration,
        booking_start_at,
        booking_end_at,
        published_at,
      ];

      const [tripResult] = await connection.execute(sqlTrip, tripParams);

      // 取trip_id
      const tripId = tripResult.insertId;

      // 存行程封面圖
      const imageIds = [];

      for (let i = 0; i < req.files["cover_images"].length; i++) {
        const [imgResult] = await connection.execute(
          "INSERT INTO trip_images (trip_id, file_name, sort_order) VALUES (?, ?, ?)",
          [tripId, req.files["cover_images"][i].filename, i + 1]
        );
        imageIds.push(imgResult.insertId);
      }

      // 存行程schedules
      let schedules = [];
      if (req.body.schedules) {
        schedules = JSON.parse(req.body.schedules);
      }

      const scheduleFiles = req.files["schedule_images"] || [];

      if (Array.isArray(schedules)) {
        for (let i = 0; i < schedules.length; i++) {
          const s = schedules[i];
          const file = scheduleFiles[i] || null;

          await connection.execute(
            "INSERT INTO trip_schedules (trip_id, day_no, start_time, end_time, subtitle, icon_type, description, file_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [
              tripId,
              s.day_no,
              s.start_time,
              s.end_time,
              s.subtitle,
              s.icon_type,
              s.description,
              file ? "/uploads/trip_img/schedules/" + file.filename : null,
            ]
          );
        }
      }

      // 存行程notices

      let notices = [];
      if (req.body.notices) {
        notices = JSON.parse(req.body.notices);
      }
      if (Array.isArray(notices)) {
        for (let i = 0; i < notices.length; i++) {
          const n = notices[i];
          await connection.execute(
            "INSERT INTO notices (trip_id, text, sort_order) VALUES (?, ?, ?)",
            [tripId, n.text, i + 1]
          );
        }
      }

      return res.status(200).json({
        status: "success",
        data: tripResult,
        tripId,
        imageIds,
        schedules,
        notices,
        message: "已新增行程",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        status: "error",
        message: error.code || "新增行程失敗，請洽管理人員",
      });
    }
  }
);

// 更新行程
router.put(
  "/:id",
  upload.fields([
    { name: "cover_images", maxCount: 10 },
    { name: "schedule_images", maxCount: 20 },
  ]),
  async (req, res) => {
    const tripId = req.params.id;

    try {
      console.log("更新 req.body:", req.body);
      console.log("更新 req.files:", req.files);

      const {
        name,
        main_cate_id,
        sub_cate_id,
        region_id,
        city_id,
        info,
        price,
        stock,
        duration,
        booking_start_at,
        booking_end_at,
        published_at,
      } = req.body;

      // 更新 trips 主表
      const sqlTrip = `
        UPDATE trips 
        SET name=?, main_cate_id=?, sub_cate_id=?, region_id=?, city_id=?, info=?, price=?, stock=?, duration=?, booking_start_at=?, booking_end_at=?, published_at=? 
        WHERE id=?`;

      await connection.execute(sqlTrip, [
        name,
        main_cate_id,
        sub_cate_id,
        region_id,
        city_id,
        info,
        price,
        stock,
        duration,
        booking_start_at,
        booking_end_at,
        published_at,
        tripId,
      ]);

      // 處理封面圖（全部刪掉再新增）
      if (req.files["cover_images"]) {
        await connection.execute(`DELETE FROM trip_images WHERE trip_id=?`, [
          tripId,
        ]);

        for (let i = 0; i < req.files["cover_images"].length; i++) {
          await connection.execute(
            "INSERT INTO trip_images (trip_id, file_name, sort_order) VALUES (?, ?, ?)",
            [tripId, req.files["cover_images"][i].filename, i + 1]
          );
        }
      }

      // 處理 schedules
      let schedules = [];
      if (req.body.schedules) {
        schedules = JSON.parse(req.body.schedules);
      }
      await connection.execute(`DELETE FROM trip_schedules WHERE trip_id=?`, [
        tripId,
      ]);

      const scheduleFiles = req.files["schedule_images"] || [];
      if (Array.isArray(schedules)) {
        for (let i = 0; i < schedules.length; i++) {
          const s = schedules[i];
          const file = scheduleFiles[i] || null;

          // 如果沒有新檔，就沿用前端送過來的 exist_file
          const filePath = file
            ? "/uploads/trip_img/schedules/" + file.filename
            : s.exist_file || null;

          await connection.execute(
            "INSERT INTO trip_schedules (trip_id, day_no, start_time, end_time, subtitle, icon_type, description, file_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [
              tripId,
              s.day_no,
              s.start_time,
              s.end_time,
              s.subtitle,
              s.icon_type,
              s.description,
              filePath,
            ]
          );
        }
      }

      // 處理 notices
      let notices = [];
      if (req.body.notices) {
        notices = JSON.parse(req.body.notices);
      }
      await connection.execute(`DELETE FROM notices WHERE trip_id=?`, [tripId]);

      if (Array.isArray(notices)) {
        for (let i = 0; i < notices.length; i++) {
          const n = notices[i];
          await connection.execute(
            "INSERT INTO notices (trip_id, text, sort_order) VALUES (?, ?, ?)",
            [tripId, n.text, i + 1]
          );
        }
      }

      return res.status(200).json({
        status: "success",
        message: "已更新行程",
        tripId,
        schedules,
        notices,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        status: "error",
        message: error.code || "更新行程失敗，請洽管理人員",
      });
    }
  }
);

// 刪除(不含刪除本機資料夾的圖片)
router.delete("/:id", async (req, res) => {
  const tripId = req.params.id;

  try {
    // 1. 先確認行程是否存在
    const [rows] = await connection.execute(
      "SELECT id FROM trips WHERE id = ?",
      [tripId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ status: "error", message: "找不到此行程" });
    }

    // 2. 刪除封面圖片記錄 (trip_images)
    await connection.execute("DELETE FROM trip_images WHERE trip_id = ?", [
      tripId,
    ]);

    // 3. 刪除行程排程 (trip_schedules)
    await connection.execute("DELETE FROM trip_schedules WHERE trip_id = ?", [
      tripId,
    ]);

    // 4. 刪除注意事項 (notices)
    await connection.execute("DELETE FROM notices WHERE trip_id = ?", [tripId]);

    // 5. 刪除主表 trips
    await connection.execute("DELETE FROM trips WHERE id = ?", [tripId]);

    return res.status(200).json({
      status: "success",
      message: `行程 #${tripId} 已刪除`,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: error.code || "刪除行程失敗，請洽管理人員",
    });
  }
});

export default router;
