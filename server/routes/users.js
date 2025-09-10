// 這個檔案就像是使用者服務中心！
// 它負責處理所有跟使用者有關的事情：註冊、登入、登出、查找等等

// 引入各種工具包，就像作料理前要準備各種工具
import express from "express"; // Express框架，建立網站的主要工具
import multer from "multer"; // 處理上傳檔案的工具
import bcrypt from "bcrypt"; // 密碼加密工具，保護密碼安全
import jwt from "jsonwebtoken"; // 發放登入証明的工具，像通行證
import mysql from "mysql2/promise"; // 連接MySQL資料庫的工具
import connection from "../connect.js"; // 引入我們設定好的資料庫連線

// forget password 所需的套件 by SMTP + JWT
import { generateResetToken, verifyResetToken } from "../utils/jwt-utils.js";
import { sendPasswordResetEmail } from "../utils/email-service.js";

// Firebase Admin SDK
import { verifyFirebaseToken } from "../utils/firebase-admin.js";

// 檔案上傳用
import path from "path";
import fs from "fs";

// 設定上傳檔案處理器
const upload = multer();

// 設定頭像上傳的 multer 配置
const avatarStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = "./public/uploads/avatars";

    // 確保目錄存在
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // 生成唯一檔名：avatar-時間戳-隨機數.副檔名
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1000);
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${timestamp}-${random}${ext}`);
  },
});

// 檔案過濾器
const avatarFileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("檔案格式不支援，請上傳 JPG、PNG、GIF 或 WebP 格式"));
  }
};

// 頭像上傳配置
const avatarUpload = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB 限制
  },
  fileFilter: avatarFileFilter,
});

// 從環境變數取得祕密金鑰，用來製作登入証明的祕密配方
const secretKey = process.env.JWT_SECRET_KEY;

// 建立使用者路由器：就像設立一個專門處理使用者事務的櫃檯
const router = express.Router();

// ===== 使用者相關的各種服務功能 =====
// route(s) 路由規則(們)
// routes routers (路由物件器)

// 📋 功能1：獲取所有使用者清單
// 就像問老師：「班上有哪些同學？」
router.get("/", async (req, res) => {
  try {
    // 嘗嘗看能不能成功
    // 從資料庫中取得所有使用者的資料
    const sql = "SELECT * FROM `users`;";
    let [users] = await connection.execute(sql); // 執行SQL指令並等待結果

    // 成功的話，把結果傳回給客人
    res.status(200).json({
      // 200代表「成功」
      status: "success", // 告訴客人：「成功了！」
      data: users, // 把所有使用者資料給客人看
      message: "已獲取所有使用者", // 給客人看的說明
    });
  } catch (error) {
    // 如果出錯的話
    // 捕獲錯誤：就像捕蛳蛉一樣，把錯誤抓住處理
    console.log(error); // 在控制台印出錯誤訊息，方便程式員除錯

    // 設定預設值，如果沒有特定錯誤碼就用預設的
    const statusCode = error.code ?? 401; // ??意思是「如果為空就用401」
    const statusText = error.status ?? "error";
    const message = error.message ?? "身分驗證錯誤，請洽管理人員";

    // 告訴客人出錯了
    res.status(statusCode).json({
      status: statusText,
      message, // message: message 的簡寫
    });
  }
});

// 🔍 功能2：搜尋使用者
// 就像在班級名冊中找特定的同學
router.get("/search", (req, res) => {
  // 網址參數(查詢參數)會被整理到 req 中的 query 裡
  // 例如：/api/users/search?key=小明
  const key = req.query.key; // 取得使用者想搜尋的關鍵字

  res.status(200).json({
    status: "success", // 告訴客人：「搜尋成功！」
    data: { key }, // 把搜尋的關鍵字回傳給客人看
    message: "搜尋使用者 成功", // 給客人看的說明
  });
});

// 🧪 測試用API（開發階段用）
router.get("/test-reset-email", async (req, res) => {
  try {
    const { testEmailConnection } = await import("../utils/email-service.js");
    const isConnected = await testEmailConnection();

    res.status(200).json({
      status: isConnected ? "success" : "error",
      message: isConnected ? "Gmail SMTP 連線正常" : "Gmail SMTP 連線失敗",
      data: { connected: isConnected },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "測試失敗",
      data: { error: error.message },
    });
  }
});

// ==== 取得收藏列表 emma1====
router.get("/favorites", checkToken, async (req, res) => {
  try {
    // 從 token 中取得 email
    const { email } = req.decoded;

    // 根據 email 查詢 user_id
    const [users] = await connection.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({ status: "error", message: "用戶不存在" });
    }
    const userId = users[0].id;

    const [favorites] = await connection.execute(
      //MySQL 在做 UNION 或 UNION ALL 時，不同 SELECT 中的文字欄位使用了不同的 collation。MySQL 要求在 UNION 的每個 SELECT 對應欄位的 collation 必須一致，否則就會報這個錯。
      `
      SELECT 
          f.id AS favorite_id,
          'ticket' AS type,
          t.id AS ticket_id,
          NULL AS trip_id,
          t.name AS name,
          ts.price,
          c.name AS city_name,
          r.name AS region_name,
          ty.name AS type_name,
          a.name AS act_name,
          ti.path AS image,
          NULL AS main_cate_name,
          NULL AS sub_cate_name,
          f.created_at
      FROM user_favorites f
      JOIN tickets t ON f.ticket_id = t.id
      LEFT JOIN (
          SELECT ticket_id, price
          FROM ticket_specs
          WHERE (ticket_id, id) IN (
              SELECT ticket_id, MIN(id) FROM ticket_specs GROUP BY ticket_id
          )
      ) ts ON ts.ticket_id = t.id
      LEFT JOIN (
          SELECT ticket_id, path
          FROM ticket_images
          WHERE (ticket_id, id) IN (
              SELECT ticket_id, MIN(id) FROM ticket_images GROUP BY ticket_id
          )
      ) ti ON ti.ticket_id = t.id
      LEFT JOIN cities c ON t.city_id = c.id
      LEFT JOIN regions r ON t.region_id = r.id
      LEFT JOIN acts a ON t.act_id = a.id
      LEFT JOIN types ty ON t.type_id = ty.id
      WHERE f.user_id = ? AND f.ticket_id IS NOT NULL

      UNION ALL

      SELECT 
          f.id AS favorite_id,
          'trip' AS type,
          NULL AS ticket_id,
          tr.id AS trip_id,
          tr.name AS name,
          tr.price,
          c.name AS city_name,
          r.name AS region_name,
          NULL AS type_name,
          NULL AS act_name,
          ti.file_name AS image,
          mc.name AS main_cate_name,
          sc.name AS sub_cate_name,
          f.created_at
      FROM user_favorites f
      JOIN trips tr ON f.trip_id = tr.id
      LEFT JOIN (
          SELECT trip_id, file_name
          FROM trip_images
          WHERE (trip_id, id) IN (
              SELECT trip_id, MIN(id) FROM trip_images GROUP BY trip_id
          )
      ) ti ON ti.trip_id = tr.id
      LEFT JOIN cities c ON tr.city_id = c.id
      LEFT JOIN regions r ON tr.region_id = r.id
      LEFT JOIN sub_cate sc ON tr.sub_cate_id = sc.id
      LEFT JOIN main_cate mc ON tr.main_cate_id = mc.id
      WHERE f.user_id = ? AND f.trip_id IS NOT NULL

      ORDER BY created_at DESC;

      `,
      [userId, userId] //兩種類型商品，故要放兩次
    );

    // 3. 處理圖片路徑，回傳給前端完整的 URL
    const processedFavorites = favorites.map((fav) => {
      let imagePath = fav.image;
      if (imagePath) {
        if (fav.type === "ticket") {
          imagePath = `/ticket_img/${imagePath}`;
        } else if (fav.type === "trip") {
          imagePath = `/trip_img/cover_images/${imagePath}`;
        }
      }
      return { ...fav, image: imagePath || "/default-image.jpg" }; // 提供預設圖片
    });

    res.status(200).json({ status: "success", data: processedFavorites });
  } catch (error) {
    console.error("取得收藏列表時發生錯誤:", error);
    res.status(500).json({ status: "error", message: "取得收藏失敗" });
  }
});

// 👤 功能3：獲取特定使用者的詳細資訊
// 就像在通訊錄中查找特定人的資料
router.get("/:id", async (req, res) => {
  try {
    // 嘗嘗看能不能成功
    // 路由參數：從網址中取得使用者的帳號
    // 例如：/api/users/john 中的 john 就是 id
    const email = req.params.id;

    // 檢查是否有提供帳號
    if (!email) {
      const err = new Error("請提供使用者 ID"); // 建立一個錯誤訊息
      err.code = 400; // 設定錯誤代碼：400代表「客戶訊息有問題」
      err.status = "fail"; // 設定狀態
      throw err; // 丟出錯誤，跳到catch區塊
    }

    // 從資料庫中搜尋這個帳號的使用者
    const sqlCheck1 = "SELECT * FROM `users` WHERE `email` = ?;";
    let user = await connection
      .execute(sqlCheck1, [email]) // 執行SQL指令，?會被更換成account的值
      .then(([result]) => {
        // 等執行完成後
        return result[0]; // 取第一筆結果（帳號是唯一的）
      });

    // 檢查是否找到這個使用者
    if (!user) {
      const err = new Error("找不到使用者"); // 建立錯誤訊息
      err.code = 404; // 404代表「找不到資料」
      err.status = "fail";
      throw err;
    }

    // 從使用者資料中移除敏感資訊（id和密碼）
    // 就像是把身分證上的敏感資訊遮起來
    const { id, password, ...data } = user;

    // 成功回傳使用者資料（但不包含id和密碼）
    res.status(200).json({
      status: "success", // 告訴客人：「找到了！」
      data: data, // 使用者的安全資料（不包含密碼）
      message: "查詢成功", // 給客人看的說明
    });
  } catch (error) {
    // 如果出錯的話
    // 捕獲錯誤處理：跟上面一樣的錯誤處理機制
    console.log(error);
    const statusCode = error.code ?? 401;
    const statusText = error.status ?? "error";
    const message = error.message ?? "身分驗證錯誤，請洽管理人員";
    res.status(statusCode).json({
      status: statusText,
      message, // message: message
    });
  }
});

// ➕ 功能4：新增一個使用者（註冊功能）
// 就像在學校辦理入學手續
router.post("/", upload.none(), async (req, res) => {
  try {
    // 嘗嘗看能不能成功註冊
    // 從表單中取得使用者填寫的資料
    // 就像從報名表上看學生填寫的姓名、密碼、電子信箱
    const { name, password, email, nickname } = req.body;
    // console.log({ account, password, mail });  // 這行被註解掉了，原本是用來除錯的

    // 檢查必填欄位：就像老師檢查學生是否把表單填完整
    if (!name || !password || !email) {
      // 如果有任何一個欄位沒填，就建立一個錯誤訊息
      const err = new Error("請提供完整的使用者資訊"); // 就像老師說：「表單沒填完整！」
      err.code = 400; // 設定錯誤代碼：400代表「客戶資訊有問題」
      err.status = "fail"; // 設定狀態：「失敗」
      throw err; // 丟出錯誤，跳到catch區塊處理
    }

    // 檢查帳號有沒有被使用過：就像檢查學號是否已經存在
    const sqlCheck1 = "SELECT * FROM `users` WHERE `email` = ?;";
    let user = await connection
      .execute(sqlCheck1, [email]) // 執行SQL查詢，?會被更換成account的值
      .then(([result]) => {
        // 等查詢結果回來
        return result[0]; // 取第一筆結果（如果有的話）
      });

    // 如果找到了，表示這個帳號已經被使用了
    if (user) {
      const err = new Error("提供的註冊內容已被使用1"); // 就像說：「這個帳號已經有人用了！」
      err.code = 400;
      err.status = "fail";
      throw err; // 丟出錯誤，不讓註冊繼續
    }

    // 把密碼加密：就像是把密碼放進保險箱，防止被偷看
    // bcrypt.hash 會把簡單的密碼變成複雜的密碼，10是加密強度
    const hashedPassword = await bcrypt.hash(password, 10);

    // 建立 SQL 指令：就像寫一張「請幫我新增一筆資料」的便條
    const sql =
      "INSERT INTO `users` (name, password, email, nickname) VALUES (?, ?, ?, ?);";
    // 執行 SQL 指令，把新使用者的資料存入資料庫
    await connection.execute(sql, [name, hashedPassword, email, nickname]);

    // 註冊成功！告訴客人好消息
    res.status(201).json({
      // 201代表「已建立新資料」
      status: "success", // 告訴客人：「註冊成功！」
      data: {}, // 空資料（不回傳敏感資訊）
      message: "新增一個使用者 成功", // 給客人看的歡迎訊息
    });
  } catch (error) {
    // 如果註冊過程中出錯的話
    // 捕獲錯誤處理：就像是處理報名出錯的情況
    console.log(error); // 在控制台印出錯誤訊息，幫助程式員除錯

    // 設定預設值，防止系統崩潰
    const statusCode = error.code ?? 500; // 如果沒有错誤碼就用500（伺服器內部錯誤）
    const statusText = error.status ?? "error";
    const message = error.message ?? "註冊失敗，請洽管理人員";

    // 告訴客人註冊失敗了
    res.status(statusCode).json({
      status: statusText,
      message, // message: message 的簡寫
    });
  }
});

// ✏️ 功能5：更新特定使用者的資訊
// 需要登入狀態才能使用，使用checkToken中間件驗證
router.put("/profile", checkToken, upload.none(), async (req, res) => {
  try {
    // 從JWT token中取得用戶email
    const { email } = req.decoded;
    console.log(`更新會員資料: ${email}`);

    // 從請求中取得要更新的資料
    const { name, nickname, phone, address, birthday, gender } = req.body;

    // 基本驗證：姓名是必填的
    if (!name || name.trim() === "") {
      const err = new Error("姓名不可為空");
      err.code = 400;
      err.status = "fail";
      throw err;
    }

    // 處理生日格式：將 ISO 字符串轉換為 YYYY-MM-DD 格式
    let formattedBirthday = safeDateFormat(birthday);

    // // 有時區問題暫不使用
    // if (birthday) {
    //   try {
    //     const date = new Date(birthday);
    //     if (!isNaN(date.getTime())) {
    //       // 格式化為 YYYY-MM-DD
    //       formattedBirthday = date.toISOString().split("T")[0];
    //     }
    //   } catch (dateError) {
    //     console.log("生日格式錯誤:", dateError);
    //     formattedBirthday = null;
    //   }
    // }

    // 檢查該用戶是否存在
    const sqlCheck = "SELECT * FROM `users` WHERE `email` = ?;";
    let user = await connection.execute(sqlCheck, [email]).then(([result]) => {
      return result[0];
    });

    if (!user) {
      const err = new Error("用戶不存在");
      err.code = 404;
      err.status = "fail";
      throw err;
    }

    // 更新用戶資料的SQL語句
    const sqlUpdate = `
      UPDATE users 
      SET name = ?, nickname = ?, phone = ?, address = ?, birthday = ?, gender = ?, updated_at = CURRENT_TIMESTAMP
      WHERE email = ?
    `;

    // 執行更新
    await connection.execute(sqlUpdate, [
      name.trim(),
      nickname ? nickname.trim() : null,
      phone ? phone.trim() : null,
      address ? address.trim() : null,
      formattedBirthday, // 使用安全格式化的日期
      gender || null,
      email,
    ]);

    // 重新查詢更新後的用戶資料
    const sqlGetUpdated = "SELECT * FROM `users` WHERE `email` = ?;";
    const updatedUser = await connection
      .execute(sqlGetUpdated, [email])
      .then(([result]) => {
        return result[0];
      });

    // 製作新的JWT token（包含更新後的資料）
    const token = jwt.sign(
      {
        id: updatedUser.id,
        email: updatedUser.email,
        nickname: updatedUser.nickname,
        name: updatedUser.name,
        phone: updatedUser.phone,
        address: updatedUser.address,
        birthday: safeDateFormat(updatedUser.birthday),
        gender: updatedUser.gender,
        avatar_url: updatedUser.avatar_url,
        role: updatedUser.role,
      },
      secretKey,
      { expiresIn: "30m" }
    );

    // 檢查是否為 Google 專用密碼
    let hasRealPassword = false;
    if (updatedUser.password && updatedUser.password.startsWith("$2b$")) {
      const isGoogleAuthPassword = await bcrypt.compare(
        "GOOGLE_AUTH_USER",
        updatedUser.password
      );
      hasRealPassword = !isGoogleAuthPassword;
    }

    // 準備返回給前端的用戶資料（包含前端需要的欄位）
    const userResponse = {
      id: updatedUser.id,
      email: updatedUser.email,
      nickname: updatedUser.nickname,
      name: updatedUser.name,
      phone: updatedUser.phone,
      address: updatedUser.address,
      birthday: safeDateFormat(updatedUser.birthday),
      gender: updatedUser.gender,
      avatar_url: updatedUser.avatar_url,
      role: updatedUser.role,
      firebase_uid: updatedUser.firebase_uid, // 前端需要此欄位判斷是否為 Google 用戶
      password: hasRealPassword ? "****" : null, // 只有真正的傳統密碼才返回 ****
    };

    // 成功回應
    res.status(200).json({
      status: "success",
      message: "個人資料更新成功",
      data: {
        user: userResponse,
        token: token,
      },
    });
  } catch (error) {
    console.log(error);

    // 確保 statusCode 是數字，處理 MySQL 錯誤
    let statusCode = 500; // 預設伺服器錯誤
    let statusText = "error";
    let message = "更新個人資料失敗，請洽管理人員";

    // 處理特定的錯誤類型
    if (typeof error.code === "number") {
      // 如果是 HTTP 錯誤碼（我們自己拋出的錯誤）
      statusCode = error.code;
      statusText = error.status || "fail";
      message = error.message;
    } else if (error.code === "ER_TRUNCATED_WRONG_VALUE") {
      // MySQL 日期格式錯誤
      statusCode = 400;
      statusText = "fail";
      message = "日期格式不正確，請檢查生日格式";
    } else if (error.code && error.code.startsWith("ER_")) {
      // 其他 MySQL 錯誤
      statusCode = 400;
      statusText = "fail";
      message = "資料格式不正確，請檢查輸入內容";
    }

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// // 🗑️ 功能6：刪除特定使用者
// // 就像是從班級名冊中刪除轉學的學生
// router.delete("/:id", (req, res) => {
//   // 從網址中取得要刪除的使用者ID
//   const id = req.params.id;

//   // 目前只是回傳成功訊息，還沒有實際刪除功能
//   res.status(200).json({
//     status: "success", // 告訴客人：「刪除成功！」
//     data: { id }, // 回傳被刪除的使用者ID
//     message: `已成功刪除 ${id} 使用者`, // 告訴客人刪除了哪個使用者
//   });
// });

// 🔐 功能7：使用者登入
// 就像是在學校門口檢查學生證，確認身分後才能進入
router.post("/login", upload.none(), async (req, res) => {
  try {
    // 嘗嘗看能不能成功登入
    // 從表單中取得使用者填寫的帳號和密碼
    const { email, password } = req.body;
    console.log(email); // 在控制台顯示是哪個帳號在嘗試登入

    // 從資料庫中查找這個帳號的使用者資料
    const sqlCheck1 = "SELECT * FROM `users` WHERE `email` = ?";
    let user = await connection
      .execute(sqlCheck1, [email]) // 執行SQL查詢
      .then(([result]) => {
        return result[0]; // 取第一筆結果
      });

    // console.log(user);  // 這行被註解掉了，原本是用來除錯的

    // 檢查：如果資料庫中沒有這個帳號
    if (!user) {
      const err = new Error("帳號或密碼錯誤1"); // 為了安全，不說明究竟是帳號還是密碼錯誤
      err.code = 400;
      err.status = "error";
      throw err; // 丟出錯誤，停止登入程序
    }

    // 檢查密碼：支援雙重登入方式
    let isMatch = false;

    // 如果用戶有正常的 bcrypt 密碼，進行比對 (多餘了 debug)
    if (user.password) {
      isMatch = await bcrypt.compare(password, user.password);
    }
    // 如果用戶只有 Google 登入（密碼是特殊標記），不允許傳統登入
    else if (user.firebase_uid && user.password) {
      const err = new Error(
        "此帳號目前僅支援 Google 登入，請使用 Google 登入方式"
      );
      err.code = 400;
      err.status = "error";
      throw err;
    }
    // 如果完全沒有密碼
    else {
      const err = new Error("帳號或密碼錯誤2");
      err.code = 400;
      err.status = "error";
      throw err;
    }

    if (!isMatch) {
      const err = new Error("帳號或密碼錯誤3"); // 密碼不對，但為了安全不明說
      err.code = 400;
      err.status = "error";
      throw err; // 丟出錯誤，登入失敗
    }

    // 格式化birthday為YYYY-MM-DD格式
    let formattedBirthday = safeDateFormat(user.birthday);

    // // 這作法會有時區問題
    // if (user.birthday) {
    //   try {
    //     const date = new Date(user.birthday);
    //     if (!isNaN(date.getTime())) {
    //       formattedBirthday = date.toISOString().split("T")[0];
    //     }
    //   } catch (dateError) {
    //     console.log("日期格式化錯誤:", dateError);
    //     formattedBirthday = null;
    //   }
    // }

    console.log(user);

    // 密碼正確！製作一個登入証明（JWT Token）
    // 就像是發給學生一張「今日已登入」的通行證
    const token = jwt.sign(
      {
        // 在証明上記錄使用者的基本資料
        id: user.id,
        email: user.email, // 使用者信箱
        nickname: user.nickname,
        name: user.name, // 使用者帳號
        phone: user.phone,
        address: user.address,
        birthday: formattedBirthday,
        gender: user.gender,
        avatar_url: user.avatar_url,
        role: user.role,
      },
      secretKey, // 用祕密金鑰加密証明，防止被假造
      { expiresIn: "30m" } // 証明30分鐘後就會過期，需要重新登入
    );

    // 檢查是否為 Google 專用密碼（雖然理論上傳統登入不應該有，但保持一致性）
    let hasRealPassword = false;
    if (user.password && user.password.startsWith("$2b$")) {
      const isGoogleAuthPassword = await bcrypt.compare(
        "GOOGLE_AUTH_USER",
        user.password
      );
      hasRealPassword = !isGoogleAuthPassword;
    }

    const newUser = {
      // 在証明上記錄使用者的基本資料
      id: user.id,
      email: user.email, // 使用者信箱
      nickname: user.nickname,
      name: user.name, // 使用者帳號
      phone: user.phone,
      address: user.address,
      birthday: formattedBirthday,
      gender: user.gender,
      avatar_url: user.avatar_url,
      role: user.role,
      firebase_uid: user.firebase_uid, // 前端需要此欄位判斷是否為 Google 用戶
      password: hasRealPassword ? "****" : null, // 只有真正的傳統密碼才返回 ****
    };

    // 登入成功！把証明給使用者
    res.status(200).json({
      status: "success", // 告訴使用者：「登入成功！」
      message: "登入成功", // 歡迎訊息
      data: { token, user: newUser }, // 把登入証明給使用者保存
    });
  } catch (error) {
    // 如果登入過程中出錯的話
    // 捕獲錯誤處理：跟註冊功能一樣的錯誤處理機制
    console.log(error); // 在控制台印出錯誤訊息

    const statusCode = error.code ?? 400;
    const statusText = error.status ?? "error";
    const message = error.message ?? "登入失敗，請洽管理人員";

    // 告訴使用者登入失敗了
    res.status(statusCode).json({
      status: statusText,
      message, // message: message 的簡寫
    });
  }
});

// 🚪 功能8：使用者登出
// 就像是在學校門口交回通行證，說「我要回家了」
router.post("/logout", checkToken, async (req, res) => {
  try {
    // 嘗嘗看能不能成功登出
    // 從登入証明中取得使用者的帳號
    const { email } = req.decoded;

    // 確認這個帳號真的存在於資料庫中
    const sqlCheck1 = "SELECT * FROM `users` WHERE `email` = ?;";
    let user = await connection.execute(sqlCheck1, [email]).then(([result]) => {
      return result[0];
    });

    // 如果找不到這個使用者，表示有問題
    if (!user) {
      const err = new Error("登出失敗"); // 可能是帳號已被刪除或者証明有問題
      err.code = 401; // 401代表「無權限」
      err.status = "error";
      throw err;
    }

    // 製作一個已過期的証明，讓舊的登入証明失效
    // 就像是把通行證撰成「已失效」
    const token = jwt.sign(
      {
        message: "過期的token", // 標記為已過期的証明
      },
      secretKey,
      { expiresIn: "-10s" } // 設定-10秒，表示10秒前就過期了
    );

    // 登出成功！
    res.status(200).json({
      status: "success", // 告訴使用者：「登出成功！」
      message: "登出成功", // 道別訊息
      data: token, // 給一個已過期的証明，讓舊証明失效
    });
  } catch (error) {
    // 如果登出過程中出錯的話
    // 捕獲錯誤處理
    console.log(error);
    const statusCode = error.code ?? 400;
    const statusText = error.status ?? "error";
    const message = error.message ?? "登出失敗，請洽管理人員";
    res.status(statusCode).json({
      status: statusText,
      message, // message: message
    });
  }
});

// 📊 功能9：檢查登入狀態
// 就像是問「我還有沒有權限進入學校？」
router.post("/status", checkToken, async (req, res) => {
  try {
    // 嘗嘗看能不能成功確認狀態
    // 從登入証明中取得使用者的帳號
    const { email } = req.decoded;

    // 確認這個帳號仍然存在於資料庫中（沒有被刪除）
    const sqlCheck1 = "SELECT * FROM `users` WHERE `email` = ?;";
    let user = await connection.execute(sqlCheck1, [email]).then(([result]) => {
      return result[0];
    });

    // 如果找不到這個使用者，表示帳號已被刪除或有問題
    if (!user) {
      const err = new Error("請登入"); // 要求重新登入
      err.code = 401; // 401代表「無權限」
      err.status = "error";
      throw err;
    }

    // 格式化birthday為YYYY-MM-DD格式/使用安全的日期格式化
    let formattedBirthday = safeDateFormat(user.birthday);

    // 狀態正常！產生一個新的登入証明（就像續籤通行證）
    const token = jwt.sign(
      {
        // 用最新的使用者資料製作証明
        id: user.id,
        email: user.email, // 使用者信箱
        nickname: user.nickname,
        name: user.name, // 使用者帳號
        phone: user.phone,
        address: user.address,
        birthday: formattedBirthday,
        gender: user.gender,
        avatar_url: user.avatar_url,
        role: user.role,
      },
      secretKey,
      { expiresIn: "30m" } // 新証明又可以用30分鐘
    );

    // 檢查是否為 Google 專用密碼
    let hasRealPassword = false;
    if (user.password && user.password.startsWith("$2b$")) {
      const isGoogleAuthPassword = await bcrypt.compare(
        "GOOGLE_AUTH_USER",
        user.password
      );
      hasRealPassword = !isGoogleAuthPassword; // 不是 Google 專用密碼才算有真正的密碼
    }

    const newUser = {
      // 在証明上記錄使用者的基本資料
      id: user.id,
      email: user.email, // 使用者信箱
      nickname: user.nickname,
      name: user.name, // 使用者帳號
      phone: user.phone,
      address: user.address,
      birthday: formattedBirthday,
      gender: user.gender,
      avatar_url: user.avatar_url,
      role: user.role,
      firebase_uid: user.firebase_uid, // 前端需要此欄位判斷是否為 Google 用戶
      password: hasRealPassword ? "****" : null, // 只有真正的傳統密碼才返回 ****
    };

    // 告訴使用者：「你還在登入狀態！」
    res.status(200).json({
      status: "success", // 狀態正常
      message: "處於登入狀態", // 確認訊息
      data: { token, user: newUser }, // 給新的登入証明
    });
  } catch (error) {
    // 捕獲錯誤
    console.log(error);
    const statusCode = error.code ?? 401;
    const statusText = error.status ?? "error";
    const message = error.message ?? "身分驗證錯誤，請洽管理人員";
    res.status(statusCode).json({
      status: statusText,
      message, // message: message
    });
  }
});

// 📧 功能10：發送密碼重設連結
// 就像是幫忘記密碼的學生發通知單回家
router.post("/forgot-password", upload.none(), async (req, res) => {
  try {
    // 從表單中取得使用者填寫的Email
    const { email } = req.body;
    console.log(`🔐 密碼重設申請: ${email}`);

    // 基本驗證
    if (!email) {
      const err = new Error("請輸入 Email 地址");
      err.code = 400;
      err.status = "error";
      throw err;
    }

    // Email格式驗證
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      const err = new Error("Email 格式不正確");
      err.code = 400;
      err.status = "error";
      throw err;
    }

    // 檢查用戶是否存在
    const sqlCheck =
      "SELECT id, name, nickname, email FROM users WHERE email = ?";
    const [users] = await connection.execute(sqlCheck, [email]);

    if (users.length === 0) {
      // 🔒 安全考量：即使用戶不存在也返回成功訊息，避免Email枚舉攻擊
      res.status(200).json({
        status: "success",
        message: "如果該 Email 已註冊，重設連結將會發送至您的信箱",
        data: {},
      });
      return;
    }

    const user = users[0];

    // 生成重設Token
    const resetToken = generateResetToken(user.id, email);

    // 構建重設連結
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    // 取得用戶顯示名稱（優先使用暱稱）
    const displayName = user.nickname || user.name || "會員";

    // 發送重設郵件
    const emailResult = await sendPasswordResetEmail(
      email,
      resetLink,
      displayName
    );

    if (!emailResult.success) {
      console.error("郵件發送失敗:", emailResult.error);
      const err = new Error("郵件發送失敗，請稍後再試");
      err.code = 500;
      err.status = "error";
      throw err;
    }

    // 記錄成功申請（方便追蹤和除錯）
    console.log(`✅ 密碼重設連結已發送至: ${email}`);

    // 成功回應
    res.status(200).json({
      status: "success",
      message: "重設連結已發送至您的信箱，請查收",
      data: {},
    });
  } catch (error) {
    // 錯誤處理：和你現有的錯誤處理方式一致
    console.log("發送密碼重設連結錯誤:", error);
    const statusCode = error.code ?? 500;
    const statusText = error.status ?? "error";
    const message = error.message ?? "系統錯誤，請稍後再試";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// 🔐 功能11：重設密碼(for email)
// 就像是學生拿著通知單回來重新設定學生證密碼
router.post("/reset-password", upload.none(), async (req, res) => {
  try {
    // 從表單中取得Token和新密碼
    const { token, newPassword } = req.body;
    console.log(`🔐 處理密碼重設請求`);

    // 基本驗證
    if (!token || !newPassword) {
      const err = new Error("缺少必要參數");
      err.code = 400;
      err.status = "error";
      throw err;
    }

    // 密碼長度驗證
    if (newPassword.length < 6) {
      const err = new Error("密碼至少需要 6 個字元");
      err.code = 400;
      err.status = "error";
      throw err;
    }

    // 驗證重設Token
    const tokenResult = verifyResetToken(token);

    if (!tokenResult.valid) {
      const err = new Error(tokenResult.error);
      err.code = 400;
      err.status = "error";
      throw err;
    }

    console.log(`🔍 Token驗證成功，用戶: ${tokenResult.email}`);

    // 再次確認用戶存在（雙重驗證）
    const sqlCheck = "SELECT id, email FROM users WHERE id = ? AND email = ?";
    const [users] = await connection.execute(sqlCheck, [
      tokenResult.userId,
      tokenResult.email,
    ]);

    if (users.length === 0) {
      const err = new Error("用戶不存在或已被刪除");
      err.code = 400;
      err.status = "error";
      throw err;
    }

    // 加密新密碼：和你現有的註冊功能一樣的加密方式
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密碼到資料庫
    const sqlUpdate =
      "UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?";
    const [updateResult] = await connection.execute(sqlUpdate, [
      hashedPassword,
      tokenResult.userId,
    ]);

    if (updateResult.affectedRows === 0) {
      throw new Error("密碼更新失敗");
    }

    // 記錄成功重設
    console.log(`✅ 密碼重設成功: ${tokenResult.email}`);

    // 成功回應
    res.status(200).json({
      status: "success",
      message: "密碼重設成功！請使用新密碼登入",
      data: {},
    });
  } catch (error) {
    // 錯誤處理：保持和你現有風格一致
    console.log("重設密碼錯誤:", error);
    const statusCode = error.code ?? 500;
    const statusText = error.status ?? "error";
    const message = error.message ?? "系統錯誤，請稍後再試";

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// 🖼️ 功能12：頭像上傳
// 頭像上傳路由
router.post(
  "/avatar",
  checkToken,
  avatarUpload.single("avatar"),
  async (req, res) => {
    try {
      // 從 JWT token 中取得用戶 email
      const { email } = req.decoded;
      console.log(`用戶 ${email} 上傳頭像`);

      // 檢查是否有上傳檔案
      if (!req.file) {
        return res.status(400).json({
          status: "error",
          message: "請選擇要上傳的頭像檔案",
        });
      }

      const fileName = req.file.filename;
      const avatarUrl = `/uploads/avatars/${fileName}`;

      console.log(`頭像檔案: ${fileName}`);

      // 檢查用戶是否存在，並取得舊頭像
      const sqlCheck = "SELECT id, avatar_url FROM users WHERE email = ?";
      const [users] = await connection.execute(sqlCheck, [email]);

      if (users.length === 0) {
        // 用戶不存在，刪除已上傳的檔案
        fs.unlinkSync(req.file.path);
        return res.status(404).json({
          status: "error",
          message: "用戶不存在",
        });
      }

      const user = users[0];
      const oldAvatarUrl = user.avatar_url;

      // 更新資料庫中的頭像路徑
      const sqlUpdate =
        "UPDATE users SET avatar_url = ?, updated_at = NOW() WHERE email = ?";
      await connection.execute(sqlUpdate, [avatarUrl, email]);

      // 刪除舊頭像檔案（如果不是預設頭像）
      if (
        oldAvatarUrl &&
        !oldAvatarUrl.includes("default-avatar") &&
        !oldAvatarUrl.includes("avatar1.jpg")
      ) {
        try {
          const oldFilePath = path.join("./public", oldAvatarUrl);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
            console.log(`已刪除舊頭像: ${oldFilePath}`);
          }
        } catch (deleteError) {
          console.log("刪除舊頭像失敗:", deleteError.message);
        }
      }

      // 重新查詢更新後的完整用戶資料
      const sqlGetUser = "SELECT * FROM users WHERE email = ?";
      const [updatedUsers] = await connection.execute(sqlGetUser, [email]);
      const updatedUser = updatedUsers[0];

      // 生成新的 JWT token（包含新頭像）
      const newToken = jwt.sign(
        {
          email: updatedUser.email,
          nickname: updatedUser.nickname,
          name: updatedUser.name,
          phone: updatedUser.phone,
          address: updatedUser.address,
          birthday: safeDateFormat(updatedUser.birthday),
          gender: updatedUser.gender,
          avatar_url: updatedUser.avatar_url,
          role: updatedUser.role,
        },
        secretKey,
        { expiresIn: "30m" }
      );

      // 檢查是否為 Google 專用密碼
      let hasRealPassword = false;
      if (updatedUser.password && updatedUser.password.startsWith("$2b$")) {
        const isGoogleAuthPassword = await bcrypt.compare(
          "GOOGLE_AUTH_USER",
          updatedUser.password
        );
        hasRealPassword = !isGoogleAuthPassword;
      }

      // 準備返回的用戶資料
      const userResponse = {
        id: updatedUser.id,
        email: updatedUser.email,
        nickname: updatedUser.nickname,
        name: updatedUser.name,
        phone: updatedUser.phone,
        address: updatedUser.address,
        birthday: safeDateFormat(updatedUser.birthday),
        gender: updatedUser.gender,
        avatar_url: updatedUser.avatar_url,
        role: updatedUser.role,
        firebase_uid: updatedUser.firebase_uid, // 前端需要此欄位判斷是否為 Google 用戶
        password: hasRealPassword ? "****" : null, // 只有真正的傳統密碼才返回 ****
      };

      // 成功回應
      res.status(200).json({
        status: "success",
        message: "頭像更新成功！",
        data: {
          user: userResponse,
          avatar_url: avatarUrl,
          token: newToken,
        },
      });
    } catch (error) {
      console.error("頭像上傳處理錯誤:", error);

      // 如果處理過程中出錯，刪除已上傳的檔案
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      // multer 特定錯誤處理
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          status: "error",
          message: "檔案大小超過 2MB 限制",
        });
      }

      // 一般錯誤處理（沿用你的風格）
      const statusCode = error.code ?? 500;
      const statusText = error.status ?? "error";
      const message = error.message ?? "頭像上傳失敗，請稍後再試";

      res.status(statusCode).json({
        status: statusText,
        message,
      });
    }
  }
);

// 功能13：修改密碼
router.put("/change-password", checkToken, upload.none(), async (req, res) => {
  try {
    // 從 JWT token 中取得用戶 email
    const { email } = req.decoded;
    console.log(`用戶 ${email} 申請修改密碼`);

    // 從表單中取得舊密碼和新密碼
    const { currentPassword, newPassword } = req.body;

    // 基本驗證
    if (!currentPassword || !newPassword) {
      const err = new Error("請提供目前密碼和新密碼");
      err.code = 400;
      err.status = "fail";
      throw err;
    }

    // 新密碼長度驗證
    if (newPassword.length < 6) {
      const err = new Error("新密碼至少需要 6 個字元");
      err.code = 400;
      err.status = "fail";
      throw err;
    }

    // 檢查新密碼是否與舊密碼相同
    if (currentPassword === newPassword) {
      const err = new Error("新密碼不能與目前密碼相同");
      err.code = 400;
      err.status = "fail";
      throw err;
    }

    // 從資料庫中查找用戶
    const sqlCheck = "SELECT * FROM `users` WHERE `email` = ?";
    const user = await connection
      .execute(sqlCheck, [email])
      .then(([result]) => {
        return result[0];
      });

    // 檢查用戶是否存在
    if (!user) {
      const err = new Error("用戶不存在");
      err.code = 404;
      err.status = "fail";
      throw err;
    }

    // 驗證目前密碼是否正確
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      const err = new Error("目前密碼不正確");
      err.code = 400;
      err.status = "fail";
      throw err;
    }

    console.log(`用戶 ${email} 目前密碼驗證通過`);

    // 加密新密碼
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // 更新資料庫中的密碼
    const sqlUpdate =
      "UPDATE `users` SET `password` = ?, `updated_at` = CURRENT_TIMESTAMP WHERE `email` = ?";

    const [updateResult] = await connection.execute(sqlUpdate, [
      hashedNewPassword,
      email,
    ]);

    // 檢查是否更新成功
    if (updateResult.affectedRows === 0) {
      throw new Error("密碼更新失敗，請稍後再試");
    }

    console.log(`用戶 ${email} 密碼修改成功`);

    // 成功回應（不回傳新的 token，讓用戶重新登入更安全）
    res.status(200).json({
      status: "success",
      message: "密碼修改成功！為了安全起見，請重新登入",
      data: {},
    });
  } catch (error) {
    // 錯誤處理：保持與你現有風格一致
    console.log("修改密碼錯誤:", error);

    // 確保 statusCode 是數字
    let statusCode = 500;
    let statusText = "error";
    let message = "修改密碼失敗，請洽管理人員";

    // 處理特定的錯誤類型
    if (typeof error.code === "number") {
      statusCode = error.code;
      statusText = error.status || "fail";
      message = error.message;
    }

    res.status(statusCode).json({
      status: statusText,
      message,
    });
  }
});

// 🔍 輔助函數：檢查登入証明
// 這個函數就像學校的門當，檢查每個人的通行證是否有效
function checkToken(req, res, next) {
  // 從請求標頭中取得登入証明
  // 就像是看來訪者有沒有帶身分證
  let token = req.get("Authorization");
  // console.log(token); // 在控制台顯示收到的証明，方便除錯

  // 檢查是否有証明，且是否以"Bearer "開頭（標準格式）
  if (token && token.includes("Bearer ")) {
    // 移除"Bearer "的部分，只保留真正的証明內容
    // slice(7)意思是從第7個字元開始截取（"Bearer "有等7個字元）
    token = token.slice(7);

    // 驗證証明是否有效：就像是檢查身分證的真假
    jwt.verify(token, secretKey, (error, decoded) => {
      if (error) {
        // 如果証明有問題（過期、被粄改、格式錯誤等）
        console.log(error); // 印出錯誤訊息
        res.status(401).json({
          // 401代表「無權限」
          status: "error",
          message: "登入驗證失效，請重新登入", // 要求重新登入
        });
        return; // 結束函數，不讓使用者進入
      }
      // 証明有效！把証明中的使用者資訊存到req中，供後續使用
      req.decoded = decoded;
      next(); // 通行！讓使用者繼續使用其他功能
    });
  } else {
    // 如果沒有証明或格式不對
    res.status(401).json({
      status: "error",
      message: "無登入驗證資料，請重新登入", // 要求先去登入
    });
  }
}

// 🖼️ 輔助函數：取得隨機頭像
// 這個函數就像是去照相館幫新學生拍學生證照片
async function getRandomAvatar() {
  // 設定要去的API網址，這是一個免費提供隨機使用者資料的網站
  const API = "https://randomuser.me/api";

  try {
    // 嘗嘗看能不能成功取得照片
    // 向網站發出請求，就像是打電話問：「能給我一張隨機照片嗎？」
    const response = await fetch(API);

    // 檢查是否成功取得回應
    if (!response.ok)
      throw new Error(`${response.status}: ${response.statusText}`);

    // 把回應轉換成JSON格式，就像是把網站的回應轉成我們看得懂的格式
    const result = await response.json();

    // 從網站的回應中取得大尺寸的頭像照片網址
    // https://randomuser.me/api 的 API JSON檔中，results[0].picture.large 就是大頭像的網址
    return result.results[0].picture.large;
  } catch (error) {
    // 如果取得頭像失敗的話
    // 在控制台印出錯誤訊息，但不讓程式崩潰
    console.log("getRandomAvatar", error.message);
    return null; // 回傳null，表示沒有取得頭像
  }
}

/**
 * 輔助函數：安全的日期格式化函數 - 避免時區轉換問題
 * @param {string|Date} dateValue - 輸入的日期值
 * @returns {string|null} - YYYY-MM-DD 格式的日期字符串，或 null
 */
function safeDateFormat(dateValue) {
  if (!dateValue) return null;

  // 如果已經是 YYYY-MM-DD 格式，直接返回
  if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    console.log("日期已是正確格式:", dateValue);
    return dateValue;
  }

  // 如果是 ISO 字符串，提取日期部分（避免時區轉換）
  if (typeof dateValue === "string" && dateValue.includes("T")) {
    const datePart = dateValue.split("T")[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
      console.log("從ISO字符串提取日期:", dateValue, "->", datePart);
      return datePart;
    }
  }

  // 嘗試使用本地時間處理（避免UTC轉換）
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) {
      console.log("無效日期:", dateValue);
      return null;
    }

    // 使用本地時間方法，避免UTC轉換
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    const formatted = `${year}-${month}-${day}`;
    console.log("本地時間格式化:", dateValue, "->", formatted);
    return formatted;
  } catch (error) {
    console.error("日期處理錯誤:", error, "原始值:", dateValue);
    return null;
  }
}

router.get("/:uid/coupons", async (req, res) => {
  try {
    const uid = Number(req.params.uid || 0);
    const filter = req.query.filter || "all"; // all | unused | used
    const includeExpired = req.query.includeExpired === "1";
     const page = Math.max(parseInt(req.query.page || "1"), 1)
    const limit = 6;
    const offset = (page - 1) * limit;

    const where = ["uc.user_id = ?"];
    const vals = [uid];

    // 🔧 僅當「不含過期」時才加日期限制 🔧
    if (!includeExpired) {
      where.push("uc.valid_from <= CURDATE()");
      where.push("CURDATE() <= uc.valid_until");
    }

    if (filter === "unused") where.push("uc.used_at IS NULL");
    if (filter === "used") where.push("uc.used_at IS NOT NULL");

    const whereSql = "WHERE " + where.join(" AND ");

    const sql = `
      SELECT
        uc.id,
        c.code,
        c.name,
        -- 把折扣轉成人看得懂的字串
        CASE WHEN c.type = 1 THEN CONCAT(TRIM(TRAILING '.00' FROM c.value), ' 折')
             ELSE CONCAT(TRIM(TRAILING '.00' FROM c.value), ' 元折抵')
        END AS value,
        DATE_FORMAT(uc.valid_until, '%Y-%m-%d') AS valid_until,
        uc.used_at
      FROM user_coupons uc
      JOIN coupons c ON c.id = uc.coupon_id
      ${whereSql}
      ORDER BY uc.id DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await connection.execute(sql, [...vals, limit, offset]);

    const [cnt] = await connection.execute(
      `SELECT COUNT(*) AS total
       FROM user_coupons uc
       JOIN coupons c ON c.id = uc.coupon_id
       ${whereSql}`,
      vals
    );
    const total = cnt[0]?.total ?? 0;
    const totalPages = Math.max(Math.ceil(total / limit), 1);

    res.json({
      status: "success",
      data: rows,
      pagination: { total, page, limit, totalPages },
    });
  } catch (e) {
    console.error("USER_COUPONS_ERROR:", e?.message);
    res
      .status(500)
      .json({ status: "error", message: e?.message || "讀取失敗" });
  }
});

