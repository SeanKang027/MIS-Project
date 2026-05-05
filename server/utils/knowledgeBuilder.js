const { GoogleGenerativeAI } = require("@google/generative-ai");

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function withRetry(fn, retries = 5) {
    for (let i = 1; i <= retries; i++) {
        try {
            return await fn();
        } catch (err) {
            const is503 = err.message?.includes('503') || err.status === 503;
            if (is503 && i < retries) {
                const wait = i * 8000;
                console.log(`⏳ Gemini 忙碌，${wait / 1000}s 後重試（${i}/${retries}）...`);
                await sleep(wait);
            } else throw err;
        }
    }
}

async function buildKnowledgeJSON(cleanedText) {
    console.log("🧠 [模組 3] 正在分析教材結構並轉化為 JSON...");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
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

    const rawText = await withRetry(async () => {
        const result = await model.generateContent(prompt);
        return result.response.text();
    });

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("AI 回傳內容不包含有效的 JSON 格式");
    return JSON.parse(jsonMatch[0]);
}

module.exports = { buildKnowledgeJSON };
