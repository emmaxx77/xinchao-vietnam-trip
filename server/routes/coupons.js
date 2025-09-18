import express from "express"; // Express框架，建立網站的主要工具
import connection from "../connect.js"; // 引入我們設定好的資料庫連線
import jwt from "jsonwebtoken"; // JWT Token 驗證工具

const secretKey = process.env.JWT_SECRET_KEY;

const router = express.Router();

// ===== 工具 or 輔助函數 =====

// 從 JWT token 中提取 userId：就像檢驗通行證是否有效
const getUserIdFromToken = (token) => {
  try {
    const decoded = jwt.verify(token, secretKey);
    // 支援兩種 JWT 格式：Google 登入用 userId，傳統登入用 id
    return decoded.userId || decoded.id || null;
  } catch {
    return null;
  }
};

// ===== 優惠券相關的各種服務功能 =====

// 功能1：獲取可領取的優惠券列表
router.get("/", async (req, res) => {
  try {
    const { scope = "all", page = 1 } = req.query;
    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limit = 6;
    const offset = (pageNum - 1) * limit;

    // 商品類型(分類優惠券適用範圍)
    const typeMap = {
      all: [1, 2], // 全部商品
      trip: [1], // 僅行程
      ticket: [2], // 僅票券
    };
    const applicableTypes = typeMap[scope] || [1, 2];

    // 檢查用戶登入狀態：看看是否需要過濾已領取的券
    let userId = null;
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (token) {
      userId = getUserIdFromToken(token);
    }

    // 基本查詢條件：只顯示啟用且在有效期內的優惠券
    let whereConditions = [
      "c.is_active = 1",
      "c.valid_from <= CURDATE()",
      "c.valid_until >= CURDATE()",
      `c.type_id IN (${applicableTypes.map(() => "?").join(",")})`,
      "c.id NOT IN (18, 19)",
    ];
    let params = [...applicableTypes];

    // 如果用戶已登入，排除已領取的優惠券
    // if (userId) {
    //   whereConditions.push(
    //     NOT EXISTS (
    //       SELECT 1 FROM user_coupons uc
    //       WHERE uc.user_id = ? AND uc.coupon_id = c.id
    //     )
    //   );
    //   params.push(userId);
    // }

    // const whereClause = WHERE ${whereConditions.join(" AND ")};
    const whereClause = whereConditions.length
      ? "WHERE " + whereConditions.join(" AND ")
      : "";

    // 計算總數：先看看總共有多少張優惠券
    const [countResult] = await connection.execute(
      `SELECT COUNT(*) as total
       FROM coupons c
       LEFT JOIN coupon_types ct ON c.type_id = ct.id
       ${whereClause}`,
      params
    );

    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    // 計算未領取總數
    let unclaimedTotal = total;
    if (userId) {
      const [unclaimedResult] = await connection.execute(
        `SELECT COUNT(*) as unclaimed
     FROM coupons c
     LEFT JOIN coupon_types ct ON c.type_id = ct.id
     LEFT JOIN user_coupons uc ON uc.coupon_id = c.id AND uc.user_id = ?
     ${whereClause}
     AND uc.id IS NULL`, // ★ 沒有領取過的
        [userId, ...params]
      );
      unclaimedTotal = unclaimedResult[0].unclaimed;
    }

    // 取得優惠券列表：從資料庫中取得優惠券資料
    let couponsQuery = `
      SELECT 
        c.id,
        c.code,
        c.name,
        c.title,
        c.value,
        c.valid_from,
        c.valid_until,
        c.intro,
        c.type_id,
        ct.name as type_name,
        ${userId ? "uc.id AS user_coupon_id" : "NULL AS user_coupon_id"}
      FROM coupons c
      LEFT JOIN coupon_types ct ON c.type_id = ct.id
      ${
        userId
          ? "LEFT JOIN user_coupons uc ON uc.coupon_id = c.id AND uc.user_id = ?"
          : ""
      }
      ${whereClause}
      ORDER BY c.id DESC
      LIMIT ? OFFSET ?`;

    const queryParams = userId
      ? [userId, ...params, limit, offset]
      : [...params, limit, offset];

    const [coupons] = await connection.execute(couponsQuery, queryParams);

    // 格式化回傳資料：整理資料格式給前端使用
    const formattedCoupons = coupons.map((coupon) => ({
      id: coupon.id,
      code: coupon.code,
      name: coupon.name,
      title: coupon.title,
      value: parseFloat(coupon.value),
      valid_from: coupon.valid_from,
      valid_until: coupon.valid_until,
      intro: coupon.intro,
      type_name: coupon.type_name,
      // 前端需要的欄位
      applicable_to: coupon.type_id, // 1=行程, 2=票券
      type: coupon.value < 1 ? 1 : 2, // 1=百分比, 2=固定金額
      // 根據值判斷是百分比還是固定金額
      discount_type: coupon.value < 1 ? "percentage" : "fixed",
      //帶出 uc_id 給前端判斷是否為已領取
      is_received: coupon.user_coupon_id !== null, // true=已領取, false=未領取
    }));

    // 成功訊息
    res.status(200).json({
      status: "success",
      data: formattedCoupons,
      pagination: {
        total,
        unclaimedTotal,
        page: pageNum,
        limit,
        totalPages: Math.max(totalPages, 1),
      },
      message: "已獲取優惠券列表",
    });
  } catch (error) {
    console.error("取得優惠券列表時發生錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "取得優惠券列表失敗",
    });
  }
});