// ========== Google 登入 API ==========
router.post("/google-login", async (req, res) => {
  console.log("Google 登入 API 被呼叫");

  try {
    // 從 Header 取得 Firebase Token
    const firebaseToken = req.headers["firebase-token"];
    const { firebaseUid, email, name, photoURL } = req.body;

    console.log("接收到的資料:", { firebaseUid, email, name, photoURL });

    // 驗證 Firebase Token
    if (!firebaseToken) {
      return res.status(400).json({
        status: "error",
        message: "缺少 Firebase Token",
      });
    }

    const tokenVerification = await verifyFirebaseToken(firebaseToken);
    if (!tokenVerification.success) {
      return res.status(401).json({
        status: "error",
        message: "Firebase Token 驗證失敗",
      });
    }

    console.log("Firebase Token 驗證成功:", tokenVerification.data);

    // 檢查用戶是否已存在
    const [existingUsers] = await connection.execute(
      "SELECT * FROM users WHERE email = ? OR firebase_uid = ?",
      [email, firebaseUid]
    );

    let user;

    if (existingUsers.length > 0) {
      // 用戶已存在，處理帳號綁定
      user = existingUsers[0];

      // 如果是傳統帳號要綁定 Google（還沒有 firebase_uid）
      if (!user.firebase_uid) {
        await connection.execute(
          "UPDATE users SET firebase_uid = ?, avatar_url = ? WHERE id = ?",
          [firebaseUid, photoURL || user.avatar_url, user.id]
        );

        console.log("帳號綁定成功: 傳統帳號已綁定 Google 登入");

        // 重新取得更新後的用戶資料
        const [updatedUsers] = await connection.execute(
          "SELECT * FROM users WHERE id = ?",
          [user.id]
        );
        user = updatedUsers[0];
      }
      // 如果是 Google 帳號，但用戶之前設定過正常密碼（雙重登入帳號）
      else if (user.password && user.password.startsWith("$2b$")) {
        console.log("雙重登入帳號 Google 登入:", user.email);
      }
      // 純 Google 帳號
      else {
        console.log("現有 Google 用戶登入:", user.email);
      }
    } else {
      // 建立新用戶（Google 登入用戶使用特殊密碼標記）
      const googleAuthPassword = await bcrypt.hash("GOOGLE_AUTH_USER", 10);
      const insertResult = await connection.execute(
        `INSERT INTO users (email, name, nickname, firebase_uid, avatar_url, password, role, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, 'user', NOW())`,
        [
          email,
          name,
          name, // 預設 nickname 為 name
          firebaseUid,
          photoURL || "/user-img/avatar1.jpg",
          googleAuthPassword,
        ]
      );

      // 取得新建立的用戶資料
      const [newUsers] = await connection.execute(
        "SELECT * FROM users WHERE id = ?",
        [insertResult[0].insertId]
      );
      user = newUsers[0];

      console.log("建立新用戶:", user.email);
    }

    // 生成後端 JWT Token
    const jwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(jwtPayload, secretKey, {
      expiresIn: "7d",
    });

    // 檢查是否為 Google 專用密碼
    let hasRealPassword = false;
    if (user.password && user.password.startsWith("$2b$")) {
      const isGoogleAuthPassword = await bcrypt.compare(
        "GOOGLE_AUTH_USER",
        user.password
      );
      hasRealPassword = !isGoogleAuthPassword;
    }

    // 組合返回的用戶資料
    const userResponse = {
      id: user.id,
      name: user.name,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      address: user.address,
      birthday: safeDateFormat(user.birthday),
      gender: user.gender,
      avatar_url: user.avatar_url,
      role: user.role,
      firebase_uid: user.firebase_uid, // 前端需要此欄位判斷是否為 Google 用戶
      password: hasRealPassword ? "****" : null, // 只有真正的傳統密碼才返回 ****
    };

    res.json({
      status: "success",
      message: "Google 登入成功",
      data: {
        user: userResponse,
        token: token,
      },
    });
  } catch (error) {
    console.error("Google 登入錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "伺服器錯誤，請稍後再試",
    });
  }
});

