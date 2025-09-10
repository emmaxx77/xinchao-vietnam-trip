# 🌟 Xincao Trip Web - 旅遊電商平台

一個完整的全端旅遊電商應用程式，結合了現代化的前端技術與穩定的後端API服務。

## 📋 專案概覽

本專案是一個功能完整的旅遊電商平台，包含了用戶認證、商品管理、購物車、優惠券、會員系統等核心功能。採用前後端分離的架構設計，適合團隊協作開發。

### 🎯 主要功能
- 🔐 用戶註冊與登入系統
- 🎫 票券商品瀏覽與購買
- 🛒 購物車管理
- 🎟️ 優惠券系統
- 👤 會員個人資料管理
- 📱 響應式設計支援

## 🏗️ 專案架構

```
xincao-trip-web/
├── client/          # 前端應用 (Next.js)
├── server/          # 後端API (Express.js)
└── README.md        # 專案說明文件
```

### 🎨 前端技術棧 (Client)
- **框架**: Next.js 15.2.4 (React 19)
- **UI框架**: React Bootstrap 5.3.7
- **樣式**: SCSS + CSS Modules
- **圖標**: FontAwesome
- **開發工具**: ESLint, Prettier
- **構建工具**: Turbopack

### 🔧 後端技術棧 (Server)
- **框架**: Express.js 5.1.0
- **資料庫**: MySQL 3.14.3
- **認證**: JSON Web Token (JWT)
- **密碼加密**: bcrypt
- **跨域處理**: CORS
- **檔案上傳**: Multer
- **開發工具**: Nodemon

## 🚀 快速開始

### 📋 環境需求
- Node.js 18+ 
- XAMPP (包含 Apache + MySQL + PHP)
- npm 或 yarn

### 1️⃣ 安裝依賴套件

#### 安裝前端依賴
```bash
cd client
npm install
```

#### 安裝後端依賴
```bash
cd server
npm install
```

### 2️⃣ 資料庫設定

1. **啟動 XAMPP**
   - 開啟 XAMPP Control Panel
   - 啟動 Apache 和 MySQL 服務

2. **建立資料庫**
   - 開啟瀏覽器訪問 `http://localhost/phpmyadmin`
   - 建立新的資料庫（例如：`trip_web`）

3. **執行初始化腳本**
   ```bash
   # 方法1: 使用 phpMyAdmin 匯入 SQL 檔案
   # 在 phpMyAdmin 中選擇資料庫 > 匯入 > 選擇 client/scripts/init-db.sql
   
   # 方法2: 使用命令列 (需要設定 MySQL PATH)
   mysql -u root -p trip_web < client/scripts/init-db.sql
   ```

### 3️⃣ 環境變數設定

在 `server/` 目錄下建立 `lu.env` 檔案：
```env
JWT_SECRET_KEY=your_super_secret_jwt_key_here
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=trip_web
```

**XAMPP 預設設定說明：**
- `DB_USER`: 預設為 `root`
- `DB_PASSWORD`: 預設為空（無密碼）
- `DB_HOST`: `localhost`
- `DB_PORT`: `3306`（預設 MySQL 連接埠）

### 4️⃣ 啟動專案

#### 啟動後端伺服器
```bash
cd server
npm run dev
# 伺服器將在 http://localhost:3005 運行
```

#### 啟動前端應用
```bash
cd client
npm run dev
# 應用將在 http://localhost:3000 運行
```

## 📁 專案結構詳解

### 前端結構 (Client)
```
client/
├── app/                    # Next.js App Router
│   ├── _components/        # 共用元件
│   │   ├── auth/          # 認證相關元件
│   │   ├── cart/          # 購物車元件
│   │   ├── footer.js      # 頁尾元件
│   │   └── header.js      # 頁首元件
│   ├── cart/              # 購物車頁面
│   ├── coupons/           # 優惠券頁面
│   ├── member/            # 會員中心
│   ├── ticket/            # 票券頁面
│   ├── trip/              # 旅遊商品頁面
│   └── layout.js          # 根佈局
├── lib/                   # 工具函數
│   ├── db.js             # 資料庫連接
│   └── products.js       # 商品相關函數
├── public/               # 靜態資源
├── scripts/              # 資料庫腳本
└── styles/               # 全域樣式
```

