// 郵件發送服務 SMTP - 專門處理忘記密碼郵件

import nodemailer from "nodemailer";
import path from "path";
import { fileURLToPath } from "url";

// 檔案路徑設定
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logoPath = path.join(__dirname, "../public/logo-pc-light.png");

// Gmail SMTP 設定
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER, // ex556615@gmail.com
    pass: process.env.GMAIL_APP_PASSWORD, // 你的16位App Password
  },
});

/**
 * 發送密碼重設連結郵件
 * @param {string} email - 收件人Email
 * @param {string} resetLink - 重設密碼連結
 * @param {string} userName - 用戶名稱（暱稱優先）
 * @returns {Promise<object>} 發送結果
 */
export const sendPasswordResetEmail = async (
  email,
  resetLink,
  userName = "會員"
) => {
  const mailOptions = {
  from: `"xin chào 新橋旅遊" <${process.env.GMAIL_USER}>`,
  to: email,
  subject: "🔐 密碼重設連結 - xin chào 新橋旅遊",
  html: `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f8f9fa;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="margin:0 auto;background:#ffffff;">
          
          <!-- Header -->
          <tr>
            <td align="center" style="background: linear-gradient(135deg, #d06224 0%, #ff8247 100%); padding:30px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-right:10px;">
                    <img src="cid:logo" width="125" height="50" alt="新橋旅遊" style="display:block;" />
                  </td>
                  <td>
                    <span style="color:#ffffff; font-size:28px; font-weight:500; font-family:Arial,Helvetica,sans-serif;">
                      新橋旅遊
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:40px 30px; background:#ffffff;">
              <h2 style="color:#333333; font-size:24px; font-weight:600; margin:0 0 20px; font-family:Arial,Helvetica,sans-serif;">
                🔐 密碼重設申請
              </h2>

              <p style="color:#666666; font-size:16px; line-height:1.6; margin:0 0 20px; font-family:Arial,Helvetica,sans-serif;">
                親愛的 <strong style="color:#d06224;">${userName}</strong>，
              </p>

              <p style="color:#666666; font-size:16px; line-height:1.6; margin:0 0 30px; font-family:Arial,Helvetica,sans-serif;">
                我們收到了您的密碼重設申請。請點擊下方按鈕來重設您的密碼：
              </p>

              <!-- Reset Button -->
              <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:40px auto;">
                <tr>
                  <td align="center" bgcolor="#d06224" style="border-radius:50px;">
                    <a href="${resetLink}"
                      style="display:inline-block; padding:16px 40px; background:linear-gradient(135deg,#d06224 0%,#ff8247 100%); 
                             color:#ffffff; text-decoration:none; border-radius:50px; font-weight:bold; 
                             font-size:16px; font-family:Arial,Helvetica,sans-serif;">
                      🔐 重設我的密碼
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Warning Box -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:30px 0; background:#fff3cd; border:1px solid #ffeaa7; border-left:4px solid #ffc107; border-radius:8px;">
                <tr>
                  <td style="padding:20px; font-family:Arial,Helvetica,sans-serif;">
                    <h4 style="color:#856404; font-size:16px; margin:0 0 10px;">⚠️ 重要提醒</h4>
                    <ul style="color:#856404; font-size:14px; line-height:1.6; margin:0; padding-left:20px;">
                      <li>此連結將在 <strong>15 分鐘</strong> 後自動失效</li>
                      <li>連結只能使用 <strong>一次</strong></li>
                      <li>如果您沒有申請密碼重設，請忽略此郵件</li>
                      <li>請勿將此連結分享給他人</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- Fallback Link -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:20px; background:#f8f9fa; border-radius:8px;">
                <tr>
                  <td style="padding:15px; font-family:Arial,Helvetica,sans-serif;">
                    <p style="color:#666666; font-size:13px; margin:0; line-height:1.4;">
                      💡 <strong>連結無法點擊？</strong><br/>
                      請複製以下網址到瀏覽器位址列：<br/>
                      <span style="color:#d06224; word-break:break-all; font-family:monospace;">${resetLink}</span>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background:#f1f3f4; padding:25px 30px; border-top:1px solid #e8eaed; font-family:Arial,Helvetica,sans-serif;">
              <p style="color:#5f6368; font-size:13px; margin:0 0 5px;">© 2025 心橋旅遊版權所有</p>
              <p style="color:#9aa0a6; font-size:11px; margin:0;">此郵件由系統自動發送，請勿直接回覆 | 如有問題請聯繫客服</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
    `,
    attachments: [
      {
        filename: "logo-pc-light.png",
        path: logoPath,
        cid: "logo", // 與 html <img src="cid:logo"> 對應
      },
    ],
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ 密碼重設郵件已發送至: ${email}`);
    console.log(`📧 郵件ID: ${result.messageId}`);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ 郵件發送失敗:", error);

    // 詳細錯誤分析
    let errorMessage = "郵件發送失敗";
    if (error.code === "EAUTH") {
      errorMessage = "Gmail 認證失敗，請檢查 App Password";
    } else if (error.code === "ECONNECTION") {
      errorMessage = "網路連接失敗";
    } else if (error.responseCode === 535) {
      errorMessage = "認證失敗，請確認 Gmail App Password 正確";
    }

    return {
      success: false,
      error: errorMessage,
      details: error.message,
    };
  }
};

/**
 * 測試郵件連線
 * @returns {Promise<boolean>} 連線是否成功
 */
export const testEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("✅ Gmail SMTP 連線測試成功");
    return true;
  } catch (error) {
    console.error("❌ Gmail SMTP 連線測試失敗:", error);
    return false;
  }
};

// 🧪 開發測試用函數（正式環境請移除）
export const sendTestEmail = async (testEmail) => {
  const testLink = `${process.env.FRONTEND_URL}/reset-password?token=test123`;
  return await sendPasswordResetEmail(testEmail, testLink, "測試用戶");
};
