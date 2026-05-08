# Qbit — 遊戲化學習平台

RPG + Kahoot 混合式互動答題系統。教師上傳 PDF → AI 自動出題 → 學生在地下城中對戰怪物作答。

---

## 架構總覽

```
MIS-Project/
├── qbit-frontend-tsaichi/   # 主前端（React + Vite）
├── server/                  # 統一後端（Express + Socket.io）
├── Qbit-react/              # Sheena 前端（參考用，已整合至主前端）
├── client/                  # 原始簡易前端（參考用）
└── 20260425qbit.sql         # PostgreSQL 基礎 schema
```

---

## 啟動前準備

### 1. 建立 PostgreSQL 資料庫

```sql
-- 在 psql 中執行
CREATE DATABASE qbit;
```

### 2. 匯入基礎 Schema

```bash
psql -U postgres -d qbit -f 20260425qbit.sql
```

> 這會建立：`users`、`village`、`village_member`、`material`、`question_set`、`question`、`learning_record` 等基礎資料表。
> `dungeon`、`dungeon_progress`、`notice` 三張表會在伺服器首次啟動時自動建立。

### 3. 建立後端環境變數

在 `server/` 目錄下建立 `.env`（參考 `server/.env.example`）：

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=你的密碼
DB_DATABASE=qbit
JWT_SECRET=任意字串（建議 32 位以上隨機字串）
GEMINI_API_KEY=your_gemini_key    # Google Gemini AI（PDF 出題功能需要）
OPENAI_API_KEY=your_openai_key    # 備用（可選）
PORT=5001
```

> `GEMINI_API_KEY` 若留空，PDF 上傳出題功能無法使用，其他功能不受影響。

---

## 啟動方式

### 後端（port 5001）

```bash
cd server
npm install
node index.js
```

啟動成功時應看到：
```
🚀 後端伺服器運行在 http://localhost:5001
✅ DB 連線成功，資料表已就緒
```

### 前端（port 5173）

```bash
cd qbit-frontend-tsaichi
npm install
npm run dev
```

---

## 後端 API 一覽（所有請求 → localhost:5001）

### 認證
| Method | 路徑 | 說明 |
|--------|------|------|
| POST | `/api/register` | 註冊（account, password, role） |
| POST | `/api/login` | 登入，回傳 JWT token |
| POST | `/api/rename` | 修改帳號 ID |
| POST | `/api/change-password` | 修改密碼 |

### 村莊
| Method | 路徑 | 說明 |
|--------|------|------|
| POST | `/api/village` | 教師建立村莊，產生邀請碼 |
| GET | `/api/villages?account=` | 取得教師的村莊列表 |
| POST | `/api/village/join` | 學生用邀請碼加入村莊 |
| GET | `/api/student-villages?account=` | 取得學生已加入的村莊列表 |
| GET | `/api/village/:villageId/members` | 取得村莊的學生名單 |
| DELETE | `/api/village/member` | 教師踢除村莊學生 |

### 公告
| Method | 路徑 | 說明 |
|--------|------|------|
| POST | `/api/notice` | 教師發送公告 |
| GET | `/api/notices/:villageId` | 取得村莊公告 |
| GET | `/api/notices/student/:account` | 取得學生所在所有村莊的公告 |

### 地下城
| Method | 路徑 | 說明 |
|--------|------|------|
| POST | `/api/dungeon` | 新增地下城 |
| GET | `/api/dungeons` | 取得所有地下城列表 |
| POST | `/api/dungeon-progress` | 記錄學生答題進度 |
| GET | `/api/dungeon-progress/:account/:dungeonId` | 取得學生進度 |

### 題庫 & AI 出題
| Method | 路徑 | 說明 |
|--------|------|------|
| POST | `/api/generate` | 上傳 PDF → AI 自動產生題目（multipart/form-data） |
| GET | `/api/quiz/sets` | 列出所有題組 |
| GET | `/api/quiz/sets/:setId` | 取得指定題組的所有題目 |

### Socket.io 事件（即時對戰 Kahoot）
| 事件 | 方向 | 說明 |
|------|------|------|
| `create-room` | client→server | 教師建立房間（setId） |
| `join-room` | client→server | 學生加入房間（code, nickname） |
| `start-game` | client→server | 教師開始遊戲 |
| `submit-answer` | client→server | 學生提交答案（code, answerIndex） |
| `next-question` | client→server | 教師進到下一題 |
| `question-start` | server→client | 廣播題目 |
| `question-result` | server→client | 廣播本題結果 |
| `room-update` | server→client | 玩家列表更新 |
| `game-over` | server→client | 遊戲結束 |

---

## 遊戲流程

```
標題畫面
  ↓ 登入 / 註冊
學生: GameHub → 選擇村莊 → VillageScene → 無限地圖 → 地下城
  · MONSTER 型：Phaser 2D 對戰，單人刷題
  · BOSS 型：Kahoot 多人即時對戰

教師: GameHub → 選擇/建立村莊 → 上傳 PDF → AI 出題 → 建立地下城 → 主持 Kahoot
```

---

## 資料庫 Schema（PostgreSQL）

### 基礎表（由 `20260425qbit.sql` 匯入）
- `users` — 帳號、密碼雜湊、角色（1=學生, 2=教師）
- `village` — 村莊 id、名稱、邀請碼、建立者
- `village_member` — 學生與村莊的多對多關聯
- `material` — 上傳的 PDF 教材
- `question_set` — 題組（對應教材）
- `question` — 題目詳細內容（JSONB）
- `learning_record` — 學習歷程紀錄

### 自動建立表（伺服器啟動時 CREATE TABLE IF NOT EXISTS）
- `dungeon` — 地下城 id、名稱、類型、題組 id
- `dungeon_progress` — 學生答題進度（每題是否答對）
- `notice` — 村莊公告（sender_account、content、created_at）