// 功能2：取得用戶已領取的優惠券
router.get("/my", async (req, res) => {
  try {
    // 嘗嘗看能不能成功
    const { status = "all" } = req.query; // 篩選條件：all|unused|used

    // 檢查登入狀態：就像門口警衛檢查通行證
    let token = req.get("Authorization");
    if (!token || !token.includes("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "需要登入才能查看我的優惠券",
      });
    }

    token = token.slice(7);
    const decoded = jwt.verify(token, secretKey);
    const userId = decoded.userId || decoded.id;

    // 根據狀態設定篩選條件
    let statusFilter = "";
    if (status === "unused") {
      statusFilter = "AND uc.used_at IS NULL"; // 未使用的券
    } else if (status === "used") {
      statusFilter = "AND uc.used_at IS NOT NULL"; // 已使用的券
    }

    // 從資料庫中取得用戶的優惠券
    const [userCoupons] = await connection.execute(
      `SELECT 
        uc.id as user_coupon_id,
        uc.used_at,
        c.id as coupon_id,
        c.code,
        c.name,
        c.title,
        c.value,
        c.type_id,
        c.valid_from,
        c.valid_until,
        c.intro,
        ct.name as type_name
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      LEFT JOIN coupon_types ct ON c.type_id = ct.id
      WHERE uc.user_id = ?
      ${statusFilter}
      ORDER BY uc.id DESC`,
      [userId]
    );

    // 格式化回傳資料：整理資料並加上狀態判斷
    const formattedCoupons = userCoupons.map((coupon) => ({
      user_coupon_id: coupon.user_coupon_id,
      coupon_id: coupon.coupon_id,
      code: coupon.code,
      name: coupon.name,
      title: coupon.title,
      value: parseFloat(coupon.value),
      valid_from: coupon.valid_from,
      valid_until: coupon.valid_until,
      intro: coupon.intro,
      type_name: coupon.type_name,
      used_at: coupon.used_at,
      is_used: !!coupon.used_at, // 是否已使用
      is_expired: new Date() > new Date(coupon.valid_until), // 是否已過期
      // 前端需要的欄位
      applicable_to: coupon.type_id, // 1=行程, 2=票券
      type: coupon.value < 1 ? 1 : 2, // 1=百分比, 2=固定金額
      discount_type: coupon.value < 1 ? "percentage" : "fixed",
    }));

    // 成功的話，把結果傳回給客人
    res.status(200).json({
      status: "success",
      data: formattedCoupons,
      message: "已獲取我的優惠券",
    });
  } catch (error) {
    // 如果出錯的話（JWT 驗證失敗等）
    console.error("取得我的優惠券時發生錯誤:", error);
    const statusCode = error.name === "JsonWebTokenError" ? 401 : 500;
    const message =
      error.name === "JsonWebTokenError"
        ? "登入狀態無效，請重新登入"
        : "取得我的優惠券失敗";
    res.status(statusCode).json({
      status: "error",
      message: message,
    });
  }
});

