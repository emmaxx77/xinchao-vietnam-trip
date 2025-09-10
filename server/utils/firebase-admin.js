/**
 * Firebase Admin SDK 配置檔案 (後端)
 * 用於驗證前端傳來的 Firebase Token
 */

import admin from "firebase-admin";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 初始化 Firebase Admin SDK
if (!admin.apps.length) {
  try {
    // Service Account Key 檔案路徑
    const serviceAccountPath = path.join(
      __dirname,
      "../config/firebase-service-account.json"
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

    console.log("✅ Firebase Admin SDK 初始化成功");
  } catch (error) {
    console.error("❌ Firebase Admin SDK 初始化失敗:", error);
  }
}

/**
 * 驗證 Firebase ID Token
 * @param {string} idToken - 前端提供的 Firebase ID Token
 * @returns {Promise<object>} 解碼後的用戶資訊
 */
export const verifyFirebaseToken = async (idToken) => {
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return {
      success: true,
      data: decodedToken,
    };
  } catch (error) {
    console.error("Firebase Token 驗證失敗:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * 根據 UID 獲取 Firebase 用戶資訊
 * @param {string} uid - Firebase 用戶 UID
 * @returns {Promise<object>} 用戶資訊
 */
export const getFirebaseUser = async (uid) => {
  try {
    const userRecord = await admin.auth().getUser(uid);
    return {
      success: true,
      data: userRecord,
    };
  } catch (error) {
    console.error("獲取 Firebase 用戶失敗:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export default admin;
