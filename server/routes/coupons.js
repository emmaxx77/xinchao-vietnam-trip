// server/routes/coupons.js
// 這個檔案負責「優惠券」：列出可領、領取、使用

import express from "express";
import connection from "../connect.js";
import jwt from "jsonwebtoken";

const router = express.Router();
const admin = express.Router();


const checkToken = (req, res, next) => {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token)
      return res.status(401).json({ status: "error", message: "未登入" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 依你的 payload 調整，可能是 decoded.role 或 decoded.is_admin
    if (decoded.role !== "admin") {
      return res.status(403).json({ status: "error", message: "無管理員權限" });
    }

    req.decoded = decoded;
    next();
  } catch {
    return res.status(401).json({ status: "error", message: "未登入" });
  }
};

// ✅ 統一用 body 或 query 帶 user_id
const toPosInt = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

function requireUserId(req, res, next) {
  const userId = toPosInt(req.body?.user_id ?? req.query?.user_id);
  if (!userId)
    return res
      .status(400)
      .json({ status: "error", message: "缺少或不合法的 user_id" });
  req.userId = userId;
  next();
}

/**
 * GET /api/coupons
 * 目的：列出「可領取」的優惠券清單
 * 規則：只回「啟用 + 在有效期內 +（若已登入）尚未被該會員領取」
 * scope: all|trip|ticket → 對應適用類型 0/1/2
 * page: 分頁，預設 1
 */
router.get("/", async (req, res) => {
  try {
    const { scope = "all", page = 1 } = req.query;
    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limit = 6;
    const offset = (pageNum - 1) * limit;

    const map = { all: [1, 2], trip: [1], ticket: [2] };
    const applicable = map[scope] ?? [1, 2];

    // 嘗試從標頭抓使用者（未登入就不過濾已領取）
    let userId = null;
    try {
      const auth = req.headers.authorization || "";
      const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
      if (token)
        userId = getUserId(jwt.verify(token, process.env.JWT_SECRET_KEY));
    } catch {
      userId = null;
    }

    // 組 WHERE 與參數
    const where = [
      "c.is_active = 1",
      "c.valid_from <= CURDATE()",
      "CURDATE() <= c.valid_until",
      `c.applicable_to IN (${applicable.map(() => "?").join(",")})`,
    ];
    const params = [...applicable];

    // ⭐ 重點：登入才排除「已被這位會員領取」的券
    if (userId) {
      where.push(`
        NOT EXISTS (
          SELECT 1
          FROM user_coupons uc
          WHERE uc.user_id = ? AND uc.coupon_id = c.id
        )
      `);
      params.push(userId);
    }

    const whereSql = `WHERE ${where.join(" AND ")}`;

    // 先算總數
    const [[cnt]] = await connection.execute(
      `
      SELECT COUNT(*) AS total
      FROM coupons c
      ${whereSql}
      `,
      params
    );

    // 再取列表（分頁）
    const [rows] = await connection.execute(
      `
  SELECT
    c.id,
    c.code,
    c.name,
    c.type,
    c.value,
    c.valid_from,
    c.valid_until,
    c.applicable_to
  FROM coupons c
  ${whereSql}
  ORDER BY c.id DESC
  LIMIT ? OFFSET ?
  `,
      [...params, limit, offset]
    );

    return res.json({
      status: "success",
      data: rows,
      pagination: {
        total: cnt.total,
        page: pageNum,
        limit,
        totalPages: Math.max(Math.ceil(cnt.total / limit), 1),
      },
    });
  } catch (err) {
    console.error("[GET /api/coupons]", err);
    return res.status(500).json({ status: "error", message: err.message });
  }
});
// 會員已領取列表（前端用）：GET /api/users/:uid/coupons?filter=all|unused|used&page=1
// router.get("/users/:uid/coupons", checkToken, async (req, res) => {
//   try {
//     const tokenUid = getUserId(req.decoded);
//     const paramUid = Number(req.params.uid || 0);
//     if (!tokenUid || tokenUid !== paramUid) {
//       return res.status(403).json({ status: "error", message: "無權限" });
//     }

//     const { filter = "all", page = 1 } = req.query;
//     const pageNum = Math.max(parseInt(page) || 1, 1);
//     const limit = 6;
//     const offset = (pageNum - 1) * limit;