// 功能3：領取優惠券
router.post("/claim", async (req, res) => {
  const connection_instance = await connection.getConnection();
  try {
    // 嘗嘗看能不能成功領取

    // 檢查登入狀態：就像門口警衛檢查通行證
    let token = req.get("Authorization");
    if (!token || !token.includes("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "需要登入才能領取優惠券",
      });
    }

    token = token.slice(7);
    const decoded = jwt.verify(token, secretKey);
    const userId = decoded.userId || decoded.id;
    const { coupon_id } = req.body;

    // 檢查必填欄位：確保有提供優惠券ID
    if (!coupon_id) {
      return res.status(400).json({
        status: "fail",
        message: "請提供優惠券ID",
      });
    }

    await connection_instance.beginTransaction(); // 開始交易處理

    // 檢查優惠券是否存在且有效：就像檢查優惠券是否還能用
    const [couponResult] = await connection_instance.execute(
      `SELECT id, code, name, is_active, valid_from, valid_until
       FROM coupons 
       WHERE id = ?`,
      [coupon_id]
    );

    if (couponResult.length === 0) {
      await connection_instance.rollback();
      return res.status(404).json({
        status: "fail",
        message: "找不到此優惠券",
      });
    }

    const coupon = couponResult[0];
    const currentDate = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = new Date(coupon.valid_until);

    // 檢查優惠券狀態：確保優惠券可以領取
    if (!coupon.is_active) {
      await connection_instance.rollback();
      return res.status(400).json({
        status: "fail",
        message: "此優惠券已停用",
      });
    }

    if (currentDate < validFrom || currentDate > validUntil) {
      await connection_instance.rollback();
      return res.status(400).json({
        status: "fail",
        message: "此優惠券不在有效期間內",
      });
    }

    // 檢查是否已領取過：避免重複領取
    const [existingResult] = await connection_instance.execute(
      `SELECT id FROM user_coupons 
       WHERE user_id = ? AND coupon_id = ?`,
      [userId, coupon_id]
    );

    if (existingResult.length > 0) {
      await connection_instance.rollback();
      return res.status(409).json({
        status: "fail",
        message: "已領取過此優惠券",
      });
    }

    // 領取優惠券：將優惠券加入用戶錢包
    const [insertResult] = await connection_instance.execute(
      `INSERT INTO user_coupons (user_id, coupon_id, used_at)
       VALUES (?, ?, NULL)`,
      [userId, coupon_id]
    );

    await connection_instance.commit(); // 確認交易完成

    // 成功的話，告訴客人領取成功
    res.status(201).json({
      status: "success",
      message: "優惠券領取成功",
      data: {
        user_coupon_id: insertResult.insertId,
        coupon_code: coupon.code,
      },
    });
  } catch (error) {
    // 如果出錯的話
    await connection_instance.rollback();
    console.error("領取優惠券時發生錯誤:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        status: "fail",
        message: "已領取過此優惠券",
      });
    }

    res.status(500).json({
      status: "error",
      message: "領取優惠券失敗",
    });
  } finally {
    connection_instance.release(); // 釋放資料庫連線
  }
});

