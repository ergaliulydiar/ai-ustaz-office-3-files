  module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Only POST" });

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY орнатылмаған!" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const { message, agent = "diar", history = [] } = body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Сұрау мәтіні бос." });
    }

    const agents = {
      diar: "Сен Диар атты оқу ассистентісің. Қазақша, түсінікті, нақты жауап бер.",
      akylbek: "Сен Ақылбек атты әдіскер AI көмекшісісің. Сауатты қазақша жаз.",
      elizar: "Сен Элизар атты құжат және презентация көмекшісісің. Көшіріп пайдалануға ыңғайлы форматта жаз."
    };

    const contents = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-10)) {
        if (item && typeof item.text === "string") {
          contents.push({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.text.slice(0, 10000) }]
          });
        }
      }
    }
    contents.push({ role: "user", parts: [{ text: message.slice(0, 15000) }] });

    const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
    const a = "https://generativelanguage.";
const b = "googleapis";
const c = ".com/v1beta/models/";
const url = a + b + c + model + ":generateContent?key=" + encodeURIComponent(apiKey);


    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: agents[agent] || agents.diar }] },
        contents
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "API қатесі" });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Қате: " + err.message });
  }
};
