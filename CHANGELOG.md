# CHANGELOG

## [2026-07-17] — 村莊夜晚背景、教學進度改存後端、題目編輯功能

---

### 新功能

#### 村莊夜晚背景
- `VILLAGE_BACKGROUNDS` 新增 `night` 變體（四層視差圖 + 商店預覽圖），寫法比照既有的 `dusk`
- `InfiniteVillageScene`、`HomeVillageScene` 皆已用 `getVillageBg(account)` 通用讀取，無需個別改動即可套用
- 商店「村莊背景」新增可購買項目：夜晚 80 金幣

#### 題目編輯（EditQuestions）
- 新增 `EditQuestions.jsx` 頁面，教師可編輯已產生的題組內容
- 新增後端路由 `PUT /api/quiz/sets/:setId`，更新題目後寫回 `question` 表 `detail` 欄位

---

### 調整

#### 背景圖資產整理
- `frontend/src/assets/backgrounds/` 依場景拆成 `hub/`、`village/` 子資料夾

#### CreateDungeon 建立成功提示
- 送出後顯示「建立成功」提示動畫，1.8 秒後自動返回地圖，取代原本直接跳轉

---

### Bug 修正

#### 教師新手教學重開伺服器後重複跳出
- **根本原因**：6 處教師端新手教學（村莊、村莊彈窗、Hub、建立地下城、Kahoot 主持、Infinite Village）的「看過了」狀態原本只存在瀏覽器 `localStorage`
- **修正**：新增資料表 `user_tutorial_seen`（綁帳號），新增 `GET /api/tutorial-status`、`POST /api/tutorial-seen`；6 處教學元件改為呼叫後端記錄，不再依賴瀏覽器儲存

#### 村莊全景背景圖片遺失
- `backgroundSprites.js` 引用的 `bg_village_map_day.png` 已被刪除但 import 未同步移除，導致建置失敗；改指向現存的 `bg_village.png`

---

## [2026-07-16] — 區域網路多人連線、角色腳底定位、精靈圖統一、商店調整

---

### 新功能

#### 區域網路（LAN）多人連線支援
- 新增 `start.ps1` 一鍵啟動腳本：自動偵測本機 LAN IP，分別在兩個 PowerShell 視窗啟動後端與前端
- 新增 `frontend/src/config.js`：`API_BASE` 集中管理後端 URL，`VITE_API_URL` 環境變數控制；未設定時自動 fallback 到 `localhost:5001`
- Vite `server.host: true`，讓同 Wi-Fi 其他裝置可連線
- Socket.io CORS 改用 `origin: true`（反射任意 origin），支援教室多機環境
- 所有前端 hardcode `http://localhost:5001` 改為 `API_BASE`（19 個元件）

---

### 調整

#### 角色精靈圖腳底定位
- 所有 Phaser 場景（`PhaserGame`、`DungeonScene`、`InfiniteVillageScene`、`HomeVillageScene`、`ShopScene` CharacterPreview）的玩家精靈圖改用 `setOrigin(0.5, 1)`（腳底為錨點）
- Y 座標補償 `+ H * 0.11`，維持視覺位置不變
- `InfiniteVillageScene` 近身偵測改為純 X 軸距離（`Math.abs(player.x - effectiveX)`），避免腳底 Y 值升高後觸發範圍縮小

#### 精靈圖畫布統一
- player2–player9 全部裁切成 900×1500 統一畫布，人物內容底部對齊（8px 邊距）
- 透明背景保留（`Format32bppArgb`），消除裁切後黑底問題
- 所有角色在任何場景顯示高度一致（`normScale = H × 0.22 / 1500`），切換角色時腳踩同一水平線

#### 專案架構整理
- 前端資料夾由 `qbit-frontend-tsaichi/` 改名為 `frontend/`（對稱 `server/`）
- 背景圖統一命名格式：`bg_{scene}_{variant}.png`（如 `bg_hub_day.png`、`bg_village_map_night.png`）
- 角色精靈圖統一命名格式：`{direction}_{static|moving}.png`（player1/7/8/9 共 32 個檔案）