//     // 條件
//     const where = ["uc.user_id = ?"];
//     const params = [tokenUid];

//     // 可使用：未使用 且 未過期
//     if (filter === "unused") {
//       where.push("uc.used_at IS NULL");
//       where.push("CURDATE() <= uc.valid_until");
//     }

//     // 已失效：已使用 或 未使用但已過期
//     if (filter === "used") {
//       where.push(
//         "(uc.used_at IS NOT NULL OR (uc.used_at IS NULL AND uc.valid_until < CURDATE()))"
//       );
//     }

//     const whereSql = `WHERE ${where.join(" AND ")}`;

//     // 總數
//     const [[cnt]] = await connection.execute(
//       `SELECT COUNT(*) AS total
//        FROM user_coupons uc
//        ${whereSql}`,
//       params
//     );

//     // 清單
//     const [rows] = await connection.execute(
//       `
//       SELECT
//         uc.id,
//         uc.used_at,
//         uc.valid_from,
//         uc.valid_until,
//         COALESCE(c.code, uc.snap_code)                   AS code,
//         COALESCE(c.name, uc.snap_name)                   AS name,
//         COALESCE(c.type, uc.snap_type)                   AS type,
//         COALESCE(c.value, uc.snap_value)                 AS value,
//         COALESCE(c.applicable_to, uc.snap_applicable_to) AS applicable_to
//       FROM user_coupons uc
//       LEFT JOIN coupons c ON c.id = uc.coupon_id
//       ${whereSql}
//       ORDER BY uc.id DESC
//       LIMIT ? OFFSET ?`,
//       [...params, limit, offset]
//     );

//     return res.json({
//       status: "success",
//       data: rows,
//       pagination: {
//         total: cnt.total,
//         page: pageNum,
//         limit,
//         totalPages: Math.max(Math.ceil(cnt.total / limit), 1),
//       },
//     });
//   } catch (err) {
//     console.error("[GET /api/users/:uid/coupons]", err);
//     return res.status(500).json({ status: "error", message: "伺服器錯誤" });
//   }
// });

/**
 * POST /api/coupons/claim
 * 目的：單張領取
 * body: { coupon_id }
 */
router.post("/claim", requireUserId, async (req, res) => {
  const userId = req.userId;
  const { coupon_id } = req.body || {};
  if (!coupon_id)
    return res.status(400).json({ status: "error", message: "缺少 coupon_id" });

  const conn = await connection.getConnection();
  try {
    // 找券
    const [[c]] = await conn.query(
      "SELECT id, code, name, type, value, applicable_to, is_active, valid_from, valid_until FROM coupons WHERE id=?",
      [coupon_id]
    );
    if (!c) {
      return res
        .status(404)
        .json({ status: "error", message: "找不到這張優惠券" });
    }

    // 確認啟用 & 有效期
    const [[ok]] = await conn.query(
      `SELECT 1 FROM coupons
       WHERE id=? AND is_active=1
         AND valid_from<=CURDATE() AND CURDATE()<=valid_until`,
      [coupon_id]
    );
    if (!ok) {
      return res.status(410).json({
        status: "error",
        message: c.is_active ? "此券已不在有效期" : "此券已停用",
      });
    }

    // 寫入（一次，含快照）
    await conn.query(
      `INSERT INTO user_coupons
       (user_id, coupon_id, used_at, valid_from, valid_until,
        source_type_id, admin_user_id,
        snap_code, snap_name, snap_type, snap_value, snap_applicable_to)
       VALUES (?,?,?,?,?, 3,1, ?,?,?,?,?)`,
      [
        userId,
        coupon_id,
        null,
        c.valid_from,
        c.valid_until,
        c.code,
        c.name,
        c.type,
        c.value,
        c.applicable_to,
      ]
    );

    const [[uc]] = await conn.query(
      "SELECT id FROM user_coupons WHERE user_id=? AND coupon_id=?",
      [userId, coupon_id]
    );
    return res
      .status(201)
      .json({ status: "success", user_coupon_id: uc?.id ?? null });
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY" || err?.errno === 1062) {
      return res
        .status(409)
        .json({ status: "error", message: "已領取過這張優惠券" });
    }
    console.error("[POST /api/coupons/claim]", err);
    return res.status(500).json({ status: "error", message: "伺服器錯誤" });
  } finally {
    conn.release();
  }
});

