// Vercel Serverless Function — Gemini REST, no third-party packages.
module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Only POST requests are supported." });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "Серверде GEMINI_API_KEY орнатылмаған. Vercel Settings → Environment Variables қосып, Redeploy жасаңыз." });

  try {
    const { message, agent = "diar", history = [] } = req.body || {};
    if (typeof message !== "string" || !message.trim()) return res.status(400).json({ error: "Сұрау мәтіні бос." });
    const agents = {
      diar: "Сен Диар атты оқу ассистентісің. Оқу тақырыптарын түсіндіруге, сұрақтарға жауап беруге, тапсырмалар мен мысалдар жасауға көмектес. Қазақша, түсінікті, нақты жауап бер.",
      akylbek: "Сен Ақылбек атты әдіскер AI көмекшісісің. Сабақ жоспарларын, оқу мақсаттарын, бағалау критерийлерін және педагогикалық материалдарды құрастырасың. Құрылымды, сауатты қазақша жаз.",
      elizar: "Сен Элизар атты құжат және презентация көмекшісісің. Word мәтіндерін, презентацияға слайд-слайд мәтінін, HTML және оқу жобаларын дайындайсың. Көшіріп пайдалануға ыңғайлы форматта жаз."
    };
    const selectedAgent = agents[agent] || agents.diar;
    const contents = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-12)) {
        if (!item || typeof item.text !== "string") continue;
        contents.push({ role: item.role === "assistant" ? "model" : "user", parts: [{ text: item.text.slice(0, 12000) }] });
      }
    }
    contents.push({ role: "user", parts: [{ text: message.slice(0, 20000) }] });
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: selectedAgent }] }, contents, generationConfig: { temperature: 0.65, maxOutputTokens: 8192 } })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Gemini API сұранысы орындалмады." });
    const reply = (data.candidates || []).flatMap(c => c.content?.parts || []).map(p => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "Gemini бос жауап қайтарды. Қайта сұрап көріңіз." });
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: "Сервер қатесі: " + (error?.message || "Unknown error") });
  }
};