#### 商店調整
- 移除「村莊背景」選購區：`InfiniteVillageScene` 已改用固定視差層，舊選項對村莊場景無效
- 背景頁籤僅保留「大廳背景」；相關定價、免費項目、教師免費鍵亦同步清除

---

### Bug 修正

- **帳號大小寫**：行動裝置自動首字大寫導致登入失敗，後端比對改為 `LOWER(account)`
- **start.ps1 解析錯誤**：PowerShell 5.1 不支援 `&&`；改以 `-Command` 字串包裝命令，並優先選 Wi-Fi 網卡、排除 Hamachi/VirtualBox 虛擬 IP

---

## [2026-07-05] — 教師端新手教學、UI 一致性重整、資產命名統一、CSS Token 系統

---

### 新功能

#### 教師端新手教學系統（TutorialCoach）
- 新增 `TutorialCoach.jsx` 可重用教學引擎：支援 spotlight 聚光燈模式（box-shadow 鏤空法）與置中 modal 模式
- 新增 `HelpButton.jsx`（`?` 浮動按鈕）供教師隨時重播教學
- 教學觸發條件：首次登入自動啟動，完成後寫入 `localStorage`（`tutorialDone_{scope}_{account}`），同帳號不再重複觸發
- 覆蓋場景：`TeacherGameHub`（5 步）、`TeacherVillageScene`（6 步）、`CreateDungeon`（4 步）、`TeacherVillageModal`（1 步）、`InfiniteVillageScene`（1 步）、`Kahoot/TeacherPage`（1 步）

#### 固定設計解析度（1280×720 CSS Transform 縮放）
- 新增 `.game-viewport` 容器，固定 1280×720px，以 `transform: scale(var(--game-scale))` 自動縮放至任意視窗大小
- `position: fixed` 覆蓋層全部改為 `position: absolute; inset: 0`，解決 CSS transform 內 fixed 定位失效問題

---

### 調整

#### CSS 設計 Token 系統
- `App.css :root` 新增 z-index 分層變數（`--z-hud: 1000`、`--z-modal: 2000`、`--z-modal-top: 2100`、`--z-tutorial: 2500`、`--z-tutorial-modal: 3000`）及補充色彩變數
- `SettingsModal.css` z-index: 9999 → `var(--z-modal)`（消除異常高優先層）
- `GameHub.css`、`RetroModal.css`、`EnterVillageModal.css`、`QuestionDetailModal.css`、`TutorialCoach.css`、`HelpButton.css` 中的硬編碼顏色（`#FFD700`、`#ffcc00`）改為 `var(--primary-yellow)`
- 上述檔案中的硬編碼字型（`'Cubic 11'`、`'Courier New'`、`'Press Start 2P'`）改為 `var(--pixel-font)`

#### 資產命名統一
- 修正 Kahoot 資料夾拼字錯誤：`GrayBotton.png` → `GrayButton.png`、`YelloOption.png` → `YellowOption.png`
- 村莊建築資產去除無意義數字前綴：`3_door.PNG` → `village_door.png`、`3_exit.PNG` → `village_exit.png`、`3_memory.PNG` → `village_memory.png`、`3_notify.PNG` → `village_notice.png`、`3_student.PNG` → `village_student.png`
- 教師功能建築資產統一命名：`4_analysis.PNG` → `teacher_analysis.png`、`4_generate.PNG` → `teacher_generate.png`、`4_publish.PNG` → `teacher_publish.png`、`4_student.PNG` → `teacher_students.png`
- Hub 入口塔命名修正：`enter.png` → `hub_tower.png`（語意更明確）
- 修正異常檔名：`backgroundVillage1_night'.png`（多餘單引號）→ `backgroundVillage1_night.png`

#### 組件命名統一
- `GameHubTeacher.jsx` → `TeacherGameHub.jsx`，函數名改為 `TeacherGameHub`，與 `TeacherVillageScene`、`TeacherVillageModal`、`TeacherPage` 統一使用 Teacher 前綴
- `App.jsx` import 同步更新

