-- 在 psql 或 pgAdmin 中執行這個檔案來建立資料表
-- psql -U postgres -d Qbit_db -f server/db/schema.sql

CREATE TABLE IF NOT EXISTS quiz_chapters (
  id           SERIAL       PRIMARY KEY,
  chapter_id   VARCHAR(50)  UNIQUE NOT NULL,  -- 例如: 'ch3', 'ch4'
  dungeon_name VARCHAR(255) NOT NULL,
  questions    JSONB        NOT NULL,
  created_at   TIMESTAMPTZ  DEFAULT NOW()
);

-- 範例：把 3_quiz.json 的資料插入 (JSON 欄位用 $$ 包住貼入)
-- INSERT INTO quiz_chapters (chapter_id, dungeon_name, questions)
-- VALUES (
--   'ch3',
--   '數位資料傳輸迷宮',
--   '[
--     {
--       "question": "...",
--       "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
--       "answer_index": 2,
--       "explanation": "..."
--     }
--   ]'::jsonb
-- );
