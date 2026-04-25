const { GoogleGenerativeAI } = require("@google/generative-ai");

async function buildKnowledgeJSON(cleanedText) {
    console.log("🧠 [模組 3] 正在分析教材結構並轉化為 JSON...");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
        你是一位資管系助教，負責將教材轉化為遊戲關卡數據。
        請直接輸出 JSON 格式內容，不要有任何開場白或結尾解釋。
        內容針對初學者，所有專有名詞和知識都要整理進去。

        JSON 結構：
        {
          "course_title": "課程標題",
          "dungeon_theme": "RPG場景描述",
          "knowledge_points": [{"concept": "名詞", "definition": "定義"}]
        }

        教材內容：
        ${cleanedText}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const rawText = response.text();
        
        // --- 強大的 JSON 提取器 ---
        // 尋找第一個 '{' 到最後一個 '}' 之間的內容
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        
        if (!jsonMatch) {
            throw new Error("AI 回傳內容不包含有效的 JSON 格式");
        }

        const cleanJsonString = jsonMatch[0];
        return JSON.parse(cleanJsonString);

    } catch (error) {
        console.error("❌ 整合失敗:", error.message);
        // 印出原始內容以便偵錯
        if (error.message.includes("Unexpected token")) {
            console.log("⚠️ AI 原始回傳內容可能夾雜廢話，請檢查 Prompt。");
        }
    }
}

// 導出模組給 main.js 使用
module.exports = { buildKnowledgeJSON };