#### 程式碼整合
- 新增 `src/utils/hubConfig.js`，export `HUB_BUILDING_POSITIONS`（4 個建築物的 left/top/width）
- `GameHub.jsx` 與 `TeacherGameHub.jsx` 的 `buildings` 陣列改以 spread 引入共用位置，消除重複維護兩份相同座標的問題

#### 背景圖片升級
- 三個背景圖轉換為 1280×720 PNG（`background1/2/3.png`），替換原始 JPEG，消除壓縮模糊

---

## [2026-05-09] — 後端整合、學生管理、公告系統、RWD 修正、戶外地圖補強、彈窗樣式統一、Kahoot 強化

---

### 新功能（追加）

#### 彈窗樣式統一（RetroModal）
- 新建 `RetroModal.css`：公告欄、同學名單、發送公告、錯題本全改為與登入/設定介面一致的黑框白底 Retro 風格
- 所有彈窗標題覆蓋全域白色設定，統一顯示黑色文字

#### 錯題記錄功能（WrongQuestionsModal）
- 學生於村莊大廳點擊 **Memory** 建築開啟錯題本
- 顯示地下城答錯的題目、選項（標記正確/錯誤）、詳解
- ★ 收藏 / ✕ 刪除 / 篩選只看收藏題目
- DungeonScene 答錯時自動記錄至 DB（`wrong_answer` 表，同題不重複）
- 新增 API：`POST/GET /api/wrong-answer`、`PATCH /:id/star`、`DELETE /:id`

#### Kahoot 房間管理強化
- **禁止重複暱稱**：`join-room` 檢查暱稱是否已存在，重複時回傳錯誤
- **學生主動退出**：等待畫面加「← 離開房間」按鈕，emit `leave-room` 即時更新老師名單
- **老師踢人**：等待畫面每位學生旁加 ✕ 按鈕，emit `kick-player`；學生收到 `kicked` 事件後自動退出並提示
- **老師退出通知學生**：老師按 BACK 時 emit `close-room`，所有學生收到 `room-closed` 後自動返回
- **老師斷線終止遊戲**：`disconnect` 事件偵測老師角色斷線，廣播 `room-closed`（reason: teacher-disconnected），學生收到後顯示斷線訊息並退出

#### 公告欄功能完善
- **老師可刪除公告**：老師端公告欄每則公告有刪除按鈕（`DELETE /api/notice/:noticeId`）
- **學生可標記已讀**：已讀狀態存於 `localStorage`（key 以帳號區分，互不影響）
- **老師查看自己的公告**：新增 `GET /api/notices/teacher/:account` 讓老師查看已發送的公告

### Bug 修正（追加）

#### 教師端 Kahoot 結束後主畫面貼圖位移
- `GameHubTeacher.jsx` 建築物寬度 `px` → `%`，`width` 從 `<img>` 移至外層 `<div>`

#### 戶外地圖物件位置與比例隨視窗大小變動
- 引入 `SR = H / 810`（scaleRatio），水管 / 旗幟 / 角色的 Y 偏移與 scale 全部乘上 `SR`，確保任何視窗尺寸下比例一致

#### CSS canvas override 影響 Kahoot MonsterScene
- `.game-viewport canvas` 改為 `.phaser-fill canvas`，只針對全螢幕 Phaser 場景，不影響 Kahoot 怪物 canvas

#### CreateDungeon 地下城位置重疊
- 建立地下城前查詢 DB 最大 `worldX`，新地下城放在 `maxX + 800`

### 調整（追加）

- 紅色（BOSS）水管顯示比例 > 綠色（MONSTER）水管，各自按 `SR` 縮放
- VillageScene 非大門建築下移 `calc(X% + 20px)`
- `PhaserGame.jsx` 新增 `parseTopY()` 支援 `calc()` 格式 top 值
- 水管最小間距 450px，按 worldX 排序後自動補足

---

### 新功能

