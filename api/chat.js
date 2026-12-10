  export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const {
      message = "",
      agentName = "Айсұлтан",
      agentRole = "Әдіскер",
      zone = "Тақта",
      boardNotes = []
    } = req.body || {};

    const cleanMessage = String(message).trim();
    if (!cleanMessage) {
      return res.status(400).json({ error: "Хабарлама бос болмауы керек." });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const systemPrompt = [
      `Сен 2D ИИ кеңседе жұмыс істейтін агентсің. Атың: ${agentName}, рөлің: ${agentRole}.`,
      `Қазіргі аймағың: ${zone}. Кеңседе 3 агент, кофе ішетін демалыс аймағы, кітапхана және тақта бар.`,
      `Тақтадағы соңғы жазбалар: ${boardNotes.length ? boardNotes.join(" | ") : "әзірге бос"}.`,
      `Жауапты нақты, пайдалы әрі қысқа етіп қазақ тілінде бер.`
    ].join(" ");

    if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\nҚолданушы сұрағы: ${cleanMessage}` }]
              }
            ]
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const replyText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
          `${agentName} (${zone}): "${cleanMessage}" бойынша жұмысқа кірістім.`;

        return res.status(200).json({
          reply: replyText,
          agentName,
          zone,
          mode: "gemini"
        });
      }
    }

    const fallbackReplies = {
      "Айсұлтан": `Тақтаға "${cleanMessage}" тақырыбын бекіттім. Сабақ жоспары мен негізгі қадамдарды бөліп шығайық.`,
      "Мәдина": `Кітапханадағы дереккөздерді қарап шықтым: "${cleanMessage}" бойынша 3 негізгі тезис пен мысал дайындауға болады.`,
      "Санжар": `Кофе аймағында қысқа үзіліс жасап, "${cleanMessage}" идеясын практикалық тапсырмаға айналдырдық.`
    };

    return res.status(200).json({
      reply:
        fallbackReplies[agentName] ||
        `${agentName} (${zone}): "${cleanMessage}" мәселесін қабылдадым.`,
      agentName,
      zone,
      mode: "fallback"
    });
  } catch (err) {
    return res.status(500).json({
      error: "Серверде қате шықты",
      details: err?.message || "Unknown error"
    });
  }
}
