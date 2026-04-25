const { GoogleGenerativeAI } = require("@google/generative-ai");

async function generateQuiz(knowledgeJSON, questionCount = 5) {
    console.log(`⚔️ [模組 4] 正在根據知識點生成 ${questionCount} 題單選題...`);
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `請根據以下知識點，生成 ${questionCount} 題單選題。
    直接輸出 JSON 格式。
    題目不用帶入情境，直接出題即可。
    格式要求：{"dungeon_name": "字串", "questions": [ {"question":"題目", "options":["A","B","C","D"], "answer_index":0, "explanation":"解析"} ]}
    知識點：${JSON.stringify(knowledgeJSON)}`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("AI 未回傳有效 JSON");
    
    return JSON.parse(jsonMatch[0]);
}

module.exports = { generateQuiz };