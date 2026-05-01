const fs = require('fs');
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function analyzePDFImages(pdfPath) {
    console.log("👁️ [模組 2] 啟動 Gemini 視覺引擎，正在掃描 PDF 內嵌圖表...");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 將整份 PDF 轉為 Base64 格式，讓 Gemini 直接看
    const pdfPart = {
        inlineData: {
            data: Buffer.from(fs.readFileSync(pdfPath)).toString("base64"),
            mimeType: "application/pdf"
        }
    };

    // 精準的 Prompt 讓它專注於圖表
    const prompt = `
    你是一位資管系的視覺分析專家。
    這是一份 PDF 教材。請你「只針對」裡面的圖片、圖表、架構圖或流程圖進行分析。
    請將這些圖表所傳達的核心知識點，用條列式的文字提取出來。
    如果這份 PDF 裡面完全沒有任何圖表，請直接回覆：「無圖表內容」。
    `;

    try {
        const result = await model.generateContent([prompt, pdfPart]);
        return result.response.text() ?? '(無圖表分析結果)';
    } catch (error) {
        console.error("❌ 視覺分析失敗:", error.message);
        return "視覺分析發生錯誤，無法提取圖表資訊。";
    }
}

module.exports = { analyzePDFImages };