// 功能4：驗證優惠券是否可用於特定訂單
router.post("/validate", async (req, res) => {
  try {
    // 檢查登入狀態
    let token = req.get("Authorization");
    if (!token || !token.includes("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "需要登入才能驗證優惠券",
      });
    }

    token = token.slice(7);
    const decoded = jwt.verify(token, secretKey);
    const userId = decoded.userId || decoded.id;
    const { user_coupon_id, order_amount, order_type } = req.body;

    // 檢查必填欄位：確保所有必要資訊都有提供
    if (!user_coupon_id || !order_amount || !order_type) {
      return res.status(400).json({
        status: "fail",
        message: "請提供完整的驗證資訊",
      });
    }

    const amount = parseFloat(order_amount);
    if (amount <= 0) {
      return res.status(400).json({
        status: "fail",
        message: "訂單金額不正確",
      });
    }

    const type = parseInt(order_type);
    if (![1, 2].includes(type)) {
      return res.status(400).json({
        status: "fail",
        message: "訂單類型不正確（1=行程, 2=票券）",
      });
    }

    // 查詢用戶優惠券詳細資料：從資料庫取得優惠券資訊
    const [couponResult] = await connection.execute(
      `SELECT 
        uc.id,
        uc.used_at,
        c.id as coupon_id,
        c.code,
        c.name,
        c.title,
        c.value,
        c.valid_from,
        c.valid_until,
        c.type_id
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      WHERE uc.id = ? AND uc.user_id = ?`,
      [user_coupon_id, userId]
    );

    if (couponResult.length === 0) {
      return res.status(404).json({
        status: "fail",
        message: "找不到此優惠券",
      });
    }

    const coupon = couponResult[0];

    // 各種驗證檢查：確保優惠券可以使用
    if (coupon.used_at) {
      return res.status(400).json({
        status: "fail",
        message: "此優惠券已使用過",
      });
    }

    const currentDate = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = new Date(coupon.valid_until);

    if (currentDate < validFrom || currentDate > validUntil) {
      return res.status(400).json({
        status: "fail",
        message: "此優惠券已過期或尚未生效",
      });
    }

    if (coupon.type_id !== type) {
      const typeNames = { 1: "行程", 2: "票券" };
      return res.status(400).json({
        status: "fail",
        message: `此優惠券僅適用於${typeNames[coupon.type_id]}商品`,
      });
    }

    // 計算折扣金額：根據優惠券類型計算實際折扣
    let discount = 0;
    const value = parseFloat(coupon.value);

    if (value < 1) {
      // 百分比折扣：例如 0.8 = 8折
      discount = Math.floor(amount * (1 - value));
    } else {
      // 固定金額折扣：例如 150 = 折150元
      discount = Math.min(amount, value);
    }

    const finalAmount = Math.max(0, amount - discount);

    // 成功的話，回傳驗證結果
    res.status(200).json({
      status: "success",
      data: {
        user_coupon_id,
        coupon_id: coupon.coupon_id,
        code: coupon.code,
        name: coupon.name,
        title: coupon.title,
        original_amount: amount,
        discount_amount: discount,
        final_amount: finalAmount,
        can_use: true,
      },
      message: "優惠券驗證成功",
    });
  } catch (error) {
    // 如果出錯的話
    console.error("驗證優惠券時發生錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "驗證優惠券失敗",
    });
  }
});

