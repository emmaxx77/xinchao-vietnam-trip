import express from "express";
import * as crypto from "crypto";
import { isDev, successResponse, errorResponse } from "../lib/utils.js";
import db from "../connect.js";

const router = express.Router();

// CheckMacValue 計算函式（從 ecpay-test-only.js 移植）
function CheckMacValueGen(
  parameters,
  HashKey,
  HashIV,
  algorithm = "sha256",
  digest = "hex"
) {
  let Step0 = Object.entries(parameters)
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  function DotNETURLEncode(string) {
    const list = {
      "%2D": "-",
      "%5F": "_",
      "%2E": ".",
      "%21": "!",
      "%2A": "*",
      "%28": "(",
      "%29": ")",
      "%20": "+",
    };

    Object.entries(list).forEach(([encoded, decoded]) => {
      const regex = new RegExp(encoded, "g");
      string = string.replace(regex, decoded);
    });

    return string;
  }

  const Step1 = Step0.split("&")
    .sort((a, b) => {
      const keyA = a.split("=")[0];
      const keyB = b.split("=")[0];
      return keyA.localeCompare(keyB);
    })
    .join("&");

  const Step2 = `HashKey=${HashKey}&${Step1}&HashIV=${HashIV}`;
  const Step3 = DotNETURLEncode(encodeURIComponent(Step2));
  const Step4 = Step3.toLowerCase();
  const Step5 = crypto.createHash(algorithm).update(Step4).digest(digest);
  const Step6 = Step5.toUpperCase();

  return Step6;
}

