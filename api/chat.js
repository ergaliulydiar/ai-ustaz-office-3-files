 export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const {
      message = "",
      agentName = "Диар",
      agentRole = "Презентация және ҚМЖ маманы",
      zone = "Жұмыс үстелі",
      boardNotes = []
    } = req.body || {};

    const cleanMessage = String(message).trim();
    if (!cleanMessage) {
      return res.status(400).json({ error: "Хабарлама бос болмауы керек." });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const isPresOrKmj =
      /презентация|слайд|кмж|қмж|сабақ жоспар|жоспар/i.test(cleanMessage);

    const systemPrompt = [
      `Сен 2D ИИ кеңседегі агентсің. Атың: ${agentName}, рөлің: ${agentRole}.`,
      `Қазіргі аймағың: ${zone}. Тақтадағы жазбалар: ${boardNotes.length ? boardNotes.join(" | ") : "бос"}.`,
      agentName === "Диар" || isPresOrKmj
        ? "Сұралған тақырыпқа сай ҚМЖ (мақсаты, сабақ кезеңдері, тапсырмалар, бағалау) немесе Презентация (слайдтар тізімі мен қысқа мәтіні) құрылымын нақты әрі жүйелі жаз."
        : "Жауапты нақты және пайдалы етіп қазақ тілінде бер."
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
                parts: [{ text: `${systemPrompt}\n\nТапсырма: ${cleanMessage}` }]
              }
            ]
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const replyText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
          `${agentName}: "${cleanMessage}" бойынша материал дайындалды.`;

        return res.status(200).json({
          reply: replyText,
          agentName,
          zone,
          mode: "gemini"
        });
      }
    }

    const kmjTemplate = [
      `📋 ҚМЖ (Сабақ жоспары): "${cleanMessage}"`,
      `1. Сабақ мақсаты: Тақырыптың негізгі ұғымдарын меңгеру және тәжірибеде қолдану.`,
      `2. Сабақтың басы (5 мин): Ұйымдастыру, ой қозғау, тақтадағы тірек сөздер.`,
      `3. Сабақтың ортасы (25 мин): Жаңа материалды түсіндіру, жұптық/топтық тапсырма.`,
      `4. Сабақтың соңы (10 мин): Қорытынды, кері байланыс, бағалау.`,
      ``,
      `📊 Презентация құрылымы (5 слайд):`,
      `• 1-слайд: Тақырып және оқу мақсаты`,
      `• 2-слайд: Негізгі теория / анықтама`,
      `• 3-слайд: Тәжірибелік мысал`,
      `• 4-слайд: Тапсырма және талқылау`,
      `• 5-слайд: Қорытынды және үй тапсырмасы`
    ].join("\n");

    const fallbackReplies = {
      "Диар": kmjTemplate,
      "Элизар": `Кітапхана деректері бойынша "${cleanMessage}" тақырыбына 3 негізгі дереккөз бен мысал жинақтадым.`,
      "Виктор": `Кофе аймағында қысқа үзілістен кейін "${cleanMessage}" бойынша белсенді оқыту әдісін ұсынамын.`
    };

    return res.status(200).json({
      reply:
        fallbackReplies[agentName] ||
        `${agentName} (${zone}): "${cleanMessage}" бойынша жауап дайын.`,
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
