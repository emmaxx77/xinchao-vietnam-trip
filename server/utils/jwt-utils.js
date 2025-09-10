// JWT工具函數 - 專門處理密碼重設的Token

import jwt from 'jsonwebtoken';
import crypto from 'crypto';

/**
 * 生成密碼重設用的JWT Token
 * @param {number} userId - 用戶ID
 * @param {string} email - 用戶Email
 * @returns {string} JWT Token
 */
export const generateResetToken = (userId, email) => {
  const payload = {
    userId: userId,
    email: email,
    type: 'password_reset',
    // 防重複使用的隨機數
    nonce: crypto.randomBytes(16).toString('hex'),
    // 生成時間戳
    iat: Math.floor(Date.now() / 1000)
  };

  // 15分鐘過期，使用專用密鑰
  return jwt.sign(payload, process.env.JWT_RESET_SECRET, { 
    expiresIn: '15m',
    issuer: '越南旅遊電商',
    audience: 'password_reset'
  });
};

/**
 * 驗證密碼重設Token
 * @param {string} token - JWT Token
 * @returns {object} 驗證結果
 */
export const verifyResetToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_RESET_SECRET, {
      issuer: '越南旅遊電商',
      audience: 'password_reset'
    });
    
    // 檢查Token類型
    if (decoded.type !== 'password_reset') {
      return { 
        valid: false, 
        error: 'Token 類型錯誤' 
      };
    }
    
    // 驗證成功
    return { 
      valid: true, 
      userId: decoded.userId, 
      email: decoded.email,
      nonce: decoded.nonce
    };
  } catch (error) {
    // 詳細錯誤分析
    let errorMessage = 'Token 驗證失敗';
    
    if (error.name === 'TokenExpiredError') {
      errorMessage = '重設連結已過期，請重新申請';
    } else if (error.name === 'JsonWebTokenError') {
      errorMessage = '無效的重設連結';
    } else if (error.name === 'NotBeforeError') {
      errorMessage = 'Token 尚未生效';
    }
    
    console.log(`❌ JWT驗證失敗: ${error.message}`);
    
    return { 
      valid: false, 
      error: errorMessage,
      details: error.message 
    };
  }
};

/**
 * 🧪 測試JWT功能（開發用）
 */
export const testJWT = () => {
  console.log('🧪 測試JWT功能...');
  
  // 生成測試token
  const testToken = generateResetToken(1, 'test@example.com');
  console.log('✅ 生成Token:', testToken.substring(0, 50) + '...');
  
  // 驗證token
  const result = verifyResetToken(testToken);
  console.log('✅ 驗證結果:', result);
  
  // 測試過期token（立即過期）
  const expiredToken = jwt.sign(
    { userId: 1, email: 'test@example.com', type: 'password_reset' },
    process.env.JWT_RESET_SECRET,
    { expiresIn: '-1s' } // 已經過期
  );
  
  const expiredResult = verifyResetToken(expiredToken);
  console.log('✅ 過期Token驗證:', expiredResult);
  
  return true;
};