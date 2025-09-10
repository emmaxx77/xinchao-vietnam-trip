// 測試1
// test-email.js（測試用）
import { testEmailConnection, sendTestEmail } from "./utils/email-service.js";

// 測試連線
console.log("測試Gmail連線中...");
const isConnected = await testEmailConnection();

if (isConnected) {
  console.log("📧 準備發送測試郵件...");
  const result = await sendTestEmail("ex556615@gmail.com");
  console.log("測試結果:", result);
} else {
  console.log("❌ 連線失敗，請檢查設定");
}

// // 測試2
// import { testEmailConnection } from "./utils/email-service.js";
// import { testJWT } from "./utils/jwt-utils.js";

// console.log("🧪 測試Gmail連線...");
// const isConnected = await testEmailConnection();
// console.log("Gmail連線:", isConnected ? "✅ 成功" : "❌ 失敗");

// console.log("\n🧪 測試JWT功能...");
// const jwtWorking = testJWT();

// // 測試3 要裝dotenv套件
// import dotenv from "dotenv";
// dotenv.config();

// // 測試新的API端點
// const testForgotPasswordAPI = async () => {
//   try {
//     const response = await fetch(
//       "http://localhost:3005/api/users/test-reset-email"
//     );
//     const result = await response.json();
//     console.log("🧪 API測試結果:", result);
//     return result.status === "success";
//   } catch (error) {
//     console.log("❌ API測試失敗:", error.message);
//     return false;
//   }
// };

// console.log("🧪 測試後端API...");
// const apiWorking = await testForgotPasswordAPI();
