require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

const db = require('./config/db');
const JWT_SECRET = process.env.JWT_SECRET || 'qbit-secret';

// ── DB 初始化：建立所需資料表 ──────────────────────────────
db.query(`
  ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

  CREATE TABLE IF NOT EXISTS public.dungeon (
    id             BIGINT PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    type           VARCHAR(20)  NOT NULL,
    question_count INT,
    set_id         INT,
    pipe_key       VARCHAR(30),
    world_x        INT,
    creator_account VARCHAR(50),
    village_id     INT
  );
  ALTER TABLE public.dungeon ADD COLUMN IF NOT EXISTS village_id INT;

  CREATE TABLE IF NOT EXISTS public.dungeon_progress (
    student_account VARCHAR(50)  NOT NULL,
    dungeon_id      BIGINT       NOT NULL,
    question_idx    INT          NOT NULL,
    answered_correctly BOOLEAN   DEFAULT FALSE,
    PRIMARY KEY (student_account, dungeon_id, question_idx)
  );

  CREATE TABLE IF NOT EXISTS public.notice (
    notice_id      SERIAL PRIMARY KEY,
    village_id     INT          NOT NULL,
    sender_account VARCHAR(50)  NOT NULL,
    content        TEXT         NOT NULL,
    created_at     TIMESTAMPTZ  DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS public.wrong_answer (
    id             SERIAL PRIMARY KEY,
    student_account VARCHAR(50) NOT NULL,
    set_id         INT          NOT NULL,
    question_idx   INT          NOT NULL,
    question_text  TEXT         NOT NULL,
    options        JSONB        NOT NULL,
    correct_idx    INT          NOT NULL,
    student_idx    INT          NOT NULL,
    explanation    TEXT,
    is_starred     BOOLEAN      DEFAULT FALSE,
    created_at     TIMESTAMPTZ  DEFAULT NOW(),
    UNIQUE (student_account, set_id, question_idx)
  );

  ALTER TABLE public.users ADD COLUMN IF NOT EXISTS coins INT DEFAULT 0;

  CREATE TABLE IF NOT EXISTS public.user_items (
    user_account VARCHAR(50)  NOT NULL,
    item_id      VARCHAR(64)  NOT NULL,
    item_type    VARCHAR(20)  NOT NULL,
    bought_at    TIMESTAMPTZ  DEFAULT NOW(),
    PRIMARY KEY  (user_account, item_id, item_type)
  );

  CREATE TABLE IF NOT EXISTS public.user_tutorial_seen (
    user_account VARCHAR(50) NOT NULL,
    tutorial_key VARCHAR(30) NOT NULL,
    seen_at      TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY  (user_account, tutorial_key)
  );
`)
  .then(() => console.log('✅ DB 連線成功，資料表已就緒'))
  .catch(err => console.error('❌ DB 初始化失敗:', err.message));

// ── 健康檢查 ────────────────────────────────────────────────
app.get('/api/test', (req, res) => {
  res.json({ message: '連線成功！' });
});

// ── Quiz / Generate 路由 ─────────────────────────────────────
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/generate', require('./routes/generate'));

