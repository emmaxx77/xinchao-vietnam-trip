/**
 * Firebase 配置檔案 (前端)
 * 用於初始化 Firebase 應用和認證服務
 */

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

// Firebase 專案配置
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// 初始化 Firebase 應用
const app = initializeApp(firebaseConfig)

// 初始化 Firebase Auth
export const auth = getAuth(app)

// Google 登入提供者
export const googleProvider = new GoogleAuthProvider()

// 設定 Google 登入參數
googleProvider.setCustomParameters({
  prompt: 'select_account',
})

export default app
