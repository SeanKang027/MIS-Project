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
└── 20260425qbit.sql         # PostgreSQL schema
```

## 啟動方式

### 後端（port 5001）

```bash
cd server
npm install
node index.js
```

需要 `.env` 檔案（放在 `server/` 目錄下）：

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_DATABASE=qbit
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_key    # Google Gemini AI（PDF 出題）
OPENAI_API_KEY=your_openai_key   # 備用（可選）
PORT=5001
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

主要資料表：

- `users` — 帳號、密碼雜湊、角色（1=學生, 2=教師）
- `village` — 村莊 id、名稱、邀請碼、建立者
- `village_member` — 學生與村莊的多對多關聯
- `dungeon` — 地下城 id、名稱、類型、題組 id
- `dungeon_progress` — 學生答題進度（每題是否答對）
- `material` — 上傳的 PDF 教材
- `question_set` — 題組（對應教材）
- `question` — 題目詳細內容（JSONB）
- `learning_record` — 學習歷程紀錄