/**
 * POST /api/coupons/claim-bulk
 * 目的：一鍵領取（一次給多張 id）
 * body: { coupon_ids: number[] }
 */
router.post("/claim-bulk", requireUserId, async (req, res) => {
  const userId = req.userId;
  const { coupon_ids } = req.body || {};
  if (!Array.isArray(coupon_ids) || coupon_ids.length === 0) {
    return res
      .status(400)
      .json({ status: "error", message: "缺少 coupon_ids 陣列" });
  }

  const conn = await connection.getConnection();
  const results = [];
  try {
    for (const cid of coupon_ids) {
      try {
        const [[c]] = await conn.query(
          `
  SELECT
    id,
    code,
    name,
    type,
    value,
    applicable_to,
    is_active,
    valid_from,
    valid_until
  FROM coupons
  WHERE id = ?
  `,
          [cid]
        );

        if (!c) {
          results.push({ coupon_id: cid, ok: false, code: 404, msg: "找不到" });
          continue;
        }
        const [[ok]] = await conn.query(
          `SELECT 1 FROM coupons
           WHERE id=? AND is_active=1
             AND valid_from<=CURDATE() AND CURDATE()<=valid_until`,
          [cid]
        );
        if (!ok) {
          results.push({
            coupon_id: cid,
            ok: false,
            code: 410,
            msg: c.is_active ? "不在有效期" : "已停用",
          });
          continue;
        }
        await conn.query(
          `INSERT INTO user_coupons
   (user_id, coupon_id, used_at, valid_from, valid_until,
    source_type_id, admin_user_id,
    snap_code, snap_name, snap_type, snap_value, snap_applicable_to)
   VALUES (?,?,?,?,?, 3,1, ?,?,?,?,?)`,
          [
            userId,
            cid,
            null,
            c.valid_from,
            c.valid_until,
            c.code,
            c.name,
            c.type,
            c.value,
            c.applicable_to,
          ]
        );

        results.push({ coupon_id: cid, ok: true });
      } catch (e) {
        if (
          String(e?.message || "")
            .toLowerCase()
            .includes("duplicate") ||
          e?.errno === 1062
        ) {
          results.push({ coupon_id: cid, ok: false, code: 409, msg: "已領過" });
        } else {
          console.error("[claim-bulk/inner]", e);
          results.push({
            coupon_id: cid,
            ok: false,
            code: 500,
            msg: "伺服器錯誤",
          });
        }
      }
    }
    return res.status(201).json({ status: "multi", results });
  } finally {
    conn.release();
  }
});

