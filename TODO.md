# TODO

## 待人工測試（2026-07-05 重整後）

以下項目已通過 `npm run build` 確認無 import 錯誤，但需在瀏覽器中人工驗證畫面與互動是否正常。

### 資產重命名驗證（高優先）
- [ ] **學生端 GameHub**：登入學生帳號，確認 Hub 中央塔（`hub_tower.png`）、公告欄（`notify.png`）、商店（`shop.png`）、登出（`logout.png`）建築圖片正常顯示
- [ ] **教師端 TeacherGameHub**：登入教師帳號，確認同上四個建築圖片正常顯示
- [ ] **VillageScene（學生村莊）**：進入村莊，確認 `village_door`、`village_exit`、`village_memory`、`village_notice`、`village_student` 五個建築圖片正常顯示
- [ ] **TeacherVillageScene（教師村莊）**：進入教師村莊，確認 `village_door`、`teacher_analysis`、`teacher_generate`、`teacher_publish`、`teacher_students` 五個建築圖片正常顯示
- [ ] **HomeVillage**：確認 `village_door`、`village_exit`、`village_memory`、`teacher_generate` 建築正常顯示
- [ ] **DungeonScene（地下城/Kahoot 答題）**：進入地下城，確認黃色選項圖片（`YellowOption.png`）正常顯示
- [ ] **Kahoot JoinPage**：學生加入房間頁面，確認灰色按鈕（`GrayButton.png`）正常顯示
- [ ] **背景夜晚模式**：在商店切換村莊背景為「夜晚」，確認 `backgroundVillage1_night.png` 正常載入（舊檔名含單引號已修正）

### CSS Token / z-index 驗證（中優先）
- [ ] **設定彈窗**：開啟設定（⚙️），確認彈窗正常顯示，沒有被其他元素蓋住（舊版 z-index: 9999 已改為 2000）
- [ ] **QuestionDetailModal**：在教師分析頁點開題目詳情，確認覆蓋在 AnalysisModal 之上（z-index: 2100）
- [ ] **教學 spotlight**：觸發新手教學，確認 spotlight 環形高亮與 tooltip 位置正確，教學層在所有 modal 之上
- [ ] **字型一致性**：瀏覽 Hub 狀態列、建築 tooltip、modal 標題，確認都使用像素字型（無 serif 字體混入）

### 組件重命名驗證（中優先）
- [ ] **教師登入流程**：登入教師帳號 → 進入 TeacherGameHub → 開啟村莊 modal → 進入 TeacherVillageScene，確認整個流程不中斷

### 新手教學系統驗證（中優先）
- [ ] **首次觸發**：清除 localStorage 後以教師帳號登入，確認 GameHub 教學自動出現
- [ ] **跳過後不再出現**：點「跳過」後重新整理，確認教學不再自動開啟
- [ ] **HelpButton 重播**：點擊「?」按鈕，確認教學從第一步重新開始
- [ ] **多帳號隔離**：用不同帳號登入，確認教學各自獨立觸發

---

## 待處理（未來工作）

### 整合清理
- [ ] **刪除 `Qbit-react/` 資料夾**：確認為 `qbit-frontend-tsaichi/` 的舊版備份副本，功能已完全被取代，可刪除
- [ ] **刪除 `client/` 資料夾**：舊版獨立 Kahoot 前端（react-router-dom），功能已整合進主前端，可刪除
- [ ] 決定後告知開發者執行刪除，此操作不可逆

### 資產清理（保留觀察中）
- [ ] `hero.png`（44 KB）— 無 import，確認是否有預定用途
- [ ] `blood-Photoroom.png`（115 KB）— 無 import，確認是否有預定用途
- [ ] `dungeon.jpg`（123 KB）— 無 import，確認是否有預定用途
- [ ] `phaser_mockup_map.jpg`（174 KB）— 無 import，確認是否有預定用途
- [ ] `backgrounds/background1.jpg`、`background2.jpg`、`background3.jpg` — PNG 版已取代，確認後可刪除

### CSS 一致性（長期）
- [ ] `StudentListModal.css`、`SendNoticeModal.css`、`AnalysisModal.css` 中大量硬編碼色彩值，考慮納入 CSS Token 系統（風格獨立，非緊急）
- [ ] `LoginModal.css` 中的 `'Courier New'` 字型堆疊 → `var(--pixel-font)`

### 功能（待規劃）
- [ ] 主畫面（StartScreen）背景動態化（暫緩，優先確保靜態版清晰）
- [ ] 整體貼圖品質標準化（新貼圖尺寸規範已制定，待套用至舊有貼圖）