// ── 使用者認證 ────────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
  try {
    const { account, password, role } = req.body;
    const normalizedAccount = account.trim().toLowerCase();
    const roleInt = role === 'teacher' ? 2 : 1;

    const existing = await db.query(
      'SELECT user_id FROM public.users WHERE LOWER(user_name) = $1', [normalizedAccount]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: '帳號已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO public.users (user_name, role, password_hash) VALUES ($1, $2, $3)',
      [normalizedAccount, roleInt, hashedPassword]
    );
    res.json({ success: true, message: '註冊成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { account, password } = req.body;

    const result = await db.query(
      'SELECT * FROM public.users WHERE LOWER(user_name) = LOWER($1)', [account.trim()]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: '帳號不存在' });
    }

    const user = result.rows[0];
    if (!user.password_hash) {
      return res.status(401).json({ success: false, message: '帳號尚未設定密碼' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: '密碼錯誤' });
    }

    const roleStr = user.role === 2 ? 'teacher' : 'student';
    const token = jwt.sign(
      { account: user.user_name, role: roleStr },
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({ success: true, token, role: roleStr, account: user.user_name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.post('/api/rename', async (req, res) => {
  try {
    const { account, newAccount } = req.body;
    if (!newAccount?.trim()) {
      return res.status(400).json({ success: false, message: '新 ID 不可為空' });
    }

    const existing = await db.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [newAccount]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: '此 ID 已被使用' });
    }

    const result = await db.query(
      'UPDATE public.users SET user_name = $1 WHERE user_name = $2 RETURNING user_id',
      [newAccount.trim(), account]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: '帳號不存在' });
    }
    res.json({ success: true, message: 'ID 修改成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.post('/api/change-password', async (req, res) => {
  try {
    const { account, currentPassword, newPassword } = req.body;

    const result = await db.query(
      'SELECT * FROM public.users WHERE user_name = $1', [account]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '帳號不存在' });
    }

    const user = result.rows[0];
    if (!user.password_hash) {
      return res.status(401).json({ success: false, message: '帳號尚未設定密碼' });
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: '目前密碼錯誤' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.query(
      'UPDATE public.users SET password_hash = $1 WHERE user_name = $2',
      [newHash, account]
    );
    res.json({ success: true, message: '密碼修改成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 村莊管理 ──────────────────────────────────────────────────
app.post('/api/village', async (req, res) => {
  try {
    const { account, villageName } = req.body;
    if (!villageName?.trim()) {
      return res.status(400).json({ success: false, message: '村莊名稱不可為空' });
    }

    const userResult = await db.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '帳號不存在' });
    }
    const creatorId = userResult.rows[0].user_id;

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let inviteCode;
    for (let i = 0; i < 10; i++) {
      inviteCode = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const dup = await db.query(
        'SELECT village_id FROM public.village WHERE invite_code = $1', [inviteCode]
      );
      if (dup.rows.length === 0) break;
    }

    const result = await db.query(
      'INSERT INTO public.village (creator_id, village_name, invite_code) VALUES ($1, $2, $3) RETURNING village_id, village_name, invite_code',
      [creatorId, villageName.trim(), inviteCode]
    );
    res.json({ success: true, village: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.get('/api/villages', async (req, res) => {
  try {
    const { account } = req.query;
    const userResult = await db.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.json({ success: true, villages: [] });
    }
    const userId = userResult.rows[0].user_id;
    const result = await db.query(
      'SELECT village_id, village_name, invite_code FROM public.village WHERE creator_id = $1 ORDER BY village_id ASC',
      [userId]
    );
    res.json({ success: true, villages: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.post('/api/village/join', async (req, res) => {
  try {
    const { account, inviteCode } = req.body;

    const villageResult = await db.query(
      'SELECT village_id, village_name, invite_code FROM public.village WHERE invite_code = $1',
      [inviteCode.toUpperCase()]
    );
    if (villageResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '找不到此邀請碼的村莊' });
    }
    const village = villageResult.rows[0];

    const userResult = await db.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '帳號不存在' });
    }
    const studentId = userResult.rows[0].user_id;

    await db.query(
      `INSERT INTO public.village_member (village_id, student_id)
       VALUES ($1, $2) ON CONFLICT (village_id, student_id) DO NOTHING`,
      [village.village_id, studentId]
    );
    res.json({ success: true, village });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.get('/api/student-villages', async (req, res) => {
  try {
    const { account } = req.query;
    const userResult = await db.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.json({ success: true, villages: [] });
    }
    const userId = userResult.rows[0].user_id;
    const result = await db.query(
      `SELECT v.village_id, v.village_name, v.invite_code
       FROM public.village v
       JOIN public.village_member vm ON v.village_id = vm.village_id
       WHERE vm.student_id = $1 ORDER BY v.village_id ASC`,
      [userId]
    );
    res.json({ success: true, villages: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 地下城管理 ────────────────────────────────────────────────
app.post('/api/dungeon', async (req, res) => {
  try {
    const { id, name, type, questionCount, setId, pipeKey, worldX, creator_account, village_id } = req.body;
    if (!id) return res.status(400).json({ success: false, message: '資料不完整' });

    await db.query(
      `INSERT INTO public.dungeon (id, name, type, question_count, set_id, pipe_key, world_x, creator_account, village_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
      [id, name, type, questionCount, setId, pipeKey, worldX, creator_account || null, village_id || null]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.get('/api/dungeons', async (req, res) => {
  try {
    const { creator_account, village_id } = req.query;
    let result;
    if (creator_account) {
      // HomeVillageScene：學生自建的地下城
      result = await db.query(
        'SELECT * FROM public.dungeon WHERE creator_account = $1 ORDER BY world_x ASC',
        [creator_account]
      );
    } else if (village_id !== undefined) {
      // InfiniteVillageScene：有帶 village_id 參數
      if (!village_id) {
        // village_id 為空 → 無對應村莊，回傳空陣列
        return res.json({ success: true, dungeons: [] });
      }
      result = await db.query(
        'SELECT * FROM public.dungeon WHERE village_id = $1 AND creator_account IS NULL ORDER BY world_x ASC',
        [village_id]
      );
    } else {
      result = await db.query('SELECT * FROM public.dungeon ORDER BY world_x ASC');
    }
    const dungeons = result.rows.map(r => ({
      id:              Number(r.id),
      name:            r.name,
      type:            r.type,
      questionCount:   r.question_count,
      setId:           r.set_id,
      pipeKey:         r.pipe_key,
      worldX:          r.world_x,
      creator_account: r.creator_account,
    }));
    res.json({ success: true, dungeons });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.post('/api/dungeon-progress', async (req, res) => {
  try {
    const { studentAccount, dungeonId, questionIdx } = req.body;
    await db.query(
      `INSERT INTO public.dungeon_progress (student_account, dungeon_id, question_idx, answered_correctly)
       VALUES ($1,$2,$3,TRUE)
       ON CONFLICT (student_account, dungeon_id, question_idx)
       DO UPDATE SET answered_correctly = TRUE`,
      [studentAccount, dungeonId, questionIdx]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.get('/api/dungeon-progress/:account/:dungeonId', async (req, res) => {
  try {
    const { account, dungeonId } = req.params;
    const result = await db.query(
      `SELECT question_idx FROM public.dungeon_progress
       WHERE student_account=$1 AND dungeon_id=$2 AND answered_correctly=TRUE`,
      [account, dungeonId]
    );
    res.json({ success: true, completed: result.rows.map(r => r.question_idx) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 村莊成員管理 ──────────────────────────────────────────────
app.get('/api/village/:villageId/members', async (req, res) => {
  try {
    const { villageId } = req.params;
    const result = await db.query(
      `SELECT u.user_name AS account
       FROM public.village_member vm
       JOIN public.users u ON u.user_id = vm.student_id
       WHERE vm.village_id = $1
       ORDER BY u.user_name ASC`,
      [villageId]
    );
    res.json({ success: true, members: result.rows.map(r => r.account) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.delete('/api/village/member', async (req, res) => {
  try {
    const { villageId, studentAccount } = req.body;

    const userResult = await db.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [studentAccount]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '學生不存在' });
    }
    const studentId = userResult.rows[0].user_id;

    await db.query(
      'DELETE FROM public.village_member WHERE village_id = $1 AND student_id = $2',
      [villageId, studentId]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 公告系統 ────────────────────────────────────────────────
app.post('/api/notice', async (req, res) => {
  try {
    const { villageId, account, content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ success: false, message: '公告內容不可為空' });
    }
    const result = await db.query(
      `INSERT INTO public.notice (village_id, sender_account, content)
       VALUES ($1, $2, $3)
       RETURNING notice_id, created_at`,
      [villageId, account, content.trim()]
    );
    res.json({ success: true, notice: result.rows[0] });
  } catch (err) {
    console.error('[notice POST]', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 教師查看自己發過的所有公告
app.get('/api/notices/teacher/:account', async (req, res) => {
  try {
    const { account } = req.params;
    const result = await db.query(
      `SELECT n.notice_id, n.content, n.sender_account, n.created_at, v.village_name
       FROM public.notice n
       JOIN public.village v ON v.village_id = n.village_id
       WHERE n.sender_account = $1
       ORDER BY n.created_at DESC
       LIMIT 50`,
      [account]
    );
    res.json({ success: true, notices: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// 注意：/student/:account 必須在 /:villageId 之前宣告，避免路由衝突
app.get('/api/notices/student/:account', async (req, res) => {
  try {
    const { account } = req.params;
    const userResult = await db.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) return res.json({ success: true, notices: [] });
    const userId = userResult.rows[0].user_id;

    const result = await db.query(
      `SELECT n.notice_id, n.content, n.sender_account, n.created_at, v.village_name
       FROM public.notice n
       JOIN public.village v ON v.village_id = n.village_id
       JOIN public.village_member vm ON vm.village_id = n.village_id
       WHERE vm.student_id = $1
       ORDER BY n.created_at DESC
       LIMIT 30`,
      [userId]
    );
    res.json({ success: true, notices: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.get('/api/notices/:villageId', async (req, res) => {
  try {
    const { villageId } = req.params;
    const result = await db.query(
      `SELECT notice_id, content, sender_account, created_at
       FROM public.notice
       WHERE village_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [villageId]
    );
    res.json({ success: true, notices: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 刪除公告（教師）────────────────────────────────────────────
app.delete('/api/notice/:noticeId', async (req, res) => {
  try {
    const { noticeId } = req.params;
    const { account } = req.body;
    await db.query(
      'DELETE FROM public.notice WHERE notice_id=$1 AND sender_account=$2',
      [noticeId, account]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 錯題記錄 ─────────────────────────────────────────────────
app.post('/api/wrong-answer', async (req, res) => {
  try {
    const { studentAccount, setId, questionIdx, questionText, options, correctIdx, studentIdx, explanation } = req.body;
    await db.query(
      `INSERT INTO public.wrong_answer
         (student_account, set_id, question_idx, question_text, options, correct_idx, student_idx, explanation)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (student_account, set_id, question_idx) DO NOTHING`,
      [studentAccount, setId, questionIdx, questionText, JSON.stringify(options), correctIdx, studentIdx, explanation ?? '']
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.get('/api/wrong-answers/:account', async (req, res) => {
  try {
    const { account } = req.params;
    const result = await db.query(
      `SELECT id, set_id, question_idx, question_text, options, correct_idx, student_idx, explanation, is_starred, created_at
       FROM public.wrong_answer
       WHERE student_account=$1
       ORDER BY created_at DESC`,
      [account]
    );
    res.json({ success: true, records: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.patch('/api/wrong-answer/:id/star', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `UPDATE public.wrong_answer SET is_starred = NOT is_starred WHERE id=$1 RETURNING is_starred`,
      [id]
    );
    res.json({ success: true, is_starred: result.rows[0]?.is_starred });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.delete('/api/wrong-answer/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM public.wrong_answer WHERE id=$1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 成績分析 ─────────────────────────────────────────────────
app.get('/api/analysis/sets', async (req, res) => {
  try {
    const { villageId } = req.query;
    if (!villageId) return res.status(400).json({ success: false, message: '缺少 villageId' });

    // 只回傳「此村莊」的 MONSTER 地下城（排除 Kahoot/BOSS、排除其他村莊/舊資料），以 dungeon.id（timestamp）當日期
    const { rows } = await db.query(`
      SELECT DISTINCT ON (qs.set_id)
             qs.set_id,
             d.name       AS dungeon_name,
             d.id         AS dungeon_ts
      FROM question_set qs
      JOIN dungeon d ON d.set_id = qs.set_id
      WHERE d.type = 'MONSTER' AND d.village_id = $1
      ORDER BY qs.set_id DESC, d.id ASC
    `, [villageId]);
    res.json({ success: true, sets: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/analysis/village/:villageId/set/:setId', async (req, res) => {
  try {
    const { villageId, setId } = req.params;

    const qRes = await db.query('SELECT detail FROM question WHERE set_id = $1', [setId]);
    if (!qRes.rows.length) return res.status(404).json({ success: false, message: '題組不存在' });
    const raw = qRes.rows[0].detail;
    const detail = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const { questions } = detail;

    const membersRes = await db.query(`
      SELECT u.user_name AS account
      FROM village_member vm
      JOIN users u ON u.user_id = vm.student_id
      WHERE vm.village_id = $1
    `, [villageId]);
    const members = membersRes.rows.map(r => r.account);
    const totalMembers = members.length;

    if (totalMembers === 0) {
      return res.json({
        success: true,
        questions: questions.map((q, i) => ({ idx: i, text: q.question, firstCorrectCount: 0, attempted: 0, correctRate: 0 })),
        students: [],
        totalMembers: 0,
        totalQuestions: questions.length,
      });
    }

    // 第一次答錯的紀錄（DO NOTHING 保證只存第一次）
    const wrongRes = await db.query(`
      SELECT question_idx, student_account
      FROM wrong_answer
      WHERE set_id = $1 AND student_account = ANY($2)
    `, [setId, members]);

    // 最終答對的紀錄（重複答直到對）
    const dpRes = await db.query(`
      SELECT DISTINCT dp.question_idx, dp.student_account
      FROM dungeon_progress dp
      WHERE dp.dungeon_id IN (SELECT id FROM dungeon WHERE set_id = $1)
        AND dp.answered_correctly = TRUE
        AND dp.student_account = ANY($2)
    `, [setId, members]);

    // 每題：建立「答錯學生」和「最終答對學生」的 Set
    const wrongByQ = {};
    wrongRes.rows.forEach(({ question_idx, student_account }) => {
      if (!wrongByQ[question_idx]) wrongByQ[question_idx] = new Set();
      wrongByQ[question_idx].add(student_account);
    });
    const dpByQ = {};
    dpRes.rows.forEach(({ question_idx, student_account }) => {
      if (!dpByQ[question_idx]) dpByQ[question_idx] = new Set();
      dpByQ[question_idx].add(student_account);
    });

    const questionStats = questions.map((q, i) => {
      const wrongSet = wrongByQ[i] ?? new Set();
      const dpSet   = dpByQ[i]   ?? new Set();
      // 第一次就答對 = 最終答對 但 不在答錯名單
      const firstCorrect = [...dpSet].filter(a => !wrongSet.has(a)).length;
      // 有答過 = 答錯 UNION 最終答對
      const attempted = new Set([...wrongSet, ...dpSet]).size;
      return {
        idx: i,
        text: q.question,
        firstCorrectCount: firstCorrect,
        attempted,
        correctRate: attempted > 0 ? firstCorrect / attempted : 0,
      };
    });

    // 每位學生：第一次答對題數
    const studentStats = members.map(account => {
      let firstCorrectCount = 0;
      questions.forEach((_, i) => {
        const inDp    = dpByQ[i]?.has(account);
        const inWrong = wrongByQ[i]?.has(account);
        if (inDp && !inWrong) firstCorrectCount++;
      });
      return { account, firstCorrectCount };
    }).sort((a, b) => b.firstCorrectCount - a.firstCorrectCount);

    res.json({
      success: true,
      questions: questionStats,
      students: studentStats.map(s => ({ account: s.account, firstCorrectCount: s.firstCorrectCount })),
      totalMembers,
      totalQuestions: questions.length,
    });
  } catch (err) {
    console.error('[analysis]', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/analysis/village/:villageId/set/:setId/question/:questionIdx', async (req, res) => {
  try {
    const { villageId, setId, questionIdx } = req.params;
    const qIdx = parseInt(questionIdx);

    const qRes = await db.query('SELECT detail FROM question WHERE set_id = $1', [setId]);
    if (!qRes.rows.length) return res.status(404).json({ success: false, message: '題組不存在' });
    const raw = qRes.rows[0].detail;
    const detail = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const q = detail.questions[qIdx];
    if (!q) return res.status(404).json({ success: false, message: '題目不存在' });

    const membersRes = await db.query(`
      SELECT u.user_name AS account
      FROM village_member vm
      JOIN users u ON u.user_id = vm.student_id
      WHERE vm.village_id = $1
    `, [villageId]);
    const members = membersRes.rows.map(r => r.account);

    if (!members.length) {
      return res.json({
        success: true,
        question: q.question,
        options: q.options,
        correct_idx: q.answer_index,
        option_counts: [0, 0, 0, 0],
        attempted: 0,
        first_correct_count: 0,
      });
    }

    // 每個選項被選幾次（答錯學生，只記第一次）
    const wrongRes = await db.query(`
      SELECT student_idx, COUNT(*)::int AS cnt
      FROM wrong_answer
      WHERE set_id = $1 AND question_idx = $2 AND student_account = ANY($3)
      GROUP BY student_idx
    `, [setId, qIdx, members]);

    const option_counts = [0, 0, 0, 0];
    let totalWrong = 0;
    wrongRes.rows.forEach(r => {
      if (r.student_idx >= 0 && r.student_idx <= 3) {
        option_counts[r.student_idx] = r.cnt;
        totalWrong += r.cnt;
      }
    });

    // 第一次就答對的人數 = 最終答對 且 不在 wrong_answer
    const correctRes = await db.query(`
      SELECT COUNT(DISTINCT dp.student_account)::int AS cnt
      FROM dungeon_progress dp
      WHERE dp.dungeon_id IN (SELECT id FROM dungeon WHERE set_id = $1)
        AND dp.question_idx = $2
        AND dp.answered_correctly = TRUE
        AND dp.student_account = ANY($3)
        AND dp.student_account NOT IN (
          SELECT student_account FROM wrong_answer
          WHERE set_id = $1 AND question_idx = $2 AND student_account = ANY($3)
        )
    `, [setId, qIdx, members]);

    const firstCorrect = correctRes.rows[0]?.cnt ?? 0;
    // 第一次就答對的人選了正確選項
    option_counts[q.answer_index] += firstCorrect;

    res.json({
      success: true,
      question: q.question,
      options: q.options,
      correct_idx: q.answer_index,
      option_counts,
      attempted: totalWrong + firstCorrect,
      first_correct_count: firstCorrect,
    });
  } catch (err) {
    console.error('[analysis question]', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── 金幣系統 ─────────────────────────────────────────────────

// 查詢餘額 + 已擁有物品
app.get('/api/coins', async (req, res) => {
  try {
    const { account } = req.query;
    if (!account) return res.status(400).json({ success: false, message: '缺少 account' });

    const [userRes, itemsRes] = await Promise.all([
      db.query('SELECT coins FROM public.users WHERE user_name = $1', [account]),
      db.query('SELECT item_id, item_type FROM public.user_items WHERE user_account = $1', [account]),
    ]);

    const coins = userRes.rows[0]?.coins ?? 0;
    // 前端以 "type:id" 格式識別物品，避免 hub/village 名稱衝突
    const ownedItems = itemsRes.rows.map(r => `${r.item_type}:${r.item_id}`);
    res.json({ success: true, coins, ownedItems });
  } catch (err) {
    console.error('[GET /api/coins]', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 發放金幣（答對、通關、Kahoot 結算）
app.post('/api/coins/earn', async (req, res) => {
  try {
    const { account, amount } = req.body;
    if (!account || !amount || amount <= 0) {
      return res.status(400).json({ success: false, message: '參數錯誤' });
    }
    await db.query(
      'UPDATE public.users SET coins = coins + $1 WHERE user_name = $2',
      [Math.round(amount), account]
    );
    const { rows } = await db.query('SELECT coins FROM public.users WHERE user_name = $1', [account]);
    res.json({ success: true, coins: rows[0]?.coins ?? 0 });
  } catch (err) {
    console.error('[POST /api/coins/earn]', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 購買商城物品（扣幣 + 記錄擁有）
app.post('/api/shop/buy', async (req, res) => {
  try {
    const { account, itemId, itemType, cost } = req.body;
    if (!account || !itemId || !itemType || cost == null) {
      return res.status(400).json({ success: false, message: '參數不完整' });
    }

    const userRes = await db.query('SELECT coins FROM public.users WHERE user_name = $1', [account]);
    if (!userRes.rows.length) return res.status(404).json({ success: false, message: '帳號不存在' });

    const coins = userRes.rows[0].coins;
    if (coins < cost) return res.status(400).json({ success: false, message: '金幣不足' });

    await db.query('BEGIN');
    try {
      await db.query(
        'UPDATE public.users SET coins = coins - $1 WHERE user_name = $2',
        [cost, account]
      );
      await db.query(
        `INSERT INTO public.user_items (user_account, item_id, item_type)
         VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [account, itemId, itemType]
      );
      await db.query('COMMIT');
    } catch (innerErr) {
      await db.query('ROLLBACK');
      throw innerErr;
    }

    const newRes = await db.query('SELECT coins FROM public.users WHERE user_name = $1', [account]);
    res.json({ success: true, coins: newRes.rows[0].coins });
  } catch (err) {
    console.error('[POST /api/shop/buy]', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── 新手教學：是否已看過（綁帳號，不受瀏覽器/裝置影響）───────────
app.get('/api/tutorial-status', async (req, res) => {
  try {
    const { account, key } = req.query;
    if (!account || !key) return res.status(400).json({ success: false, message: '參數不完整' });

    const { rows } = await db.query(
      'SELECT 1 FROM public.user_tutorial_seen WHERE user_account = $1 AND tutorial_key = $2',
      [account, key]
    );
    res.json({ success: true, seen: rows.length > 0 });
  } catch (err) {
    console.error('[GET /api/tutorial-status]', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/tutorial-seen', async (req, res) => {
  try {
    const { account, key } = req.body;
    if (!account || !key) return res.status(400).json({ success: false, message: '參數不完整' });

    await db.query(
      `INSERT INTO public.user_tutorial_seen (user_account, tutorial_key)
       VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [account, key]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('[POST /api/tutorial-seen]', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Socket.io 遊戲邏輯 ───────────────────────────────────────
require('./socket/gameSocket')(io);

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`🚀 後端伺服器運行在 http://localhost:${PORT}`);
});
