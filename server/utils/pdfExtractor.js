const fs = require('fs');
const pdf = require('pdf-parse-fork'); // 保持使用 fork 版本

async function cleanPDF(filePath) {
    console.log("📄 [模組 1] 正在提取並清洗 PDF 文字...");
    if (!fs.existsSync(filePath)) {
        console.error("❌ 找不到檔案:", filePath);
        return;
    }
    const dataBuffer = fs.readFileSync(filePath);

    try {
        const data = await pdf(dataBuffer);
        
        // --- 數據清洗邏輯--
        let rawText = data.text;

        let cleanedText = rawText
            .replace(/\n+/g, ' ')           // 1. 合併斷行：讓 AI 讀到完整句子
            .replace(//g, '• ')            // 將特殊符號轉為標準項目符號 
            .replace(/([a-z])([A-Z])/g, '$1 $2') // 修正粘在一起的英文單字 (如 Zi-YuanLiu -> Zi- Yuan Liu)
            .replace(/\s+/g, ' ')           // 2. 移除多餘空白
            .replace(/第 \d+ 頁/g, '')       // 3. 移除頁碼
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '') // 4. 過濾不可見亂碼
            .trim();

        console.log("✅ 解析成功！");
        console.log("--- 清洗後的文字前 300 字 ---");
        console.log(cleanedText.substring(0, 300) + "...\n");
        
        // 產生輸出檔名 (已移置main.js)
        //const outputName = filePath.replace('.pdf', '_cleaned.txt');
        //fs.writeFileSync(outputName, cleanedText, 'utf8');

        return cleanedText;
    } catch (error) {
        console.error("❌ PDF 解析失敗:", error.message);
    }
}

module.exports = { cleanPDF };