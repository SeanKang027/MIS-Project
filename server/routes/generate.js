const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../config/db');
const { runAutoPipeline } = require('../quiz-module');

const upload = multer({
  dest: path.join(__dirname, '../uploads/'),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('只接受 PDF 檔案'));
  },
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

// POST /api/generate
// multipart/form-data: pdf (file), materialName (string), questionCount (10|20|30)
router.post('/', upload.single('pdf'), async (req, res) => {
  const pdfPath = req.file?.path;

  try {
    if (!req.file) return res.status(400).json({ error: '請上傳 PDF 檔案' });

    const materialName = req.body.materialName?.trim() || req.file.originalname;
    const questionCount = parseInt(req.body.questionCount) || 10;

    // 自動建立 material 記錄（uploader_id=1, village_id=1 暫時 hardcode）
    const matRes = await db.query(
      `INSERT INTO material (material_name, uploader_id, village_id, file_url, status)
       VALUES ($1, 1, 1, '', 1) RETURNING material_id`,
      [materialName]
    );
    const materialId = matRes.rows[0].material_id;

    // 執行 AI 出題流水線
    const result = await runAutoPipeline(pdfPath, questionCount);
    if (!result.success) return res.status(500).json({ error: result.error });

    // 存入 question_set + question
    const setRes = await db.query(
      'INSERT INTO question_set (material_id, version) VALUES ($1, 1) RETURNING set_id',
      [materialId]
    );
    const setId = setRes.rows[0].set_id;

    await db.query(
      'INSERT INTO question (set_id, detail) VALUES ($1, $2)',
      [setId, JSON.stringify(result.quizData)]
    );

    res.json({
      ok: true,
      setId,
      materialId,
      dungeonName: result.quizData.dungeon_name,
      questionCount: result.quizData.questions.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (pdfPath && fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
  }
});

module.exports = router;