// 功能5：使用優惠券（在訂單結帳時調用）
router.post("/use", async (req, res) => {
  const connection_instance = await connection.getConnection();
  try {
    // 檢查登入狀態
    let token = req.get("Authorization");
    if (!token || !token.includes("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "需要登入才能使用優惠券",
      });
    }

    token = token.slice(7);
    const decoded = jwt.verify(token, secretKey);
    const userId = decoded.userId || decoded.id;
    const { user_coupon_id, order_amount, order_type } = req.body;

    // 檢查必填欄位：與驗證功能相同的檢查
    if (!user_coupon_id || !order_amount || !order_type) {
      return res.status(400).json({
        status: "fail",
        message: "請提供完整的使用資訊",
      });
    }

    const amount = parseFloat(order_amount);
    if (amount <= 0) {
      return res.status(400).json({
        status: "fail",
        message: "訂單金額不正確",
      });
    }

    const type = parseInt(order_type);
    if (![1, 2].includes(type)) {
      return res.status(400).json({
        status: "fail",
        message: "訂單類型不正確（1=行程, 2=票券）",
      });
    }

    await connection_instance.beginTransaction(); // 開始交易處理

    // 查詢並鎖定優惠券：防止同時使用相同優惠券
    const [couponResult] = await connection_instance.execute(
      `SELECT 
        uc.id,
        uc.used_at,
        c.id as coupon_id,
        c.code,
        c.name,
        c.title,
        c.value,
        c.valid_from,
        c.valid_until,
        c.type_id
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      WHERE uc.id = ? AND uc.user_id = ?
      FOR UPDATE`,
      [user_coupon_id, userId]
    );

    if (couponResult.length === 0) {
      await connection_instance.rollback();
      return res.status(404).json({
        status: "fail",
        message: "找不到此優惠券",
      });
    }

    const coupon = couponResult[0];

    // 各種驗證檢查：與驗證功能相同的邏輯
    if (coupon.used_at) {
      await connection_instance.rollback();
      return res.status(400).json({
        status: "fail",
        message: "此優惠券已使用過",
      });
    }

    const currentDate = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = new Date(coupon.valid_until);

    if (currentDate < validFrom || currentDate > validUntil) {
      await connection_instance.rollback();
      return res.status(400).json({
        status: "fail",
        message: "此優惠券已過期或尚未生效",
      });
    }

    if (coupon.type_id !== type) {
      await connection_instance.rollback();
      const typeNames = { 1: "行程", 2: "票券" };
      return res.status(400).json({
        status: "fail",
        message: `此優惠券僅適用於${typeNames[coupon.type_id]}商品`,
      });
    }

    // 計算折扣：與驗證功能相同的計算邏輯
    let discount = 0;
    const value = parseFloat(coupon.value);

    if (value < 1) {
      discount = Math.floor(amount * (1 - value));
    } else {
      discount = Math.min(amount, value);
    }

    const finalAmount = Math.max(0, amount - discount);

    // 標記優惠券為已使用：更新資料庫記錄使用時間
    await connection_instance.execute(
      `UPDATE user_coupons 
       SET used_at = NOW() 
       WHERE id = ?`,
      [user_coupon_id]
    );

    await connection_instance.commit(); // 確認交易完成

    // 成功的話，回傳使用結果
    res.status(200).json({
      status: "success",
      data: {
        user_coupon_id,
        coupon_id: coupon.coupon_id,
        code: coupon.code,
        name: coupon.name,
        title: coupon.title,
        original_amount: amount,
        discount_amount: discount,
        final_amount: finalAmount,
        used_at: new Date().toISOString(),
      },
      message: "優惠券使用成功",
    });
  } catch (error) {
    await connection_instance.rollback();
    console.error("使用優惠券時發生錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "使用優惠券失敗",
    });
  } finally {
    connection_instance.release(); // 釋放資料庫連線
  }
});

// 功能6：批量領取優惠券（一鍵領取）
router.post("/claim-bulk", async (req, res) => {
  let connection_instance;

  try {
    // 檢查登入狀態：就像門口警衛檢查通行證
    let token = req.get("Authorization");
    if (!token || !token.includes("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "需要登入才能領取優惠券",
      });
    }

    token = token.slice(7);
    const decoded = jwt.verify(token, secretKey);
    const userId = decoded.userId || decoded.id;
    const { coupon_ids } = req.body;

    // 檢查必填欄位：確保有提供優惠券ID列表
    if (!coupon_ids || !Array.isArray(coupon_ids) || coupon_ids.length === 0) {
      return res.status(400).json({
        status: "fail",
        message: "請提供優惠券ID列表",
      });
    }

    connection_instance = await connection.getConnection();
    await connection_instance.beginTransaction();

    const results = [];

    // 逐一處理每個優惠券
    for (const coupon_id of coupon_ids) {
      try {
        // 檢查優惠券是否存在且有效
        const [couponResult] = await connection_instance.execute(
          `SELECT id, code, name, is_active, valid_from, valid_until
           FROM coupons 
           WHERE id = ?`,
          [coupon_id]
        );

        if (couponResult.length === 0) {
          results.push({
            coupon_id,
            ok: false,
            code: "NOT_FOUND",
            msg: "找不到此優惠券",
          });
          continue;
        }

        const coupon = couponResult[0];
        const currentDate = new Date();
        const validFrom = new Date(coupon.valid_from);
        const validUntil = new Date(coupon.valid_until);

        // 檢查優惠券狀態
        if (!coupon.is_active) {
          results.push({
            coupon_id,
            ok: false,
            code: "INACTIVE",
            msg: "此優惠券已停用",
          });
          continue;
        }

        if (currentDate < validFrom || currentDate > validUntil) {
          results.push({
            coupon_id,
            ok: false,
            code: "EXPIRED",
            msg: "此優惠券不在有效期間內",
          });
          continue;
        }

        // 檢查是否已領取過
        const [existingResult] = await connection_instance.execute(
          `SELECT id FROM user_coupons 
           WHERE user_id = ? AND coupon_id = ?`,
          [userId, coupon_id]
        );

        if (existingResult.length > 0) {
          results.push({
            coupon_id,
            ok: false,
            code: "ALREADY_CLAIMED",
            msg: "已領取過此優惠券",
          });
          continue;
        }

        // 領取優惠券
        await connection_instance.execute(
          `INSERT INTO user_coupons (user_id, coupon_id, used_at)
           VALUES (?, ?, NULL)`,
          [userId, coupon_id]
        );

        results.push({
          coupon_id,
          ok: true,
          code: "SUCCESS",
          msg: "領取成功",
          coupon_code: coupon.code,
        });
      } catch (error) {
        console.error(`處理優惠券 ${coupon_id} 時發生錯誤:`, error);
        results.push({
          coupon_id,
          ok: false,
          code: "ERROR",
          msg: "處理時發生錯誤",
        });
      }
    }

    await connection_instance.commit();

    // 統計結果
    const successCount = results.filter((r) => r.ok).length;
    const failCount = results.filter((r) => !r.ok).length;

    res.status(200).json({
      status: "success",
      message: `批量領取完成：成功 ${successCount} 張，失敗 ${failCount} 張`,
      data: {
        total: results.length,
        success: successCount,
        failed: failCount,
        results: results,
      },
    });
  } catch (error) {
    if (connection_instance) {
      await connection_instance.rollback();
    }
    console.error("批量領取優惠券時發生錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "伺服器錯誤，請稍後再試",
    });
  } finally {
    if (connection_instance) {
      connection_instance.release();
    }
  }
});

