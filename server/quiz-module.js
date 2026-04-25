const fs = require('fs');
const path = require('path');

// 導入四大核心模組
const { cleanPDF } = require('./utils/pdfExtractor');
const { analyzePDFImages } = require('./utils/visionAnalyzer');
const { buildKnowledgeJSON } = require('./utils/knowledgeBuilder');
const { generateQuiz } = require('./utils/quizGenerator');

async function runAutoPipeline(pdfPath, imagePath = null) {
    console.log("=========================================");
    console.log("🌟 Qbit AI 題庫生成模組啟動 🌟");
    console.log("=========================================\n");

    try {
        // ---------------------------------------------------------
        // 📂 1. 建立專屬輸出資料夾 (outcome / 檔名_時間戳記)
        // ---------------------------------------------------------
        const baseFileName = path.basename(pdfPath, '.pdf'); // 取得 "Chapter1 (updated)"
        
        // 產生時間戳記，格式：YYYYMMDD_HHMMSS
        const now = new Date();
        const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
        
        // 設定目標路徑
        const outputDir = path.join(__dirname, 'outcome', `${baseFileName}_${timestamp}`);
        
        // 若 outcome 或子資料夾不存在，自動建立 (recursive: true)
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        console.log(`📁 已建立本次任務專屬資料夾：${outputDir}\n`);

        // ---------------------------------------------------------
        // ⚙️ 2. 執行資料處理流程並集中存檔
        // ---------------------------------------------------------
        
        // [模組 1] 提取 PDF 文字
        const pdfText = await cleanPDF(pdfPath);
        if (!pdfText) throw new Error("PDF 文字提取失敗。");
        
        // 💾 存檔 1：純淨文字
        fs.writeFileSync(path.join(outputDir, '1_cleaned_text.txt'), pdfText, 'utf8');
        console.log(`💾 清洗結果已存至: ${outputDir}\n`);

        // [模組 2] 處理圖片 
        const imageInsights = await analyzePDFImages(pdfPath);
        fs.writeFileSync(path.join(outputDir, '1_image_insights.txt'), imageInsights, 'utf8');
        
        // 拼接文字與圖表分析結果
        let combinedContent = `
        --- 以下為 PDF 提取之文字內容 ---
        ${pdfText}
        
        --- 以下為教材圖表之視覺分析內容 ---
        ${imageInsights}
        `;

        // [模組 3] 生成結構化知識點
        const knowledgeJSON = await buildKnowledgeJSON(combinedContent);
        // 💾 存檔 2：知識點 JSON
        fs.writeFileSync(path.join(outputDir, '2_structure.json'), JSON.stringify(knowledgeJSON, null, 2));
        console.log(`💾 知識點已整齊收納至專屬資料夾`);

        // [模組 4] 生成遊戲題庫
        const quizJSON = await generateQuiz(knowledgeJSON, 5); 
        // 💾 存檔 3：題庫 JSON
        fs.writeFileSync(path.join(outputDir, '3_quiz.json'), JSON.stringify(quizJSON, null, 2));
        console.log(`💾 最終題庫已整齊收納至專屬資料夾\n`);

        console.log("=========================================");
        console.log("🎉 流程全部完成！所有檔案已成功歸檔！");
        console.log("=========================================");

        //回傳成功訊息與產出資料
        return {
            success: true,
            folderPath: outputDir,
            quizData: quizJSON
        };

    } catch (error) {
        console.error("\n❌ 流水線中斷，發生錯誤：", error.message);
        //發生錯誤時回傳給後端，網頁才能顯示「生成失敗」
        return {
            success: false,
            error: error.message
        };
    }
}

module.exports = { runAutoPipeline };runAutoPipeline('./pdf/chapter1.pdf');