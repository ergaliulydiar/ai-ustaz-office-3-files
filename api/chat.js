 export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      reply: "Қате: GEMINI_API_KEY табылмады. Vercel -> Settings -> Environment Variables бөліміне GEMINI_API_KEY қосып, Redeploy жасаңыз."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const userPrompt = body.prompt || body.message || "";

    if (!userPrompt.trim()) {
      return res.status(200).json({ reply: "Сұраныс мәтіні бос болды." });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const errMsg = data?.error?.message || `HTTP ${response.status}`;
      return res.status(200).json({
        reply: `Gemini API қатесі: ${errMsg}`
      });
    }

    const replyText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Gemini бос жауап қайтарды. Қайта жіберіп көріңіз.";

    return res.status(200).json({ reply: replyText });
  } catch (error) {
    return res.status(200).json({
      reply: `Сервер қатесі: ${error.message}`
    });
  }
}
