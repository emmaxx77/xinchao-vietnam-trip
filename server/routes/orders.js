import express from "express";
import { successResponse, errorResponse, isDev } from "../lib/utils.js";
import db from "../connect.js";

const router = express.Router();

// POST /api/orders - 建立訂單
router.post("/", async (req, res) => {
  try {
    const {
      user_id,
      contact_name,
      contact_phone,
      contact_email,
      items,
      total_amount,
      discount_amount = 0,
      final_amount,
      merchant_trade_no,
      coupon_code = null,
      coupon_user_id = null,
    } = req.body;

    if (isDev) {
      console.log("🔍 建立訂單請求:", {
        total_amount: req.body.total_amount,
        discount_amount: req.body.discount_amount,
        final_amount: req.body.final_amount,
        coupon_code: req.body.coupon_code,
        coupon_user_id: req.body.coupon_user_id,
        fullBody: req.body,
      });
    }

    // 驗證必要參數
    if (
      !contact_name ||
      !contact_phone ||
      !contact_email ||
      !items ||
      !total_amount ||
      !final_amount
    ) {
      return errorResponse(res, "缺少必要的訂單資訊");
    }

    if (!Array.isArray(items) || items.length === 0) {
      return errorResponse(res, "訂單必須包含至少一個商品");
    }

    try {
      // 1. 插入主訂單
      // 如果有 merchant_trade_no 就使用它，否則生成新的訂單編號
      const orderNumber =
        merchant_trade_no ||
        `VN${new Date().toISOString().slice(0, 10).replace(/-/g, "")}${String(
          Math.floor(Math.random() * 1000)
        ).padStart(3, "0")}`;

      // 根據是否有 merchant_trade_no 來決定付款方式
      const paymentMethod = merchant_trade_no ? "ecpay" : "credit_card";

      const [orderResult] = await db.execute(
        `
        INSERT INTO orders (
          user_id, order_number, contact_name, contact_phone, contact_email,
          total_amount, discount_amount, final_amount, status, payment_method,
          coupon_code, coupon_user_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?, ?)
      `,
        [
          user_id || null,
          orderNumber,
          contact_name,
          contact_phone,
          contact_email,
          total_amount,
          discount_amount,
          final_amount,
          paymentMethod,
          coupon_code,
          coupon_user_id,
        ]
      );

      const orderId = orderResult.insertId;

      // 如果使用了優惠券，將其標記為已使用
      if (coupon_user_id && user_id) {
        try {
          await db.execute(
            `UPDATE user_coupons SET used_at = NOW() WHERE id = ? AND user_id = ?`,
            [coupon_user_id, user_id]
          );
          if (isDev) {
            console.log(`優惠券 ${coupon_user_id} 已標記為已使用`);
          }
        } catch (error) {
          console.error("標記優惠券為已使用時失敗:", error);
          // 不中斷訂單建立，但記錄錯誤
        }
      }

      // 2. 插入訂單商品明細
      for (const item of items) {
        const insertData = {
          order_id: orderId,
          item_type: item.type,
          quantity: item.quantity,
          unit_price: item.price,
          item_name: item.name,
          selected_date: item.selected_date || null,
          trip_id: item.type === "trip" ? item.item_id || item.id : null,
          ticket_id: item.type === "ticket" ? item.item_id || item.id : null,
          ticket_spec_id: item.type === "ticket" ? item.spec_id : null,
          spec_text: item.type === "ticket" ? item.specText : null,
        };

        await db.execute(
          `
          INSERT INTO order_items (
            order_id, item_type, quantity, unit_price, item_name,
            selected_date, trip_id, ticket_id, ticket_spec_id, spec_text
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
          [
            insertData.order_id,
            insertData.item_type,
            insertData.quantity,
            insertData.unit_price,
            insertData.item_name,
            insertData.selected_date,
            insertData.trip_id,
            insertData.ticket_id,
            insertData.ticket_spec_id,
            insertData.spec_text,
          ]
        );
      }

      // 查詢完整的訂單資料回傳
      const [orderRows] = await db.execute(
        `
        SELECT * FROM orders WHERE id = ?
      `,
        [orderId]
      );

      const [itemRows] = await db.execute(
        `
        SELECT * FROM order_items WHERE order_id = ?
      `,
        [orderId]
      );

      const order = {
        ...orderRows[0],
        items: itemRows,
      };

      if (isDev) {
        console.log("訂單建立成功:", order);
      }

      return successResponse(res, order, 201);
    } catch (error) {
      console.error("插入訂單資料失敗:", error);
      throw error;
    }
  } catch (error) {
    console.error("建立訂單失敗:", error);
    return errorResponse(res, error);
  }
});

// GET /api/orders/:id - 取得單一訂單詳情
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return errorResponse(res, "無效的訂單 ID");
    }

    // 查詢訂單基本資料
    const [orderRows] = await db.execute(
      `
      SELECT * FROM orders WHERE id = ?
    `,
      [id]
    );

    if (orderRows.length === 0) {
      return errorResponse(res, "找不到指定的訂單", 404);
    }

    // 查詢訂單商品明細，並加載商品圖片
    const [itemRows] = await db.execute(
      `
      SELECT * FROM order_items WHERE order_id = ?
    `,
      [id]
    );

    // 為每個商品項目加載圖片資訊
    const itemsWithImages = await Promise.all(
      itemRows.map(async (item) => {
        let imageUrl = null;

        if (item.item_type === "trip" && item.trip_id) {
          // 查詢 trip 的第一張圖片 (sort_order = 1 為主圖)
          const [tripImageRows] = await db.execute(
            `SELECT file_name FROM trip_images WHERE trip_id = ? ORDER BY sort_order ASC LIMIT 1`,
            [item.trip_id]
          );
          if (tripImageRows.length > 0 && tripImageRows[0].file_name) {
            imageUrl = `/trip_img/cover_images/${tripImageRows[0].file_name}`;
          }
        } else if (item.item_type === "ticket" && item.ticket_id) {
          // 查詢 ticket 的第一張圖片
          const [ticketImageRows] = await db.execute(
            `SELECT path FROM ticket_images WHERE ticket_id = ? LIMIT 1`,
            [item.ticket_id]
          );
          if (ticketImageRows.length > 0 && ticketImageRows[0].path) {
            imageUrl = `/ticket_img/${ticketImageRows[0].path}`;
          }
        }

        return {
          ...item,
          image_url: imageUrl || "/trip_img/no-image.jpg",
        };
      })
    );

    const order = {
      ...orderRows[0],
      items: itemsWithImages,
    };

    return successResponse(res, order);
  } catch (error) {
    console.error("查詢訂單失敗:", error);
    return errorResponse(res, error);
  }
});

// GET /api/orders/user/:userId - 取得用戶訂單列表
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, status } = req.query;

    if (!userId || isNaN(userId)) {
      return errorResponse(res, "無效的用戶 ID");
    }

    const offset = (page - 1) * limit;

    // 建立查詢條件
    let whereClause = "WHERE user_id = ?";
    let queryParams = [userId];

    if (status) {
      whereClause += " AND status = ?";
      queryParams.push(status);
    }

    // 查詢訂單列表
    const [orderRows] = await db.execute(
      `
      SELECT id, contact_name, total_amount, discount_amount, final_amount, 
             status, created_at, order_number, payment_method, coupon_code, coupon_user_id
      FROM orders 
      ${whereClause}
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `,
      [...queryParams, parseInt(limit), parseInt(offset)]
    );

    // 為每個訂單查詢商品明細，並加載商品圖片
    const ordersWithItems = await Promise.all(
      orderRows.map(async (order) => {
        const [itemRows] = await db.execute(
          `
          SELECT * FROM order_items WHERE order_id = ?
        `,
          [order.id]
        );

        // 為每個商品項目加載圖片資訊
        const itemsWithImages = await Promise.all(
          itemRows.map(async (item) => {
            let imageUrl = null;

            if (item.item_type === "trip" && item.trip_id) {
              // 查詢 trip 的第一張圖片 (sort_order = 1 為主圖)
              const [tripImageRows] = await db.execute(
                `SELECT file_name FROM trip_images WHERE trip_id = ? ORDER BY sort_order ASC LIMIT 1`,
                [item.trip_id]
              );
              if (tripImageRows.length > 0 && tripImageRows[0].file_name) {
                imageUrl = `/trip_img/cover_images/${tripImageRows[0].file_name}`;
              }
            } else if (item.item_type === "ticket" && item.ticket_id) {
              // 查詢 ticket 的第一張圖片
              const [ticketImageRows] = await db.execute(
                `SELECT path FROM ticket_images WHERE ticket_id = ? LIMIT 1`,
                [item.ticket_id]
              );
              if (ticketImageRows.length > 0 && ticketImageRows[0].path) {
                imageUrl = `/ticket_img/${ticketImageRows[0].path}`;
              }
            }

            return {
              ...item,
              image_url: imageUrl || "/trip_img/no-image.jpg",
            };
          })
        );

        return {
          ...order,
          items: itemsWithImages,
        };
      })
    );

    // 查詢總數
    const [countRows] = await db.execute(
      `
      SELECT COUNT(*) as total FROM orders ${whereClause}
    `,
      queryParams
    );

    const totalCount = countRows[0].total;
    const totalPages = Math.ceil(totalCount / limit);

    return successResponse(res, {
      orders: ordersWithItems,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("查詢用戶訂單失敗:", error);
    return errorResponse(res, error);
  }
});

// PUT /api/orders/:id/status - 更新訂單狀態
router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_info } = req.body;

    if (!id || isNaN(id)) {
      return errorResponse(res, "無效的訂單 ID");
    }

    const validStatuses = [
      "pending",
      "paid",
      "completed",
      "cancelled",
      "failed",
    ];
    if (!validStatuses.includes(status)) {
      return errorResponse(res, "無效的訂單狀態");
    }

    // 檢查訂單是否存在
    const [orderRows] = await db.execute(
      `
      SELECT * FROM orders WHERE id = ?
    `,
      [id]
    );

    if (orderRows.length === 0) {
      return errorResponse(res, "找不到指定的訂單", 404);
    }

    // 更新訂單狀態
    let updateQuery = "UPDATE orders SET status = ?, updated_at = NOW()";
    let updateParams = [status];

    // 如果是付款成功，記錄付款時間
    if (status === "paid") {
      updateQuery += ", paid_at = NOW()";
    }

    // 如果有付款資訊，記錄付款詳細資料
    if (payment_info) {
      updateQuery += ", payment_info = ?";
      updateParams.push(JSON.stringify(payment_info));
    }

    updateQuery += " WHERE id = ?";
    updateParams.push(id);

    await db.execute(updateQuery, updateParams);

    if (isDev) {
      console.log(`訂單 ${id} 狀態已更新為 ${status}`);
    }

    return successResponse(res, {
      message: "訂單狀態已更新",
      orderId: id,
      newStatus: status,
    });
  } catch (error) {
    console.error("更新訂單狀態失敗:", error);
    return errorResponse(res, error);
  }
});

// GET /api/orders/merchant/:merchantTradeNo - 根據商店交易編號查詢訂單
router.get("/merchant/:merchantTradeNo", async (req, res) => {
  try {
    const { merchantTradeNo } = req.params;

    if (!merchantTradeNo) {
      return errorResponse(res, "缺少商店交易編號");
    }

    // 查詢訂單
    const [orderRows] = await db.execute(
      `
      SELECT * FROM orders WHERE order_number = ?
    `,
      [merchantTradeNo]
    );

    if (orderRows.length === 0) {
      return errorResponse(res, "找不到指定的訂單", 404);
    }

    const order = orderRows[0];
    return successResponse(res, order);
  } catch (error) {
    console.error("根據交易編號查詢訂單失敗:", error);
    return errorResponse(res, error);
  }
});

export default router;
