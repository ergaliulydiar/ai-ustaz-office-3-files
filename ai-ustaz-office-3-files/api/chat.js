export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      reply: "GEMINI_API_KEY табылмады. Vercel -> Settings -> Environment Variables бөлүмүнө GEMINI_API_KEY кошуп, Redeploy жасаңыз."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const userPrompt = body.prompt || body.message || "";

    if (!userPrompt.trim()) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }]
        })
      }
    );

    const data = await response.json();
    const replyText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Жооп алу мүмкін болмады.";

    return res.status(200).json({ reply: replyText });
  } catch (error) {
    return res.status(500).json({
      reply: `Сервер қатесі: ${error.message}`
    });
  }
} 
