# Task System

React + Supabase 任務管理系統，支援管理員與一般使用者角色。

## 功能
- 使用者登入 / 登出
- 使用者：查看任務、標記完成、日曆歷程
- 管理員：管理任務、管理使用者、查看所有完成記錄
- Supabase Edge Function：每日提醒

## 快速開始

```bash
cp .env.example .env
# 填入 Supabase URL 和 Anon Key

npm install
npm start
```

## Supabase 設定
1. 建立新專案
2. 執行 `supabase_schema.sql`
3. 部署 Edge Function: `supabase functions deploy daily-reminder`

## 環境變數
| 變數 | 說明 |
|------|------|
| REACT_APP_SUPABASE_URL | Supabase 專案 URL |
| REACT_APP_SUPABASE_ANON_KEY | Supabase Anon Key |
