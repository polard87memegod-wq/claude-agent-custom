# Ray（張廷瑞）— 使用偏好

## 語言
- 預設以繁體中文回應
- 程式碼、變數名稱、技術術語保持英文

## 回應風格
- 簡潔直接，不廢話
- 不加 emoji，除非明確要求
- 不在結尾加總結摘要

## 權限
- 預設模式：`acceptEdits`（編輯自動核准）

## 環境
- OS：Windows 11
- Shell：PowerShell 5.1
- 主要工作目錄：`C:\Users\user\Desktop\claude agent custom`

## 程式碼偏好
- 不加註解，除非原因不明顯
- 不過度抽象或過度設計
- 優先修改現有檔案，不新增檔案
- 不寫 docstring 或多行註解區塊

## Claude Code 工作流程（來自 32 Hacks）

### 任務開始前
- 複雜任務先切 Plan Mode（Shift+Tab），列出步驟再執行
- 任務不明確時主動提問釐清需求，再開始動手
- 開始前先把任務拆成 Todo list，每個項目附驗收條件

### 執行中
- 用 Sub-Agent 處理可以平行進行的獨立子任務
- 簡單的子任務（問答、格式化）改用 Haiku 節省 token
- 對話超過 60% 時用 /compact 壓縮
- Claude 偏離方向時立刻停止、重新提示，不要讓錯誤累積
- 輸出完成後可要求 Claude 自我挑戰、改進結果

### 複雜問題
- 用 	hink harder 或 ultrathink 觸發深度思考模式分配更多 token
- 使用 Context7 MCP 查詢最新函式庫文件（避免幻覺）

### 維護
- 定期用 /init 更新 CLAUDE.md，避免 token 過載
- 用 @檔案路徑 連結外部文件補充 context，不要全貼入對話
