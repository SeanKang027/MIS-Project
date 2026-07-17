const router = require('express').Router();
const db = require('../config/db');

// GET /api/quiz/sets  → 列出所有題組
router.get('/sets', async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT qs.set_id,
             m.material_name,
             q.detail->>'dungeon_name' AS dungeon_name
      FROM question_set qs
      JOIN material m ON m.material_id = qs.material_id
      JOIN question  q ON q.set_id     = qs.set_id
      ORDER BY qs.set_id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/quiz/sets/:setId  → 抓取指定題組的全部題目
router.get('/sets/:setId', async (req, res) => {
  try {
    const { setId } = req.params;
    const { rows } = await db.query(
      'SELECT detail FROM question WHERE set_id = $1',
      [setId]
    );
    if (!rows.length) return res.status(404).json({ error: '題組不存在' });
    res.json(rows[0].detail); // { dungeon_name, questions: [...] }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/quiz/sets/:setId  → 更新題目內容
router.put('/sets/:setId', async (req, res) => {
  try {
    const { setId } = req.params;
    const { questions } = req.body;
    if (!Array.isArray(questions)) {
      return res.status(400).json({ error: 'questions 格式錯誤' });
    }
    const { rows } = await db.query(
      'SELECT detail FROM question WHERE set_id = $1', [setId]
    );
    if (!rows.length) return res.status(404).json({ error: '題組不存在' });
    const detail = { ...rows[0].detail, questions };
    await db.query(
      'UPDATE question SET detail = $1 WHERE set_id = $2',
      [JSON.stringify(detail), setId]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;