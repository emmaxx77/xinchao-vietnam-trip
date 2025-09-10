# 🔄 整體工作流架構

## 📧 完整用戶流程：

1. 用戶點擊「忘記密碼」
2. 輸入 Email → 前端發送請求到 /api/users/forgot-password
3. 後端檢查 Email 存在 → 生成 JWT Token → 發送重設連結郵件
4. 用戶收信點擊連結 → 跳轉到 /reset-password?token=xxx
5. 前端驗證 Token 有效性 → 顯示新密碼輸入表單
6. 用戶輸入新密碼 → 前端發送到 /api/users/reset-password
7. 後端驗證 Token → 更新密碼 → 返回成功訊息
8. 前端顯示成功訊息 → 自動跳轉回登入頁

## 🔧 技術架構：

Frontend (React/Next.js) ←→ Backend API (Express) ←→ Database (MySQL)
↓
Gmail SMTP (發送郵件)

# 建立環境變數 (.env)

## 後端 .env 

### JWT 設定

JWT_SECRET_KEY=your-super-secret-jwt-key-at-least-32-characters-long
JWT_RESET_SECRET=your-super-secret-jwt-key-at-least-32-characters-long

### 前端網址

FRONTEND_URL=http://localhost:3000

### Gmail SMTP 設定

GMAIL_USER=your-gmail@gmail.com
GMAIL_APP_PASSWORD=your-16-digit-app-password

### 資料庫設定 (你已經有的)

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your-password
DB_NAME=vietnam_tourism

## 安裝必要套件

在後端專案根目錄執行：

```bash
npm install nodemailer jsonwebtoken
```

確認已安裝：

- bcrypt (你們登入功能應該已經有)
- mysql2 (你們資料庫連接應該已經有)

## 重要注意事項

### 🔒 安全考量：

1. JWT_SECRET 必須夠長夠複雜（至少 32 字元）
2. FRONTEND_URL 要正確設定（本地開發和正式環境不同）
3. Gmail App Password 不是帳號密碼！
4. 即使用戶不存在也要返回成功訊息（防止 Email 枚舉）

### 📧 Gmail 設定步驟：

1. Google 帳戶 → 安全性 → 兩步驟驗證（必須開啟）
2. 應用程式密碼 → 選擇「郵件」→ 生成 16 位密碼
3. 複製密碼到 GMAIL_APP_PASSWORD

### 🧪 測試流程：

1. 先訪問 /api/users/test-email 確認郵件連線
2. 使用已註冊的 Email 測試忘記密碼功能
3. 檢查垃圾信件匣
4. 點擊連結測試重設功能

### ⚠️ 常見錯誤：

- "Auth failed" → 檢查 Gmail App Password
- "CORS error" → 確認 API 路徑正確
- "Token expired" → 重新申請重設連結
- 收不到信 → 檢查垃圾信件匣

### 🚀 開發順序建議：

1. 先設定環境變數和 Gmail
2. 建立工具函數和郵件服務
3. 新增後端 API 端點
4. 修改前端 AuthModal
5. 建立重設密碼頁面
6. 完整測試流程