// ========== 為 Google 帳號設定傳統密碼 API ==========
router.post("/set-password", async (req, res) => {
  console.log("設定密碼 API 被呼叫");

  try {
    const token = req.headers.authorization?.split(" ")[1];
    const { password, confirmPassword } = req.body;

    // 驗證 JWT Token
    if (!token) {
      return res.status(401).json({
        status: "error",
        message: "請先登入",
      });
    }

    const decoded = jwt.verify(token, secretKey);
    console.log("🔍 JWT decoded:", decoded);

    // 支援兩種 JWT 格式：Google 登入有 userId，傳統登入有 email
    let user;
    if (decoded.userId) {
      // Google 登入 JWT 格式
      const [users] = await connection.execute(
        "SELECT * FROM users WHERE id = ?",
        [decoded.userId]
      );
      user = users[0];
    } else if (decoded.email) {
      // 傳統登入 JWT 格式
      const [users] = await connection.execute(
        "SELECT * FROM users WHERE email = ?",
        [decoded.email]
      );
      user = users[0];
    } else {
      return res.status(400).json({
        status: "error",
        message: "無效的 JWT Token",
      });
    }

    // 基本驗證
    if (!password || !confirmPassword) {
      return res.status(400).json({
        status: "error",
        message: "請填寫完整的密碼資訊",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        status: "error",
        message: "密碼與確認密碼不一致",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: "error",
        message: "密碼至少需要 6 個字元",
      });
    }

    // 檢查用戶是否存在
    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "用戶不存在",
      });
    }

    // 檢查是否已有傳統密碼（排除 Google 專用密碼）
    if (user.password && user.password.startsWith("$2b$")) {
      // 檢查是否為 Google 專用密碼
      const isGoogleAuthPassword = await bcrypt.compare(
        "GOOGLE_AUTH_USER",
        user.password
      );

      if (!isGoogleAuthPassword) {
        // 不是 Google 專用密碼，表示已設定真正的傳統密碼
        return res.status(400).json({
          status: "error",
          message: "此帳號已設定傳統密碼，請使用修改密碼功能",
        });
      }

      console.log("✅ 檢測到 Google 專用密碼，允許設定傳統密碼");
    }

    // 加密新密碼並更新
    const hashedPassword = await bcrypt.hash(password, 10);
    await connection.execute("UPDATE users SET password = ? WHERE id = ?", [
      hashedPassword,
      user.id,
    ]);

    console.log(`用戶 ${user.email} 成功設定傳統密碼`);

    res.json({
      status: "success",
      message: "傳統密碼設定成功！現在您可以使用 Email + 密碼 或 Google 登入",
    });
  } catch (error) {
    console.error("設定密碼錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "伺服器錯誤，請稍後再試",
    });
  }
});

