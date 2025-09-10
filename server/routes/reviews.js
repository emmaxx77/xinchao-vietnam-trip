import express from "express";
import multer from "multer";
import mysql from "mysql2/promise";
import connection from "../connect.js";
import jwt from "jsonwebtoken";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/reviews");
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, "review-" + Date.now() + "-" + uuidv4() + ext);
  },
});
const upload = multer({ storage: storage });

const secretKey = process.env.JWT_SECRET_KEY;

// middleware：驗證 token 並解析 user
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token)
    return res.status(401).json({ status: "fail", message: "沒有 token" });

  jwt.verify(token, secretKey, (err, user) => {
    if (err) {
      // console.log("JWT 驗證失敗:", err.message);
      return res.status(403).json({ message: "Invalid token" });
    }
    // console.log("驗證成功, payload:", user);
    req.user = user;
    next();
  });
}

// 新增評論
router.post(
  "/",
  authMiddleware,
  upload.array("images", 10),
  async (req, res) => {
    try {
      console.log("token payload:", req.user);
      console.log("取到的 email:", req.user?.email);
      console.log("上傳的檔案:", req.files);
      console.log("req.body:", req.body);
      console.log("req.files:", req.files);

      const [rows] = await connection.query(
        "SELECT id FROM users WHERE email=?",
        [req.user.email]
      );

      if (rows.length === 0) {
        return res
          .status(404)
          .json({ status: "fail", message: "找不到該用戶" });
      }

      const userId = rows[0].id;
      console.log("找到 userId:", userId);

      const { trip_id, ticket_id, rating, title, content } = req.body;
      const files = req.files;

      if (!rating || !content) {
        const err = new Error("請填寫完整評論資訊");
        err.code = 400;
        err.status = "fail";
        throw err;
      }

      let sql = "";
      let params = [];

      // 存trip的評論
      if (!ticket_id) {
        sql =
          "INSERT INTO `reviews` (trip_id, user_id, rating, title, content) VALUES (?, ?, ?, ?, ?)";
        params = [
          Number(trip_id),
          userId,
          Number(rating),
          title ?? null,
          content,
        ];
      } else if (!trip_id) {
        // 存ticket的評論
        sql =
          "INSERT INTO `reviews` (ticket_id, user_id, rating, title, content) VALUES (?, ?, ?, ?, ?)";
        params = [
          Number(ticket_id),
          userId,
          Number(rating),
          title ?? null,
          content,
        ];
      } else {
        throw new Error("缺少 trip_id 或 ticket_id");
      }

      const [result] = await connection.execute(sql, params);
      const reviewId = result.insertId;

      if (files && files.length > 0) {
        const imgSql =
          "INSERT INTO review_images (review_id, file_name, sort_order) VALUES (?, ?, ?)";
        for (let i = 0; i < files.length; i++) {
          const filePath = "/uploads/reviews/" + files[i].filename; //加上路徑匯入資料表
          await connection.execute(imgSql, [reviewId, filePath, i + 1]);
        }
      }

      return res.status(200).json({
        status: "success",
        data: result,
        review_id: reviewId,
        message: "已成功新增評論",
      });
    } catch (error) {
      console.log(error);
      const statusCode = Number.isInteger(error.code) ? error.code : 500;
      const statusText = error.status ?? "error";
      const message = error.message ?? "新增評論，請洽管理人員";

      return res.status(statusCode).json({
        status: statusText,
        message,
      });
    }
  }
);

// 編輯評論
router.put(
  "/:id",
  authMiddleware,
  upload.array("images", 10),
  async (req, res) => {
    try {
      const reviewId = req.params.id;
      const { rating, title, content } = req.body || {};
      const files = req.files;

      console.log("PUT /reviews/:id body:", req.body);
      console.log("PUT /reviews/:id files:", req.files);

      const [rows] = await connection.query(
        "SELECT id FROM users WHERE email=?",
        [req.user.email]
      );

      if (rows.length === 0) {
        return res
          .status(404)
          .json({ status: "fail", message: "找不到該用戶" });
      }

      if (
        rating === undefined &&
        title === undefined &&
        content === undefined &&
        (!files || files.length === 0)
      ) {
        return res
          .status(400)
          .json({ status: "fail", message: "沒有提供更新內容" });
      }

      const userId = rows[0].id;
      console.log("找到 userId:", userId);

      if (rating === undefined || content === undefined) {
        return res
          .status(400)
          .json({ status: "fail", message: "請填寫完整評論資訊" });
      }

      // 更新評論內容
      const [result] = await connection.execute(
        "UPDATE reviews SET rating=?, title=?, content=? WHERE id=? AND user_id=?",
        [Number(rating), title, content, reviewId, userId] // 確保只能改自己的評論
      );

      // affectedRows: 用 UPDATE 或 DELETE SQL 語法時，MySQL會告訴你「有幾筆資料被影響」
      // 1的話代表評論存在且是該使用者寫的
      if (result.affectedRows === 0) {
        return res
          .status(403)
          .json({ status: "fail", message: "沒有權限或評論不存在" });
      }

      // 如果有新圖片 → 先清空舊圖片再新增
      if (files && files.length > 0) {
        await connection.execute(
          "DELETE FROM review_images WHERE review_id=?",
          [reviewId]
        );

        const imgSql =
          "INSERT INTO review_images (review_id, file_name, sort_order) VALUES (?, ?, ?)";
        for (let i = 0; i < files.length; i++) {
          const filePath = "/uploads/reviews/" + files[i].filename;
          await connection.execute(imgSql, [reviewId, filePath, i + 1]);
        }
      }

      return res.status(200).json({
        status: "success",
        message: "評論已更新",
        images: files ? files.map((f) => "/uploads/reviews/" + f.filename) : [],
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ status: "error", message: "更新評論失敗" });
    }
  }
);

router.get("/me/id", authMiddleware, async (req, res) => {
  try {
    const [rows] = await connection.query(
      "SELECT id FROM users WHERE email=?",
      [req.user.email]
    );
    if (rows.length === 0) {
      return res.status(404).json({ status: "fail", message: "找不到用戶" });
    }
    res.json({ status: "success", data: { id: rows[0].id } });
  } catch (err) {
    res.status(500).json({ status: "error", message: "伺服器錯誤" });
  }
});

export default router;