// 心理測驗的優惠券領取
router.post("/claim-psych", async (req, res) => {
  const connection_instance = await connection.getConnection();
  try {
    // 檢查登入狀態
    let token = req.get("Authorization");
    if (!token || !token.includes("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "需要登入才能領取心理測驗優惠券",
      });
    }

    token = token.slice(7);
    const decoded = jwt.verify(token, secretKey);
    const userId = decoded.userId || decoded.id;

    // 定義心理測驗專屬優惠券 ID (要等sql確定其id)
    const psychCouponIds = [18, 19]; // 假設 TEST_TRIP01=101, TEST_TICKET01=102

    const results = [];

    await connection_instance.beginTransaction();

    for (const coupon_id of psychCouponIds) {
      // 查詢優惠券是否存在
      const [couponResult] = await connection_instance.execute(
        `SELECT id, code, name, is_active, valid_from, valid_until
         FROM coupons 
         WHERE id = ?`,
        [coupon_id]
      );

      if (couponResult.length === 0) continue;

      const coupon = couponResult[0];
      const currentDate = new Date();
      const validFrom = new Date(coupon.valid_from);
      const validUntil = new Date(coupon.valid_until);

      // 檢查狀態與期間
      if (!coupon.is_active) continue;
      if (currentDate < validFrom || currentDate > validUntil) continue;

      // 檢查是否已領取過
      const [existingResult] = await connection_instance.execute(
        `SELECT id FROM user_coupons 
         WHERE user_id = ? AND coupon_id = ?`,
        [userId, coupon_id]
      );
      if (existingResult.length > 0) continue;

      // 插入 user_coupons
      const [insertResult] = await connection_instance.execute(
        `INSERT INTO user_coupons (user_id, coupon_id, used_at)
         VALUES (?, ?, NULL)`,
        [userId, coupon_id]
      );

      results.push({
        user_coupon_id: insertResult.insertId,
        coupon_code: coupon.code,
      });
    }

    await connection_instance.commit();

    if (results.length === 0) {
      return res.status(200).json({
        status: "fail",
        message: "已領取過心理測驗優惠券",
      });
    }

    res.status(201).json({
      status: "success",
      message: "心理測驗優惠券領取成功",
      data: results,
    });
  } catch (error) {
    await connection_instance.rollback();
    console.error("領取心理測驗優惠券錯誤:", error);

    res.status(500).json({
      status: "error",
      message: "領取心理測驗優惠券失敗",
    });
  } finally {
    connection_instance.release();
  }
});

export default router;
