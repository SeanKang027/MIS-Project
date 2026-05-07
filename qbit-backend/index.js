require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     Number(process.env.DB_PORT),
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const JWT_SECRET = process.env.JWT_SECRET;

// 啟動時建立/更新所需資料表
pool.query(`
  ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

  CREATE TABLE IF NOT EXISTS public.dungeon (
    id             BIGINT PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    type           VARCHAR(20)  NOT NULL,
    question_count INT,
    set_id         INT,
    pipe_key       VARCHAR(30),
    world_x        INT,
    creator_account VARCHAR(50)
  );

  CREATE TABLE IF NOT EXISTS public.dungeon_progress (
    student_account VARCHAR(50)  NOT NULL,
    dungeon_id      BIGINT       NOT NULL,
    question_idx    INT          NOT NULL,
    answered_correctly BOOLEAN   DEFAULT FALSE,
    PRIMARY KEY (student_account, dungeon_id, question_idx)
  );
`)
  .then(() => console.log('✅ DB 連線成功，資料表已就緒'))
  .catch(err => console.error('❌ DB 初始化失敗:', err.message));

// ── 註冊 API ────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
  try {
    const { account, password, role } = req.body;
    const roleInt = role === 'teacher' ? 2 : 1;
    console.log(`收到註冊請求: ${account} [${role}]`);

    const existing = await pool.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: '帳號已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO public.users (user_name, role, password_hash) VALUES ($1, $2, $3)',
      [account, roleInt, hashedPassword]
    );

    res.json({ success: true, message: '註冊成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 登入 API ────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  try {
    const { account, password } = req.body;
    console.log(`收到登入請求: ${account}`);

    const result = await pool.query(
      'SELECT * FROM public.users WHERE user_name = $1', [account]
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

// ── 修改帳號 ID API ─────────────────────────────────────
app.post('/api/rename', async (req, res) => {
  try {
    const { account, newAccount } = req.body;
    if (!newAccount || !newAccount.trim()) {
      return res.status(400).json({ success: false, message: '新 ID 不可為空' });
    }

    const existing = await pool.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [newAccount]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: '此 ID 已被使用' });
    }

    const result = await pool.query(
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

// ── 修改密碼 API ────────────────────────────────────────
app.post('/api/change-password', async (req, res) => {
  try {
    const { account, currentPassword, newPassword } = req.body;

    const result = await pool.query(
      'SELECT * FROM public.users WHERE user_name = $1', [account]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '帳號不存在' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: '目前密碼錯誤' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE public.users SET password_hash = $1 WHERE user_name = $2',
      [newHash, account]
    );

    res.json({ success: true, message: '密碼修改成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 建立村莊 API ─────────────────────────────────────────
app.post('/api/village', async (req, res) => {
  try {
    const { account, villageName } = req.body;
    if (!villageName?.trim()) {
      return res.status(400).json({ success: false, message: '村莊名稱不可為空' });
    }

    const userResult = await pool.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '帳號不存在' });
    }
    const creatorId = userResult.rows[0].user_id;

    // 產生唯一六碼邀請碼
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let inviteCode;
    for (let i = 0; i < 10; i++) {
      inviteCode = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const dup = await pool.query(
        'SELECT village_id FROM public.village WHERE invite_code = $1', [inviteCode]
      );
      if (dup.rows.length === 0) break;
    }

    const result = await pool.query(
      'INSERT INTO public.village (creator_id, village_name, invite_code) VALUES ($1, $2, $3) RETURNING village_id, village_name, invite_code',
      [creatorId, villageName.trim(), inviteCode]
    );
    console.log(`村莊建立: ${villageName} [${inviteCode}]`);
    res.json({ success: true, village: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 取得教師的村莊列表 API ───────────────────────────────
app.get('/api/villages', async (req, res) => {
  try {
    const { account } = req.query;
    const userResult = await pool.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.json({ success: true, villages: [] });
    }
    const userId = userResult.rows[0].user_id;
    const result = await pool.query(
      'SELECT village_id, village_name, invite_code FROM public.village WHERE creator_id = $1 ORDER BY village_id ASC',
      [userId]
    );
    res.json({ success: true, villages: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 用邀請碼加入村莊 API ────────────────────────────────
app.post('/api/village/join', async (req, res) => {
  try {
    const { account, inviteCode } = req.body;

    const villageResult = await pool.query(
      'SELECT village_id, village_name, invite_code FROM public.village WHERE invite_code = $1',
      [inviteCode.toUpperCase()]
    );
    if (villageResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '找不到此邀請碼的村莊' });
    }
    const village = villageResult.rows[0];

    const userResult = await pool.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '帳號不存在' });
    }
    const studentId = userResult.rows[0].user_id;

    // 已加入就直接回傳，不重複新增
    await pool.query(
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

// ── 取得學生已加入的村莊列表 API ──────────────────────
app.get('/api/student-villages', async (req, res) => {
  try {
    const { account } = req.query;
    const userResult = await pool.query(
      'SELECT user_id FROM public.users WHERE user_name = $1', [account]
    );
    if (userResult.rows.length === 0) {
      return res.json({ success: true, villages: [] });
    }
    const userId = userResult.rows[0].user_id;
    const result = await pool.query(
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

// ── 地下城 API ────────────────────────────────────────────
app.post('/api/dungeon', async (req, res) => {
  try {
    const { id, name, type, questionCount, setId, pipeKey, worldX } = req.body;
    if (!id) return res.status(400).json({ success: false, message: '資料不完整' });
    await pool.query(
      `INSERT INTO public.dungeon (id, name, type, question_count, set_id, pipe_key, world_x)
       VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
      [id, name, type, questionCount, setId, pipeKey, worldX]
    );
    console.log(`地下城新增: ${name} [${type}]`);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

app.get('/api/dungeons', async (_, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM public.dungeon ORDER BY world_x ASC'
    );
    const dungeons = result.rows.map(r => ({
      id:            Number(r.id),
      name:          r.name,
      type:          r.type,
      questionCount: r.question_count,
      setId:         r.set_id,
      pipeKey:       r.pipe_key,
      worldX:        r.world_x,
    }));
    res.json({ success: true, dungeons });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: '後端邏輯出錯' });
  }
});

// ── 地下城答題進度 API ──────────────────────────────────
app.post('/api/dungeon-progress', async (req, res) => {
  try {
    const { studentAccount, dungeonId, questionIdx } = req.body;
    await pool.query(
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
    const result = await pool.query(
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

app.listen(3001, () => {
  console.log('🚀 伺服器運行在 http://localhost:3001');
});