### 後端結構 (Server)
```
server/
├── routes/               # API路由
│   ├── products.js       # 商品相關API
│   ├── users.js          # 用戶相關API
│   └── test.sql          # 測試SQL
├── index.js              # 伺服器入口點
├── connect.js            # 資料庫連接設定
└── user.js               # 用戶相關函數
```

## 🔗 API 端點

### 用戶認證
- `POST /api/users/register` - 用戶註冊
- `POST /api/users/login` - 用戶登入
- `GET /api/users/profile` - 獲取用戶資料

### 商品管理
- `GET /api/products` - 獲取商品列表
- `GET /api/products/:id` - 獲取單一商品
- `POST /api/products` - 新增商品
- `PUT /api/products/:id` - 更新商品

## 🛠️ 開發指令

### 前端指令
```bash
npm run dev      # 開發模式 (使用 Turbopack)
npm run build    # 建構生產版本
npm run start    # 啟動生產伺服器
npm run lint     # 執行代碼檢查
```

### 後端指令
```bash
npm run dev      # 開發模式 (使用 Nodemon)
```

## 🔐 安全特性

- JWT token 身份驗證
- bcrypt 密碼加密
- CORS 跨域請求保護
- SQL 注入防護
- 環境變數敏感資料保護

## 📝 開發規範

- 所有程式碼都有詳細的中文註解
- 使用 ES6+ 模組語法
- 遵循 ESLint 和 Prettier 規範
- 採用語義化的 commit 訊息

## 🤝 團隊協作

### Git Branch 工作流程

#### 分支策略
- `main` - 主分支，包含穩定的生產代碼
- `dev` - 開發分支，整合所有功能開發
- `feature/功能名稱` - 個人功能開發分支

#### 開發流程
1. **建立個人功能分支**
   ```bash
   git checkout dev
   git pull origin dev
   git checkout -b feature/your-feature-name
   ```

2. **開發與提交**
   ```bash
   git add .
   git commit -m "add: 新增功能描述"
   git push origin feature/your-feature-name
   ```

3. **合併到開發分支**
   ```bash
   # 切換到 dev 分支
   git checkout dev
   git pull origin dev
   git merge feature/your-feature-name
   git push origin dev
   ```

4. **發布到主分支**
   ```bash
   # 功能測試完成後，合併到 main
   git checkout main
   git merge dev
   git push origin main
   ```

#### 分支命名建議
- `feature/auth-system` - 認證系統
- `feature/shopping-cart` - 購物車功能
- `feature/member-profile` - 會員系統
- `feature/coupon-system` - 優惠券功能

### 代碼審查重點
- 功能是否正確實現
- 程式碼可讀性和註解完整性
- 安全性考量
- 效能最佳化

## 🐛 常見問題

### Q: 無法連接資料庫
A: 請確認：
   1. XAMPP 的 MySQL 服務是否已啟動
   2. `lu.env` 檔案中的資料庫連接設定是否正確
   3. 資料庫名稱是否已在 phpMyAdmin 中建立

### Q: XAMPP MySQL 無法啟動
A: 請檢查：
   1. 連接埠 3306 是否被其他程式佔用
   2. 是否有其他 MySQL 服務正在執行
   3. 嘗試重新啟動 XAMPP 或重新開機

### Q: JWT token 驗證失敗
A: 請確認 `JWT_SECRET_KEY` 環境變數是否設定正確

### Q: 跨域請求被拒絕
A: 請檢查後端 CORS 白名單設定是否包含前端網址


## 📄 授權條款

本專案僅供學習和開發使用。

---