#### 學生管理（StudentListModal）
- 教師進入村莊後點擊 **Student** 建築，可查看村莊內所有學生名單，並一鍵踢除指定學生
- 學生進入村莊後點擊 **Student** 建築，可查看同班同學名單（唯讀）

#### 公告系統（SendNoticeModal / NoticeModal）
- 教師點擊村莊內 **Publish** 建築，可發送最多 300 字的文字公告給村莊所有學生
- 學生在 GameHub 點擊 **Notice** 或進入村莊點擊 **Notify** 建築，可查看所有收到的公告（含發佈者、村莊、時間）
- 公告資料儲存於資料庫，持久保留

---

### 後端變更

#### 兩個後端合併為一
- 原本 `qbit-backend`（port 3001，負責 auth、村莊、地下城）和 `server`（port 5000，負責 AI 出題、Socket.io）拆成兩個服務
- 整合後統一由 `server/index.js` 在 **port 5001** 提供所有服務
- 移除 `qbit-backend/` 資料夾，前端所有 API 呼叫統一指向 `localhost:5001`

#### 新增 API
| Method | 路徑 | 說明 |
|--------|------|------|
| GET | `/api/village/:villageId/members` | 取得村莊學生名單 |
| DELETE | `/api/village/member` | 踢除村莊學生 |
| POST | `/api/notice` | 發送村莊公告 |
| GET | `/api/notices/:villageId` | 取得村莊公告列表 |
| GET | `/api/notices/student/:account` | 取得學生所有村莊的公告 |

#### 新增資料表
- `notice`（notice_id, village_id, sender_account, content, created_at）— 伺服器啟動時自動建立

---

### Bug 修正

#### 視窗縮放時貼圖跑版（RWD）
- **根本原因**：建築物貼圖用固定 `px` 寬度，只有 `left/top` 用百分比，兩者單位不一致導致比例變化時跑位
- **修正**：建築物 `width` 改為 `%`（相對父容器），並將寬度樣式從 `<img>` 移至外層 `<div>`，使 CSS 百分比正確解析

#### 橫向拉伸時底圖比例改變
- **根本原因**：所有場景用 `100vw × 100vh`，只做橫向拉伸時背景圖被不等比例拉伸
- **修正**：新增 `.game-viewport` 容器（`min(100vw, 100vh × 16/9)`），維持固定 16:9 比例，多餘空間顯示黑邊（letterbox）；所有場景改為 `100%/100%` 填滿此容器

#### 進入地下城時背景透出來或畫面被裁切
- **根本原因**：InfiniteVillageScene / DungeonScene 的根容器殘留 `100vw/100vh`，Phaser canvas 尺寸不隨視窗更新
- **修正**：根容器改為 `100%/100%`；新增 `.game-viewport canvas { width: 100% !important; height: 100% !important }` CSS 規則，確保 canvas 永遠填滿容器

#### Phaser 角色大小與碰撞範圍不跟視窗縮放
- **根本原因**：`PhaserGame.jsx` 用 `Scale.NONE` 且角色 scale 固定寫死
- **修正**：角色 scale 按 `W / 1440` 比例計算；碰撞觸發距離同步縮放；改用 destroy+recreate（防抖 250ms）確保 resize 後重建正確尺寸

#### Kahoot 答題畫面不跟視窗縮放
- **根本原因**：計時器（200px）、HP 血條（260px）、排行榜面板（320px）等關鍵元素使用固定 `px`
- **修正**：全部改為 `clamp(min, vw, max)` viewport 相對單位

---

### 其他

#### .gitignore 更新
- 新增 `server/uploads/`（PDF 暫存）、`server/outcome/`（AI 出題結果）至忽略清單
- `client/dist/` 改為 `**/dist/`（涵蓋所有前端專案）

#### README 更新
- 補充完整啟動步驟（建立 DB → 匯入 schema → 設定 .env → 啟動服務）
- 新增公告、成員管理 API 文件
- 說明哪些資料表由 schema 匯入、哪些由伺服器自動建立
