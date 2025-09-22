import express from "express";
import multer from "multer";
import mysql from "mysql2/promise";
import connection from "../connect.js";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/ticket_img");
  },
  //圖片上傳檔名設定
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, "tk_" + Date.now() + "_" + uuidv4() + ext);
  },
});

const upload = multer({ storage: storage }); // 圖片存到伺服器硬碟
const router = express.Router();

/**
 * 搜尋產品函式
 * @param {string} search - 搜尋關鍵詞
 * @param {number} offset - 偏移量（用於分頁）
 * @param {number} limit - 每頁數量
 * @returns {Promise<{items: Array, total: number}>}
 */

// 取得地區+城市 (sidebar渲染)
router.get("/regions", async (req, res) => {
  try {
    const sqlRegion = `
      SELECT
          c.id AS city_id,
          c.name AS city_name,
          r.id AS region_id,
          r.name AS region_name
      FROM cities AS c
          JOIN regions AS r ON c.region_id = r.id`;

    let [rows] = await connection.execute(sqlRegion);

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

// 取得活動類型(渲染用)
router.get("/types", async (req, res) => {
  try {
    const sqlType = `
      SELECT
          ty.id AS type_id,
          ty.name AS type_name,
          a.id AS act_id,
          a.name AS act_name
      FROM acts AS a
          JOIN types AS ty ON a.type_id = ty.id`;

    let [rows] = await connection.execute(sqlType);

    // 轉成巢狀格式
    const types = [];
    const map = {};

    rows.forEach((row) => {
      const { type_id, type_name, act_id, act_name } = row;

      if (!map[type_id]) {
        map[type_id] = {
          id: type_id,
          name: type_name,
          acts: [],
        };
        types.push(map[type_id]);
      }

      map[type_id].acts.push({
        id: act_id,
        name: act_name,
      });
    });

    res.status(200).json({
      status: "success",
      data: types,
      message: "已獲取類型及活動",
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

//-----------------------------------------------------
// 票券目錄頁:獲取所有票券+分頁+搜尋(圖片、價格每個票券取一)
//-----------------------------------------------------
router.get("/", async (req, res) => {
  try {
    // 從 query 拿 page & limit，預設 page=1, limit=24
    const { search = "", city, act, page = 1 } = req.query; //篩選按鈕
    const pageNum = parseInt(page) || 1;
    const limit = 24;
    const offset = (pageNum - 1) * limit;
    const priceRange = req.query.price?.split("-").map(Number);
    const sort = req.query.sort;
    let orderBy = "t.id ASC";
    const cityIds = city
      ? city
          .split(",")
          .map((id) => parseInt(id))
          .filter(Boolean)
      : [];

    const actIds = act
      ? act
          .split(",")
          .map((id) => parseInt(id))
          .filter(Boolean)
      : [];

    let conditions = [];
    let values = [];

    // searchbar關鍵字搜尋（跨表）
    if (search) {
      conditions.push(`
        (t.name LIKE ? 
        OR t.intro LIKE ? 
        OR r.name LIKE ? 
        OR c.name LIKE ? 
        OR ty.name LIKE ? 
        OR a.name LIKE ?)
      `);
      values.push(
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`
      );
    }
    // sidebar的 city 篩選按鈕
    if (cityIds.length > 0) {
      const placeholders = cityIds.map(() => "?").join(", ");
      conditions.push(`t.city_id IN (${placeholders})`);
      values.push(...cityIds);
    }

    // sidebar的 act 篩選按鈕
    if (actIds.length > 0) {
      const placeholders = actIds.map(() => "?").join(", ");
      conditions.push(`t.act_id IN (${placeholders})`);
      values.push(...actIds);
    }

    // sidebar的 預算篩選
    if (priceRange && priceRange.length === 2) {
      const [minPrice, maxPrice] = priceRange;
      conditions.push("s.price BETWEEN ? AND ?");
      values.push(minPrice, maxPrice);
    }

    // 如果有搜尋關鍵字再放到Sql，沒有就空字串
    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // navbar排序功能按鈕
    if (sort === "newest") orderBy = "t.published_at DESC";
    if (sort === "price-asc") orderBy = "s.price ASC";
    if (sort === "price-desc") orderBy = "s.price DESC";

    console.log("cityIds:", cityIds);
    console.log("SQL values before LIMIT/OFFSET:", [...values, limit, offset]);

    const sql = `
      SELECT 
            t.*,
            r.name AS region_name,
            c.name AS city_name,
            ty.name AS type_name,
            a.name AS act_name,
            i.path AS img_path,
            i.text AS img_text,
            s.text AS spec_text,
            s.price AS price,
            COUNT(re.id) AS review_count,
            IFNULL(AVG(re.rating), 0) AS avg_rating 
        FROM tickets t
        JOIN regions r ON t.region_id = r.id
        JOIN cities c ON t.city_id = c.id
        JOIN types ty ON t.type_id = ty.id
        JOIN acts a ON t.act_id = a.id
        LEFT JOIN (
            SELECT ticket_id, path, text
            FROM ticket_images
            WHERE id IN (SELECT MIN(id) FROM ticket_images GROUP BY ticket_id)
        ) i ON i.ticket_id = t.id
        LEFT JOIN (
            SELECT ticket_id, text, price
            FROM ticket_specs
            WHERE id IN (SELECT MIN(id) FROM ticket_specs GROUP BY ticket_id)
        ) s ON s.ticket_id = t.id
        LEFT JOIN reviews AS re ON t.id = re.ticket_id
        ${whereClause}
        GROUP BY t.id
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
    `;

    let [tickets] = await connection.execute(sql, [...values, limit, offset]);

    // 取得總筆數 ${where}
    const totalSql = `
      SELECT COUNT(t.id) AS total 
      FROM tickets t
      JOIN regions r ON t.region_id = r.id
      JOIN cities c ON t.city_id = c.id
      JOIN types ty ON t.type_id = ty.id
      JOIN acts a ON t.act_id = a.id
      LEFT JOIN (
    SELECT ticket_id, price
      FROM ticket_specs
      WHERE id IN (SELECT MIN(id) FROM ticket_specs GROUP BY ticket_id)
    ) s ON s.ticket_id = t.id
      ${whereClause}`;

    let [totalTickets] = await connection.execute(totalSql, values);
    const total = totalTickets[0].total;
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      status: "success",
      data: tickets,
      pagination: {
        total,
        page: pageNum,
        limit,
        totalPages,
      },
      message: "已獲取所有票券",
    });
  } catch (error) {
    console.error("Error fetching tickets list:", error);
    const statusCode = typeof error.code === "number" ? error.code : 500;
    const message = error.message || "讀取所有票券錯誤，請洽管理人員";

    res.status(statusCode).json({
      status: "error",
      message,
    });
  }
});
//-----------------------------------------------------
// 票券加入購物車
//-----------------------------------------------------
// ===1.驗證票券商品有無數規格、是否下架、庫存
async function validateCartItem(item) {
  try {
    const { id, quantity, specId } = item;

    const sqlTicketCart = `
      SELECT t.id, t.name, t.stock, t.is_valid,
             ts.id as spec_id, ts.text as spec_name, ts.price as spec_price,
             r.name as region_name, c.name as city_name,
             ti.path as image_path
      FROM tickets AS t
      LEFT JOIN ticket_specs AS ts ON t.id = ts.ticket_id AND ts.id = ?
      LEFT JOIN regions r ON t.region_id = r.id
      LEFT JOIN cities c ON t.city_id = c.id
      LEFT JOIN (
        SELECT ticket_id, path 
        FROM ticket_images 
        WHERE id IN (SELECT MIN(id) FROM ticket_images GROUP BY ticket_id)
      ) ti ON ti.ticket_id = t.id
      WHERE t.id = ? AND t.is_valid = 1
    `;

    const [tickets] = await connection.execute(sqlTicketCart, [specId, id]);

    if (tickets.length === 0) {
      return {
        valid: false,
        error: "商品不存在或已下架",
        item: item,
      };
    }

    const ticket = tickets[0];

    // 檢查庫存
    if (ticket.stock < quantity) {
      return {
        valid: false,
        error: `庫存不足，僅剩 ${ticket.stock} 張`,
        item: item,
        availableStock: ticket.stock,
      };
    }

    // 檢查規格
    if (!ticket.spec_id) {
      return {
        valid: false,
        error: "選擇的票券規格不存在",
        item: item,
      };
    }

    return {
      valid: true,
      item: {
        ...item,
        name: ticket.name,
        specText: ticket.spec_name,
        currentPrice: ticket.spec_price,
        availableStock: ticket.stock,
        image: ticket.image_path
          ? `/ticket_img/${ticket.image_path}`
          : "/cart_img/cart_01.jpg",
        location: `${ticket.region_name || ""} ${
          ticket.city_name || ""
        }`.trim(),
        type: "ticket", // 確保類型正確
      },
    };
  } catch (error) {
    console.error("驗證商品時發生錯誤:", error);
    return {
      valid: false,
      error: "系統錯誤，請稍後再試",
      item: item,
    };
  }
}

// ===2.新增商品到購物車API(localStorage)
router.post("/cart", express.json(), async (req, res) => {
  if (!req.body) {
    return res.status(400).json({
      status: "error",
      message: "需要 Content-Type: application/json",
    });
  }

  const { ticketId, specId, quantity, currentQuantity = 0 } = req.body;

  if (!ticketId || !specId || !quantity) {
    return res.status(400).json({
      status: "error",
      message: "缺少必要欄位（ticketId, specId, quantity）",
    });
  }
  try {
    // 驗證每個商品
    const validation = await validateCartItem({
      id: ticketId,
      specId,
      quantity,
    });
    if (!validation.valid) {
      return res
        .status(400)
        .json({ status: "error", message: validation.error });
    }

    // 商品驗證有效成功後存到 localStorage
    res.json({
      status: "success",
      message: "商品可以加入購物車",
      item: validation.item,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "伺服器錯誤" });
  }
});

// 熱門票券 top10
router.get("/hot", async (req, res) => {
  try {
    const sqlHot = `
    SELECT
      t.id,
      t.name as name,
      r.name as region,
      c.name as city,
      a.name as act,
      t.intro,
      ts.price,
      (
        SELECT ti.path
        FROM ticket_images ti 
        WHERE ti.ticket_id = t.id
        LIMIT 1
      ) AS path,
      COUNT(re.id) AS review_count,
      IFNULL(AVG(re.rating), 0) AS avg_rating
    FROM tickets AS t
      LEFT JOIN cities AS c ON t.city_id = c.id
      LEFT JOIN regions AS r ON t.region_id = r.id
      LEFT JOIN acts AS a ON t.act_id = a.id
      LEFT JOIN ticket_specs AS ts ON ts.ticket_id = t.id
      LEFT JOIN reviews AS re ON re.ticket_id = t.id
      GROUP BY t.id
      ORDER BY avg_rating DESC
      LIMIT 10`;

    let [hotTicket] = await connection.execute(sqlHot);

    res.status(200).json({
      status: "success",
      data: hotTicket,
      message: "已獲取熱門排行前十票券",
    });
  } catch (error) {
    console.log(error);
    const statusCode = error.code ?? 401;
    const statusText = error.status ?? "error";
    const message = error.message ?? "讀取熱門排行前十票券，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

//-----------------------------------------------------
// 票券詳細頁:獲取單一行程(圖片、規格、價格取全部)
//-----------------------------------------------------
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const sqlTicket = `
      SELECT
          t.*,
          r.name AS region_name,
          c.name AS city_name,
          ty.name AS type_name,
          a.name AS act_name
        FROM tickets t
        JOIN regions r ON t.region_id = r.id
        JOIN cities c ON t.city_id = c.id
        JOIN types ty ON t.type_id = ty.id
        JOIN acts a ON t.act_id = a.id
        WHERE t.id = ?
    `;

    //再取出這單一票券的所有圖片、所有規格、所有亮點、所有注意事項
    const sqlImg = `SELECT * FROM ticket_images WHERE ticket_id = ?`;
    const sqlSpec = `SELECT * FROM ticket_specs WHERE ticket_id = ?`;
    const sqlPoint = `SELECT * FROM ticket_points WHERE ticket_id = ?`;
    const sqlNotice = `SELECT * FROM ticket_notices WHERE ticket_id = ?`;

    const [[ticket], [images], [specs], [points], [notices]] =
      await Promise.all([
        connection.execute(sqlTicket, [id]),
        connection.execute(sqlImg, [id]),
        connection.execute(sqlSpec, [id]),
        connection.execute(sqlPoint, [id]),
        connection.execute(sqlNotice, [id]),
      ]);

    // 檢查是否有此票券
    if (ticket.length === 0) {
      const err = new Error("找不到票券");
      err.code = 404;
      err.status = "fail";
      throw err;
    }

    // 該票券評論
    const sqlReviews = `
      SELECT r.id, r.user_id, u.nickname, u.avatar_url, r.ticket_id, r.rating, r.title, r.content, r.created_at, ri.file_name
        FROM
            reviews AS r
            LEFT JOIN users AS u ON r.user_id = u.id
            LEFT JOIN review_images AS ri ON r.id = ri.review_id
        WHERE
            ticket_id = ?`;
    let ticketReviews = await connection
      .execute(sqlReviews, [id])
      .then(([result]) => {
        return result;
      });

    res.status(200).json({
      status: "success",
      data: {
        ...ticket[0],
        images,
        specs,
        points,
        notices,
      },
      ticketReviews,
      message: "已獲取該票券詳細資訊",
    });
  } catch (error) {
    console.error(`Error fetching ticket with id ${req.params.id}:`, error);
    const statusCode = error.code === 404 ? 404 : 500;
    const message = error.message || "讀取票券詳細資訊錯誤，請洽管理人員";

    res.status(statusCode).json({
      status: "error",
      message,
    });
  }
});

//-----------------------------------------------------
// 新增票券(admin)
//-----------------------------------------------------
router.post("/", upload.array("images", 15), async (req, res) => {
  try {
    // 從admin表單中取得新增的票券資料
    const {
      name,
      stock,
      region_id,
      city_id,
      type_id,
      act_id,
      intro,
      published_at,
      unpublished_at,
    } = req.body;
    // console.log({  });  // 驗證

    // JSON陣列的資料傳換成物件
    const points = JSON.parse(req.body.points || "[]");
    const specs = JSON.parse(req.body.specs || "[]");
    const notices = JSON.parse(req.body.notices || "[]");
    const imageText = JSON.parse(req.body.images || "[]");
    const files = req.files;

    // 檢查必填欄位
    if (
      !name ||
      !stock ||
      !region_id ||
      !city_id ||
      !type_id ||
      !act_id ||
      !intro
    ) {
      const err = new Error("請填寫完整票券資訊");
      err.code = 400;
      err.status = "fail";
      throw err;
    }

    // INSERT 'tickets'資料
    const sqlTickets = `INSERT INTO tickets (name, stock, region_id, city_id, type_id, act_id, published_at, unpublished_at, intro) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`;

    const [ticketResult] = await connection.execute(sqlTickets, [
      name,
      stock,
      region_id,
      city_id,
      type_id,
      act_id,
      published_at || null,
      unpublished_at || null,
      intro,
    ]);
    // 此次新增票券的id
    const ticketId = ticketResult.insertId;

    //INSERT 亮點
    if (points && points.length > 0) {
      const sqlPoints = `INSERT INTO ticket_points (text, ticket_id) VALUES ?`;
      const pointValues = points.map((point) => [point.text, ticketId]);
      await connection.query(sqlPoints, [pointValues]);
    }

    //INSERT 規格
    if (specs && specs.length > 0) {
      const sqlSpecs = `INSERT INTO ticket_specs (text, price, ticket_id) VALUES ?`;
      const specValues = specs.map((spec) => [spec.text, spec.price, ticketId]);
      await connection.query(sqlSpecs, [specValues]);
    }

    //INSERT 注意事項
    if (notices && notices.length > 0) {
      const sqlNotices = `INSERT INTO ticket_notices (text, ticket_id) VALUES ?`;
      const noticeValues = notices.map((notice) => [notice.text, ticketId]);
      await connection.query(sqlNotices, [noticeValues]);
    }

    //INSERT 圖片
    if (files && files.length > 0) {
      const sqlImgs = `INSERT INTO ticket_images (path, text, ticket_id) VALUES ?`;
      const imageValues = files.map((file, i) => {
        // 從 imageText 取對應的圖片描述，沒有則為 null
        const text = imageText[i]?.text || null;
        return [file.filename, text, ticketId];
      });
      await connection.query(sqlImgs, [imageValues]);
    }

    res.status(201).json({
      // 201代表「已建立新資料」
      status: "success",
      data: { ticketId: ticketId },
      message: "新增票券成功",
    });
  } catch (error) {
    console.log(error);

    // 設定預設值，防止系統崩潰
    const statusCode = error.code ?? 500; // 如果沒有错誤碼就用500（伺服器內部錯誤）
    const statusText = error.status ?? "error";
    const message = error.message ?? "新增失敗，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

//-----------------------------------------------------
// 編輯票券(admin)
//-----------------------------------------------------
router.put("/:id", upload.array("images", 15), async (req, res) => {
  const ticketId = req.params.id;
  const newConnection = await connection.getConnection();
  // 因多個資料表要delete insert，為了避免其中一個失敗，導致只有更新到某部分資料
  // 所以另外建立一條連線，多個操作處理完一起更新，若其中有一個失敗，會整個一起不更新
  // 最後要release()，不然連線會卡住

  try {
    await newConnection.beginTransaction(); //將操作暫存於transaction
    // 從admin表單中取得新增的票券資料
    const {
      name,
      stock,
      region_id,
      city_id,
      type_id,
      act_id,
      intro,
      published_at,
      unpublished_at,
    } = req.body;
    // console.log({  });  // 驗證

    // JSON陣列的資料傳換成物件
    const points = JSON.parse(req.body.points || "[]");
    const specs = JSON.parse(req.body.specs || "[]");
    const notices = JSON.parse(req.body.notices || "[]");
    const imageText = JSON.parse(req.body.images || "[]"); // 新圖片的文字
    const existingImages = JSON.parse(req.body.existingImages || "[]"); // 現有圖片
    const files = req.files;

    // 檢查必填欄位
    if (
      !name ||
      !stock ||
      !region_id ||
      !city_id ||
      !type_id ||
      !act_id ||
      !intro
    ) {
      const err = new Error("請填寫完整票券資訊");
      err.code = 400;
      err.status = "fail";
      throw err;
    }

    // UPDATE 'tickets'資料
    const sqlTickets = `UPDATE tickets SET name=?, stock=?, region_id=?, city_id=?, type_id=?, act_id=?, published_at=?, unpublished_at=?, intro=? WHERE id=?`;

    await newConnection.execute(sqlTickets, [
      name,
      stock,
      region_id,
      city_id,
      type_id,
      act_id,
      published_at || null,
      unpublished_at || null,
      intro,
      ticketId,
    ]);
    // 一對多表單:先刪除全部舊的，再新增新的(亮點、規格、注意事項、圖片)
    // 處理邏輯: 若是舊的原本有3個只要刪除1個，增加新的2個;會將資料庫裡舊的全部刪除，原本不刪除 舊的2個當成新的，與新增加的一起當成新的INSERT

    // UPDATE 亮點
    await newConnection.execute(
      "DELETE FROM ticket_points WHERE ticket_id = ?",
      [ticketId]
    );
    if (points && points.length > 0) {
      const sqlPoints = `INSERT INTO ticket_points (text, ticket_id) VALUES ?`;
      const pointValues = points.map((point) => [point.text, ticketId]);
      if (pointValues.length > 0) {
        await newConnection.query(sqlPoints, [pointValues]);
      }
    }

    // UPDATE 規格
    await newConnection.execute(
      "DELETE FROM ticket_specs WHERE ticket_id = ?",
      [ticketId]
    );
    if (specs && specs.length > 0) {
      const sqlSpecs = `INSERT INTO ticket_specs (text, price, ticket_id) VALUES ?`;
      const specValues = specs.map((spec) => [spec.text, spec.price, ticketId]);
      await newConnection.query(sqlSpecs, [specValues]);
    }

    // UPDATE 注意事項
    await newConnection.execute(
      "DELETE FROM ticket_notices WHERE ticket_id = ?",
      [ticketId]
    );
    if (notices && notices.length > 0) {
      const sqlNotices = `INSERT INTO ticket_notices (text, ticket_id) VALUES ?`;
      const noticeValues = notices.map((notice) => [notice.text, ticketId]);
      await newConnection.query(sqlNotices, [noticeValues]);
    }

    // UPDATE 圖片檔名與文字
    await newConnection.execute(
      "DELETE FROM ticket_images WHERE ticket_id = ?",
      [ticketId]
    );
    // 重新加入 原本的圖片
    if (existingImages.length > 0) {
      const sqlExistingImgs = `INSERT INTO ticket_images (path, text, ticket_id) VALUES ?`;
      const existingImageValues = existingImages.map((img) => [
        img.path,
        img.text || null,
        ticketId,
      ]);
      await newConnection.query(sqlExistingImgs, [existingImageValues]);
    }

    // 加入 "新上傳的" 圖片
    if (files && files.length > 0) {
      const sqlNewImgs = `INSERT INTO ticket_images (path, text, ticket_id) VALUES ?`;
      const imageValues = files.map((file, i) => {
        // 從 imageText 取對應的圖片描述，沒有則為 null
        const text = imageText[i]?.text || null;
        return [file.filename, text, ticketId];
      });
      await newConnection.query(sqlNewImgs, [imageValues]);
    }
    await newConnection.commit();

    res.status(200).json({
      status: "success",
      data: { ticketId: ticketId },
      message: "更新票券成功",
    });
  } catch (error) {
    console.log(error);
    await newConnection.rollback(); // 中間有步驟失敗，就全部取消更新
    // 設定預設值，防止系統崩潰
    const statusCode = error.code ?? 500; // 如果沒有错誤碼就用500（伺服器內部錯誤）
    const statusText = error.status ?? "error";
    const message = error.message ?? "更新失敗，請洽管理人員";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  } finally {
    newConnection.release(); // 
  }
});

//-----------------------------------------------------
// 刪除票券(admin)
//-----------------------------------------------------
router.delete("/:id", async (req, res) => {
  const ticketId = req.params.id;

  try{
    //券認有無此票券
    const [rows] = await connection.execute(
      "SELECT id FROM tickets WHERE id = ?",
      [ticketId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        status: "error", 
        message: "無此票券" 
      });
    }

    // 刪除規格
    await connection.execute("DELETE FROM ticket_specs WHERE ticket_id = ?", [
      ticketId,
    ]);
    // 刪除亮點
    await connection.execute("DELETE FROM ticket_points WHERE ticket_id = ?", [
      ticketId,
    ]);
    // 刪除注意事項
    await connection.execute("DELETE FROM ticket_notices WHERE ticket_id = ?", [
      ticketId,
    ]);
    // 刪除圖片
    await connection.execute("DELETE FROM ticket_images WHERE ticket_id = ?", [
      ticketId,
    ]);
    // 刪除評論
    await connection.execute("DELETE FROM reviews WHERE ticket_id = ?", [
      ticketId,
    ]);
    // 刪除tickets
    await connection.execute("DELETE FROM tickets WHERE id = ?", [
      ticketId,
    ]);

    res.status(200).json({
      status: "success",
      message: "刪除票券成功",
    });

  }catch (error) {
    console.log(error);

    return res.status(500).json({
      status: "error",
      message: error.code || "刪除票券失敗，請洽管理人員",
    });
  }
});

export default router;
