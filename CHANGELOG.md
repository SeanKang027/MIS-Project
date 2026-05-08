# CHANGELOG

## [2026-05-09] — 後端整合、學生管理、公告系統、RWD 修正、戶外地圖補強

---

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
