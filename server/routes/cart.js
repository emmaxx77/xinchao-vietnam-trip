import express from "express";
import multer from "multer";
import mysql from "mysql2/promise";
import connection from "../connect.js";

const upload = multer();
const router = express.Router();

/**
 * 購物車 API 路由
 * 設計理念：localStorage 前端主導 + 後端驗證與計算服務
 * 
 * 主要功能：
 * 1. 驗證購物車商品資訊（庫存、價格、有效性）
 * 2. 套用優惠券並計算折扣
 * 3. 計算購物車總價
 * 4. 處理結帳（建立訂單）
 */

// ===== 輔助函數 =====

/**
 * 驗證單一商品的有效性
 * @param {Object} item - 購物車商品項目
 * @returns {Promise<Object>} 驗證結果
 */
async function validateCartItem(item) {
  try {
    const { id, type, quantity, selectedDate, specId } = item;

    if (type === "trip") {
      // 驗證旅遊商品
      const sqlTrip = `
        SELECT t.id, t.name, t.price, t.stock, t.booking_start_at, t.booking_end_at, t.is_valid,
               r.name as region_name, c.name as city_name,
               ti.file_name as image_path
        FROM trips AS t 
        LEFT JOIN regions r ON t.region_id = r.id
        LEFT JOIN cities c ON t.city_id = c.id
        LEFT JOIN (
          SELECT trip_id, file_name 
          FROM trip_images 
          WHERE id IN (SELECT MIN(id) FROM trip_images GROUP BY trip_id)
        ) ti ON ti.trip_id = t.id
        WHERE t.id = ? AND t.is_valid = 1
      `;
      
      const [trips] = await connection.execute(sqlTrip, [id]);
      
      if (trips.length === 0) {
        return {
          valid: false,
          error: "商品不存在或已下架",
          item: item
        };
      }

      const trip = trips[0];

      // 檢查庫存
      if (trip.stock < quantity) {
        return {
          valid: false,
          error: `庫存不足，僅剩 ${trip.stock} 名額`,
          item: item,
          availableStock: trip.stock
        };
      }

      // 檢查預訂日期
      if (selectedDate) {
        const bookingDate = new Date(selectedDate);
        const startDate = new Date(trip.booking_start_at);
        const endDate = new Date(trip.booking_end_at);
        
        if (bookingDate < startDate || bookingDate > endDate) {
          return {
            valid: false,
            error: "選擇的日期不在預訂期間內",
            item: item
          };
        }
      }

      return {
        valid: true,
        item: {
          ...item,
          name: trip.name,
          currentPrice: trip.price,
          availableStock: trip.stock,
          image: trip.image_path ? `/trip_img/cover_images/${trip.image_path}` : '/cart_img/cart_01.jpg',
          location: `${trip.region_name || ''} ${trip.city_name || ''}`.trim(),
          type: 'trip', // 確保類型正確
        }
      };

    } else if (type === "ticket") {
      // 驗證票券商品
      const sqlTicket = `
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
      
      const [tickets] = await connection.execute(sqlTicket, [specId, id]);
      
      if (tickets.length === 0) {
        return {
          valid: false,
          error: "商品不存在或已下架",
          item: item
        };
      }

      const ticket = tickets[0];

      // 檢查庫存
      if (ticket.stock < quantity) {
        return {
          valid: false,
          error: `庫存不足，僅剩 ${ticket.stock} 張`,
          item: item,
          availableStock: ticket.stock
        };
      }

      // 檢查規格是否存在
      if (!ticket.spec_id) {
        return {
          valid: false,
          error: "選擇的票券規格不存在",
          item: item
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
          image: ticket.image_path ? `/ticket_img/${ticket.image_path}` : '/cart_img/cart_01.jpg',
          location: `${ticket.region_name || ''} ${ticket.city_name || ''}`.trim(),
          type: 'ticket', // 確保類型正確
        }
      };
    }

    return {
      valid: false,
      error: "不支援的商品類型",
      item: item
    };

  } catch (error) {
    console.error("驗證商品時發生錯誤:", error);
    return {
      valid: false,
      error: "系統錯誤，請稍後再試",
      item: item
    };
  }
}

/**
 * 計算購物車總價
 * @param {Array} validItems - 已驗證的商品列表
 * @returns {Object} 價格計算結果
 */
function calculateCartTotal(validItems) {
  const subtotal = validItems.reduce((total, item) => {
    return total + (item.currentPrice * item.quantity);
  }, 0);

  return {
    subtotal: subtotal,
    itemCount: validItems.reduce((count, item) => count + item.quantity, 0),
    items: validItems
  };
}

// ===== API 端點 =====

/**
 * POST /api/cart/validate-items
 * 驗證購物車中所有商品的有效性
 */
router.post("/validate-items", upload.none(), async (req, res) => {
  try {
    const { items } = req.body;

    // 基本驗證
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "購物車是空的或資料格式不正確",
        data: {}
      });
    }

    // 驗證每個商品
    const validationResults = [];
    const validItems = [];
    const invalidItems = [];

    for (const item of items) {
      const result = await validateCartItem(item);
      validationResults.push(result);
      
      if (result.valid) {
        validItems.push(result.item);
      } else {
        invalidItems.push(result);
      }
    }

    // 計算有效商品的總價
    const priceCalculation = calculateCartTotal(validItems);

    res.status(200).json({
      status: "success",
      message: "購物車驗證完成",
      data: {
        valid: invalidItems.length === 0,
        validItems: validItems,
        invalidItems: invalidItems,
        summary: {
          totalItems: items.length,
          validItems: validItems.length,
          invalidItems: invalidItems.length,
          subtotal: priceCalculation.subtotal,
          itemCount: priceCalculation.itemCount
        }
      }
    });

  } catch (error) {
    console.error("驗證購物車時發生錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "系統錯誤，請稍後再試",
      data: {}
    });
  }
});

/**
 * POST /api/cart/calculate-total
 * 計算購物車總價（包含優惠券折扣）
 */
router.post("/calculate-total", upload.none(), async (req, res) => {
  try {
    const { items, couponCode } = req.body;

    // 基本驗證
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "購物車是空的",
        data: {}
      });
    }

    // 先驗證所有商品
    const validItems = [];
    for (const item of items) {
      const result = await validateCartItem(item);
      if (result.valid) {
        validItems.push(result.item);
      }
    }

    if (validItems.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "購物車中沒有有效的商品",
        data: {}
      });
    }

    // 計算小計
    const priceCalculation = calculateCartTotal(validItems);
    let finalTotal = priceCalculation.subtotal;
    let discountAmount = 0;
    let couponInfo = null;

    // 如果有優惠券代碼，計算折扣
    if (couponCode) {
      // TODO: 這裡需要實作優惠券驗證邏輯
      // 暫時回傳無效優惠券的訊息
      couponInfo = {
        code: couponCode,
        valid: false,
        error: "優惠券功能尚未實作"
      };
    }

    finalTotal = priceCalculation.subtotal - discountAmount;

    res.status(200).json({
      status: "success",
      message: "購物車總價計算完成",
      data: {
        subtotal: priceCalculation.subtotal,
        discountAmount: discountAmount,
        finalTotal: finalTotal,
        itemCount: priceCalculation.itemCount,
        coupon: couponInfo,
        items: validItems
      }
    });

  } catch (error) {
    console.error("計算購物車總價時發生錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "系統錯誤，請稍後再試",
      data: {}
    });
  }
});

/**
 * POST /api/cart/checkout
 * 處理結帳（暫時只回傳成功訊息，實際訂單建立留待後續實作）
 */
router.post("/checkout", upload.none(), async (req, res) => {
  try {
    const { items, contactInfo, couponCode } = req.body;

    // 基本驗證
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "購物車是空的",
        data: {}
      });
    }

    if (!contactInfo || !contactInfo.name || !contactInfo.phone || !contactInfo.email) {
      return res.status(400).json({
        status: "error",
        message: "請填寫完整的聯絡資訊",
        data: {}
      });
    }

    // 驗證所有商品
    const validItems = [];
    const invalidItems = [];
    
    for (const item of items) {
      const result = await validateCartItem(item);
      if (result.valid) {
        validItems.push(result.item);
      } else {
        invalidItems.push(result);
      }
    }

    if (validItems.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "購物車中沒有有效的商品",
        data: { invalidItems }
      });
    }

    if (invalidItems.length > 0) {
      return res.status(400).json({
        status: "error",
        message: "購物車中有無效的商品，請先移除",
        data: { invalidItems }
      });
    }

    // 計算總價
    const priceCalculation = calculateCartTotal(validItems);
    
    // TODO: 實作訂單建立邏輯
    // TODO: 實作庫存扣減邏輯
    // TODO: 實作優惠券使用邏輯

    res.status(200).json({
      status: "success",
      message: "結帳處理成功（模擬）",
      data: {
        orderId: "TEMP_" + Date.now(), // 暫時的訂單ID
        totalAmount: priceCalculation.subtotal,
        itemCount: priceCalculation.itemCount,
        contactInfo: contactInfo,
        items: validItems
      }
    });

  } catch (error) {
    console.error("結帳處理時發生錯誤:", error);
    res.status(500).json({
      status: "error",
      message: "結帳失敗，請稍後再試",
      data: {}
    });
  }
});

export default router;