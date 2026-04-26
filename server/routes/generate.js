const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../config/db');
const { runAutoPipeline } = require('../quiz-module');

// 暫存上傳的 PDF
const upload = multer({
  dest: path.join(__dirname, '../uploads/'),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('只接受 PDF 檔案'));
  },
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

// POST /api/generate
// Body: multipart/form-data, field: pdf (file), materialId (number)
router.post('/', upload.single('pdf'), async (req, res) => {
  const pdfPath = req.file?.path;

  try {
    if (!req.file) return res.status(400).json({ error: '請上傳 PDF 檔案' });

    const materialId = parseInt(req.body.materialId);
    if (!materialId) return res.status(400).json({ error: '請提供 materialId' });

    // 執行 AI 出題流水線
    const result = await runAutoPipeline(pdfPath);

    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }

    // 寫入 question_set + question 資料表
    const setRes = await db.query(
      'INSERT INTO question_set (material_id, version) VALUES ($1, 1) RETURNING set_id',
      [materialId]
    );
    const setId = setRes.rows[0].set_id;

    await db.query(
      'INSERT INTO question (set_id, detail) VALUES ($1, $2)',
      [setId, JSON.stringify(result.quizData)]
    );

    res.json({ ok: true, setId, dungeonName: result.quizData.dungeon_name, questionCount: result.quizData.questions.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    // 清除暫存 PDF
    if (pdfPath && fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
  }
});

module.exports = router;
