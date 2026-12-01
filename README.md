# 毛孩小旅圖（petpal）

Vite + React + TypeScript 互動原型，手機優先，資料存在瀏覽器 localStorage（key 前綴 `petpal:v1:`）。

```bash
npm install
npm run dev     # 開發
npm run build   # 建置
```

- 清除資料／重看引言：瀏覽器 DevTools → Application → Local Storage → 刪除 `petpal:v1:*`
- 設定檔：`src/config.ts`（區塊與細項）、`src/subs.ts`（各細項欄位與文案）
- 本版未接：「出發看看」導航頁、底部導覽（背包／學習／個人）、「我的旅程」