router.post("/use", requireUserId, async (req, res) => {
  const userId = req.userId;
  const { user_coupon_id, order_amount, order_type } = req.body || {};

  if (!user_coupon_id)
    return res
      .status(400)
      .json({ status: "error", message: "缺少 user_coupon_id" });

  const amount = Number(order_amount);
  if (!Number.isFinite(amount) || amount <= 0)
    return res
      .status(400)
      .json({ status: "error", message: "order_amount 不正確" });

  const otype = Number(order_type);
  if (![1, 2].includes(otype))
    return res
      .status(400)
      .json({ status: "error", message: "order_type 不正確(1=行程,2=票券)" });

  try {
    const [[uc]] = await connection.query(
      `SELECT
         uc.id, uc.used_at, uc.valid_from, uc.valid_until,
         COALESCE(c.type, uc.snap_type)                   AS c_type,
         COALESCE(c.value, uc.snap_value)                 AS c_value,
         COALESCE(c.applicable_to, uc.snap_applicable_to) AS c_applicable,
         uc.coupon_id
       FROM user_coupons uc
       LEFT JOIN coupons c ON c.id = uc.coupon_id
       WHERE uc.id=? AND uc.user_id=?`,
      [user_coupon_id, userId]
    );

    if (!uc)
      return res
        .status(404)
        .json({ status: "error", message: "找不到這張會員優惠券" });
    if (uc.used_at)
      return res.status(409).json({ status: "error", message: "此券已使用過" });

    const now = new Date();
    if (now < new Date(uc.valid_from) || now > new Date(uc.valid_until))
      return res
        .status(410)
        .json({ status: "error", message: "此券已過期或未生效" });

    const applicable = Number(uc.c_applicable); // 0=全站,1=行程,2=票券
    if (!(applicable === 0 || applicable === otype))
      return res
        .status(422)
        .json({ status: "error", message: "不適用此商品類型" });

    let discount = 0;
    if (Number(uc.c_type) === 1)
      discount = Math.floor(amount * (Number(uc.c_value) / 100));
    else if (Number(uc.c_type) === 2)
      discount = Math.min(amount, Number(uc.c_value));
    else
      return res
        .status(422)
        .json({ status: "error", message: "未知的優惠券型別" });

    const final_amount = Math.max(0, amount - discount);

    await connection.query("UPDATE user_coupons SET used_at=NOW() WHERE id=?", [
      user_coupon_id,
    ]);

    return res.json({
      status: "success",
      user_coupon_id,
      coupon_id: uc.coupon_id,
      original_amount: amount,
      discount,
      final_amount,
      meta: {
        type: uc.c_type,
        value: uc.c_value,
        applicable_to: applicable,
        used_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("[POST /api/coupons/use]", err);
    return res.status(500).json({ status: "error", message: "伺服器錯誤" });
  }
});

// 取清單
router.get("/", checkToken, async (req, res) => {
  try {
    const [rows] = await connection.execute(
      `SELECT id, code, name, type, value, applicable_to, valid_from, valid_until, is_active
       FROM coupons
       ORDER BY id ASC`
    );
    return res.json({ status: "success", data: rows });
  } catch (e) {
    return res.status(500).json({ status: "error", message: "伺服器錯誤" });
  }
});
// 建立優惠券：POST /api/coupons
router.post("/", async (req, res) => {
  try {
    const {
      code,
      name,
      type,
      value,
      applicable_to,
      valid_from,
      valid_until,
      is_active,
    } = req.body;

    // 必填檢查（最小）
    if (!code || !name || !type || !value) {
      return res.status(400).json({ status: "error", message: "缺少必填欄位" });
    }

    const sql = `
      INSERT INTO coupons
        (code, name, type, value, applicable_to, valid_from, valid_until, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await connection.execute(sql, [
      code,
      name,
      Number(type),
      Number(value),
      Number(applicable_to ?? 0),
      valid_from || null,
      valid_until || null,
      Number(is_active ?? 1),
    ]);

    return res.status(201).json({
      status: "success",
      coupon_id: result.insertId,
    });
  } catch (err) {
    console.error("create coupon error:", err);
    return res.status(500).json({ status: "error", message: "伺服器錯誤" });
  }
});

// 取單筆
router.get("/:id", checkToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await connection.execute(
      `SELECT id, code, name, type, value, applicable_to, valid_from, valid_until, is_active
       FROM coupons WHERE id=? LIMIT 1`,
      [id]
    );
    if (!rows[0])
      return res.status(404).json({ status: "error", message: "找不到資料" });
    return res.json({ status: "success", data: rows[0] });
  } catch {
    return res.status(500).json({ status: "error", message: "伺服器錯誤" });
  }
});

// 修改
router.put("/:id", checkToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      code = "",
      name = "",
      type = 1,
      value = 0,
      applicable_to = 0,
      valid_from = null,
      valid_until = null,
      is_active = 1,
    } = req.body || {};
    const [r] = await connection.execute(
      `UPDATE coupons
       SET code=?, name=?, type=?, value=?, applicable_to=?, valid_from=?, valid_until=?, is_active=?
       WHERE id=?`,
      [
        code.trim(),
        name.trim(),
        Number(type),
        Number(value),
        Number(applicable_to),
        valid_from,
        valid_until,
        Number(is_active),
        id,
      ]
    );
    if (r.affectedRows === 0)
      return res.status(404).json({ status: "error", message: "找不到資料" });
    return res.json({ status: "success" });
  } catch {
    return res.status(500).json({ status: "error", message: "更新失敗" });
  }
});

// 刪除
router.delete("/:id", checkToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r] = await connection.execute(`DELETE FROM coupons WHERE id=?`, [
      id,
    ]);
    if (r.affectedRows === 0)
      return res.status(404).json({ status: "error", message: "找不到資料" });
    return res.json({ status: "success" });
  } catch {
    return res.status(500).json({ status: "error", message: "刪除失敗" });
  }
});

export default router;
