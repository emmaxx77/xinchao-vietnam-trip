# Git Branch 操作指南

## 🌳 分支基本概念

### 什麼是分支 (Branch)？
- **分支**就像是平行宇宙，你可以在不同的分支上開發不同的功能
- **main分支**是主要分支，通常是穩定的、可發布的版本
- **功能分支**是從main分支分出來的，用來開發新功能

```
main ----o----o----o----o  (穩定版本)
          \
           o----o----o  feature-branch (開發新功能)
```

## 📋 常用指令速查表

### 🔍 查看狀態
```bash
# 查看當前分支和檔案狀態
git status

# 查看所有分支
git branch -a

# 查看目前在哪個分支 (有*號的就是當前分支)
git branch
```

### 🔄 分支切換
```bash
# 切換到existing分支
git checkout branch-name

# 創建新分支並切換過去
git checkout -b new-branch-name

# 切換回main分支
git checkout main
```

### 📝 提交變更
```bash
# 1. 加入所有變更檔案
git add .

# 2. 提交變更 (記得寫有意義的訊息)
git commit -m "你的提交訊息"
```

### 🔗 合併分支
```bash
# 1. 先切換到要合併「到」的分支 (通常是main)
git checkout main

# 2. 把其他分支合併進來
git merge feature-branch-name
```

### ☁️ 遠端操作
```bash
# 推送當前分支到遠端
git push origin branch-name

# 推送main分支
git push origin main

# 拉取遠端最新變更
git pull origin main
```

## 🚨 常見問題解決

### 問題1: 推送被拒絕 (non-fast-forward)
```bash
# 錯誤訊息: Updates were rejected because the tip of your current branch is behind

# 解決方法:
git pull origin main  # 先拉取遠端變更
git push origin main  # 再推送
```

### 問題2: 在錯誤的分支上工作
```bash
# 如果你在scss-bug分支，但想要推送到main:

# 1. 確認當前在哪個分支
git branch

# 2. 提交當前變更
git add .
git commit -m "提交訊息"

# 3. 切換到main分支
git checkout main

# 4. 合併你的分支
git merge scss-bug

# 5. 推送到遠端
git push origin main
```

### 問題3: 忘記自己改了什麼
```bash
# 查看檔案變更
git status

# 查看具體變更內容
git diff

# 查看提交歷史
git log --oneline -10
```

### 問題4: 想要取消變更
```bash
# 取消單一檔案的變更 (還沒add的時候)
git restore filename

# 取消所有變更 (還沒add的時候)
git restore .

# 如果已經add但還沒commit
git reset HEAD filename  # 取消單一檔案的staging
git reset HEAD          # 取消所有staging
```

## 🎯 你的專案常用流程

### 日常開發流程
```bash
# 1. 確認在正確分支
git status
git branch

# 2. 如果不在你要的分支，切換過去
git checkout your-feature-branch

# 3. 開發完成後，提交變更
git add .
git commit -m "描述你做了什麼"

# 4. 推送到遠端 (如果是功能分支)
git push origin your-feature-branch
```

### 合併到main的流程
```bash
# 1. 先在功能分支提交所有變更
git add .
git commit -m "完成功能開發"

# 2. 切換到main分支
git checkout main

# 3. 確保main分支是最新的
git pull origin main

# 4. 合併你的功能分支
git merge your-feature-branch

# 5. 推送到遠端
git push origin main
```

## 🛡️ 安全建議

### 推送前檢查清單
- [ ] 確認在正確的分支上
- [ ] 檢查`git status`確認沒有意外的檔案
- [ ] 確認commit訊息清楚明確
- [ ] 推送前先`git pull`確保沒有衝突

### 分支命名建議
```bash
# 好的分支名稱範例:
feature/member-profile    # 新功能
bugfix/login-error       # 修bug
hotfix/payment-issue     # 緊急修復
scss-bug                 # 你現在的分支名稱是OK的
```

## 📚 你目前的分支狀況

### 你的分支架構
```
main ←── 主要分支 (穩定版本)
  |
  └── scss-bug ←── 你的開發分支 (SCSS相關修復)
```

### 你常用的指令組合
```bash
# 查看狀況
git status
git branch

# 切換到scss-bug繼續開發
git checkout scss-bug

# 完成開發後合併到main
git checkout main
git merge scss-bug
git push origin main
```

## ⚡ 快速救急指令

### 當你完全搞混時
```bash
# 看看你在哪裡
git status
git branch

# 看看最近的提交
git log --oneline -5

# 看看遠端分支狀況
git remote -v
git branch -a
```

### 當推送失敗時
```bash
# 方法1: 先拉取再推送
git pull origin main
git push origin main

# 方法2: 檢查是否在正確分支
git branch  # 確認你在main分支
git checkout main  # 如果不在就切換過去
```

## 🎮 練習建議

### 基本操作練習
1. 創建一個測試分支: `git checkout -b test-branch`
2. 修改一個檔案，提交: `git add . && git commit -m "測試"`
3. 切換回main: `git checkout main`
4. 合併測試分支: `git merge test-branch`
5. 刪除測試分支: `git branch -d test-branch`


---
