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

    // 不預先建立訂單，將訂單資料存到 session 或臨時存儲
    // 使用 MerchantTradeNo 作為 key 來識別
    const orderDataForCallback = {
      user_id: customerInfo.userId || null,
      contact_name: customerInfo.name || null,
      contact_phone: customerInfo.phone || null,
      contact_email: customerInfo.email || null,
      total_amount: orderData?.total_amount || totalAmount,
      discount_amount: orderData?.discount_amount || 0,
      final_amount: totalAmount,
      coupon_code: orderData?.coupon_code || null,
      coupon_user_id: orderData?.coupon_user_id || null,
      items: orderData?.items || [],
      merchant_trade_no: MerchantTradeNo,
    };

    if (isDev) {
      console.log("付款參數資料 (不建立訂單):", orderDataForCallback);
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
      OrderResultURL: `http://localhost:3000/api/ecpay/callback?merchantTradeNo=${MerchantTradeNo}`, // 前端 API 路由處理callback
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
      orderData: orderDataForCallback, // 將訂單資料也回傳給前端，前端可以存到 sessionStorage
      message: "綠界支付參數已產生（不預先建立訂單）",
    });
  } catch (error) {
    console.error("綠界支付建立失敗:", error);
    return errorResponse(res, error);
  }
});

export default router;