//------------------------------
//   我的收藏
//------------------------------
// ===== 新增收藏 ===== emma2
router.post("/favorites", checkToken, async (req, res) => {
  try {
    const { email } = req.decoded;
    const [users] = await connection.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({ status: "error", message: "用戶不存在" });
    }

    const userId = users[0].id;
    //從 body 取得要收藏的商品
    console.log("req.body:", req.body);
    const ticketId = req.body.ticket_id;
    const tripId = req.body.trip_id;

    // 檢查是否已收藏
    let exist;
    if (ticketId) {
      // 檢查票券是否已收藏
      [exist] = await connection.execute(
        "SELECT * FROM user_favorites WHERE user_id = ? AND ticket_id = ?",
        [userId, ticketId]
      );
    } else if (tripId) {
      // 檢查行程是否已收藏
      [exist] = await connection.execute(
        "SELECT * FROM user_favorites WHERE user_id = ? AND trip_id = ?",
        [userId, tripId]
      );
    }
    //有檢查到一樣商品就不用收藏
    if (exist.length > 0) {
      return res.status(400).json({ status: "error", message: "已收藏過" });
    }
    //沒有一樣商品就收藏
    await connection.execute(
      "INSERT INTO user_favorites (user_id, ticket_id, trip_id, created_at) VALUES (?, ?, ?, NOW())",
      [userId, ticketId || null, tripId || null]
    );

    res.status(200).json({ status: "success", message: "收藏成功" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "收藏失敗" });
  }
});