// POST /api/payment/ecpay - 建立綠界支付
router.post("/ecpay", async (req, res) => {
  try {
    const {
      totalAmount,
      items, // 購物車商品陣列
      customerInfo, // 客戶聯絡資訊
      orderData, // 訂單資料
    } = req.body;

    if (isDev) {
      console.log("綠界支付請求資料:", {
        totalAmount,
        items,
        customerInfo,
        orderData,
      });
      console.log("customerInfo.userId:", customerInfo.userId);
      console.log("orderData?.discount_amount:", orderData?.discount_amount);
    }

    // 驗證必要參數
    if (!totalAmount || !items || !customerInfo) {
      return errorResponse(res, "缺少必要的付款資訊");
    }

    if (totalAmount <= 0) {
      return errorResponse(res, "金額必須大於 0");
    }

    // 產生商品名稱字串（綠界格式，多個商品用 # 分隔）
    // 過濾掉可能影響 CheckMacValue 計算的特殊字符
    const itemNames = items
      .map((item) =>
        item.name
          .replace(/&/g, "and") // 替換 & 為 and
          .replace(/=/g, "-") // 替換 = 為 -
          .replace(/\?/g, "") // 移除 ?
          .replace(/\s+/g, " ") // 標準化空格
          .trim()
      )
      .join("#");

    // 綠界支付參數設定（測試環境）
    const MerchantID = "3002607";
    const HashKey = "pwFHCqoQZGmho4w6";
    const HashIV = "EkRm7iFT261dpevs";
    const isStage = true; // 測試環境

    // 產生唯一交易編號
    const MerchantTradeNo = `od${new Date().getFullYear()}${(
      new Date().getMonth() + 1
    )
      .toString()
      .padStart(2, "0")}${new Date()
      .getDate()
      .toString()
      .padStart(2, "0")}${new Date()
      .getHours()
      .toString()
      .padStart(2, "0")}${new Date()
      .getMinutes()
      .toString()
      .padStart(2, "0")}${new Date()
      .getSeconds()
      .toString()
      .padStart(2, "0")}${new Date()
      .getMilliseconds()
      .toString()
      .padStart(3, "0")}`;

    // 產生交易日期
    const MerchantTradeDate = new Date().toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    // 直接建立訂單（避免循環依賴）
    // 注意：totalAmount 是折扣後金額，orderData.total_amount 才是原價
    const originalTotal = orderData?.total_amount || totalAmount;
    const discountAmount = orderData?.discount_amount || 0;

    const [orderResult] = await db.execute(
      `
      INSERT INTO orders (
        user_id, order_number, contact_name, contact_phone, contact_email,
        total_amount, discount_amount, final_amount, status, payment_method,
        coupon_code, coupon_user_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'ecpay', ?, ?)
    `,
      [
        customerInfo.userId || null,
        MerchantTradeNo,
        customerInfo.name || null,
        customerInfo.phone || null,
        customerInfo.email || null,
        originalTotal, // 原價（折扣前）
        discountAmount, // 折扣金額
        totalAmount, // 最終金額（折扣後）
        orderData?.coupon_code || null,
        orderData?.coupon_user_id || null,
      ]
    );

    const orderId = orderResult.insertId;

    // 如果使用了優惠券，將其標記為已使用
    if (orderData?.coupon_user_id && customerInfo.userId) {
      try {
        await db.execute(
          `UPDATE user_coupons SET used_at = NOW() WHERE id = ? AND user_id = ?`,
          [orderData.coupon_user_id, customerInfo.userId]
        );
        if (isDev) {
          console.log(`優惠券 ${orderData.coupon_user_id} 已標記為已使用`);
        }
      } catch (error) {
        console.error("標記優惠券為已使用時失敗:", error);
      }
    }

    // 插入訂單商品明細 - 使用 orderData.items 而不是 items
    if (isDev) {
      console.log("orderData.items:", orderData.items);
    }

    for (const item of orderData.items) {
      if (isDev) {
        console.log("處理商品項目:", item);
      }
      await db.execute(
        `
        INSERT INTO order_items (
          order_id, item_type, quantity, unit_price, item_name,
          selected_date, trip_id, ticket_id, ticket_spec_id, spec_text
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          orderId,
          item.type || null,
          item.quantity || 0,
          item.price || 0,
          item.name || null,
          item.selected_date || null,
          item.type === "trip" ? item.item_id || null : null,
          item.type === "ticket" ? item.item_id || null : null,
          item.type === "ticket" ? item.spec_id || null : null,
          item.type === "ticket" ? item.specText || null : null,
        ]
      );
    }

    // 建立付款參數
    const stage = isStage ? "-stage" : "";
    const APIURL = `https://payment${stage}.ecpay.com.tw/Cashier/AioCheckOut/V5`;

    const ParamsBeforeCMV = {
      MerchantID,
      MerchantTradeNo,
      MerchantTradeDate: MerchantTradeDate.toString(),
      PaymentType: "aio",
      TotalAmount: totalAmount,
      TradeDesc: "Xincao Trip 旅遊服務",
      ItemName: itemNames,
      ReturnURL: "payment-stage.ecpay.com.tw", // 付款結果通知回傳網址(這網址可能需要網路上的真實網址或IP，才能正確接收回傳結果)
      OrderResultURL: `http://localhost:3000/api/ecpay/callback?orderId=${orderId}`, // 前端 API 路由處理callback
      ChoosePayment: "ALL",
      EncryptType: 1,
    };

    // 計算 CheckMacValue 簽名
    const CheckMacValue = CheckMacValueGen(ParamsBeforeCMV, HashKey, HashIV);
    const AllParams = { ...ParamsBeforeCMV, CheckMacValue };

    if (isDev) {
      console.log("綠界支付參數:", AllParams);
    }

    // 回傳給前端的付款表單資料
    return successResponse(res, {
      action: APIURL,
      params: AllParams,
      merchantTradeNo: MerchantTradeNo,
      message: "綠界支付參數已產生",
    });
  } catch (error) {
    console.error("綠界支付建立失敗:", error);
    return errorResponse(res, error);
  }
});

// POST /api/payment/ecpay/callback - 綠界支付callback處理
router.post("/ecpay/callback", async (req, res) => {
  try {
    if (isDev) {
      console.log("綠界支付回調接收:", req.body);
    }

    const {
      MerchantTradeNo, // 商店交易編號
      TradeNo, // 綠界交易編號
      RtnCode, // 交易狀態碼
      RtnMsg, // 交易訊息
      TradeAmt, // 交易金額
      PaymentDate, // 付款時間
      PaymentType, // 付款方式
      CheckMacValue, // 檢查碼
    } = req.body;

    // 驗證必要參數
    if (!MerchantTradeNo || !RtnCode) {
      console.error("綠界回調缺少必要參數");
      return res.status(200).send("0|ERROR");
    }

    // TODO: 驗證 CheckMacValue 確保資料完整性
    // const HashKey = "pwFHCqoQZGmho4w6"
    // const HashIV = "EkRm7iFT261dpevs"
    // 驗證邏輯...

    // 準備付款資訊
    const paymentInfo = {
      trade_no: TradeNo,
      payment_date: PaymentDate,
      payment_type: PaymentType,
      trade_amount: TradeAmt,
      return_message: RtnMsg,
    };

    // 根據 RtnCode 更新訂單狀態
    if (RtnCode === "1") {
      // 付款成功
      console.log(`訂單 ${MerchantTradeNo} 付款成功`);

      try {
        // 呼叫訂單更新 API
        const updateResponse = await fetch(
          `http://localhost:3005/api/orders/merchant/${MerchantTradeNo}`,
          {
            method: "GET",
          }
        );

        if (updateResponse.ok) {
          const orderData = await updateResponse.json();
          const orderId = orderData.data.id;

          // 更新訂單狀態為已付款
          await fetch(`http://localhost:3005/api/orders/${orderId}/status`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              status: "paid",
              payment_info: paymentInfo,
            }),
          });

          console.log(`訂單 ${orderId} 狀態已更新為 paid`);
        } else {
          console.error(`找不到訂單: ${MerchantTradeNo}`);
        }
      } catch (error) {
        console.error("更新訂單狀態失敗:", error);
      }
    } else {
      // 付款失敗
      console.log(`訂單 ${MerchantTradeNo} 付款失敗: ${RtnMsg}`);

      try {
        // 查詢訂單並更新為失敗狀態
        const updateResponse = await fetch(
          `http://localhost:3005/api/orders/merchant/${MerchantTradeNo}`,
          {
            method: "GET",
          }
        );

        if (updateResponse.ok) {
          const orderData = await updateResponse.json();
          const orderId = orderData.data.id;

          // 更新訂單狀態為失敗
          await fetch(`http://localhost:3005/api/orders/${orderId}/status`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              status: "failed",
              payment_info: paymentInfo,
            }),
          });

          console.log(`訂單 ${orderId} 狀態已更新為 failed`);
        }
      } catch (error) {
        console.error("更新訂單狀態失敗:", error);
      }
    }

    // 回應綠界（必須回傳 "1|OK" 表示已正確接收）
    res.status(200).send("1|OK");
  } catch (error) {
    console.error("處理綠界回調失敗:", error);
    res.status(200).send("0|ERROR");
  }
});

export default router;