// // ===== 取消收藏 ===== emma3
router.delete("/favorites", checkToken, async (req, res) => {
  try {
    const { email } = req.decoded;

    // 取得 userId
    const [users] = await connection.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({ status: "error", message: "用戶不存在" });
    }

    const userId = users[0].id;
    const { ticket_id: ticketId, trip_id: tripId } = req.body;

    if (!ticketId && !tripId) {
      return res
        .status(400)
        .json({ status: "error", message: "請提供票券或行程 ID" });
    }

    let result;
    if (ticketId) {
      [result] = await connection.execute(
        "DELETE FROM user_favorites WHERE user_id = ? AND ticket_id = ?",
        [userId, ticketId]
      );
    } else if (tripId) {
      [result] = await connection.execute(
        "DELETE FROM user_favorites WHERE user_id = ? AND trip_id = ?",
        [userId, tripId]
      );
    }

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ status: "error", message: "未找到要取消的收藏" });
    }

    res.status(200).json({ status: "success", message: "取消收藏成功" });
  } catch (error) {
    console.error("取消收藏時發生錯誤:", error);
    res.status(500).json({ status: "error", message: "取消收藏失敗" });
  }
});

// 把這個使用者服務中心的路由器匯出，讓主程式可以使用
// 就像是把整個使用者服務部門搬到大廳給大家使用
export default router;
