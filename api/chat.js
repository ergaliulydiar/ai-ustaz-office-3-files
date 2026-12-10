 export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Тек POST сұрауы қабылданады." });
  }

  try {
    const {
      message = "",
      agentName = "Диар",
      agentRole = "ҚМЖ & Слайд",
      zone = "Жұмыс үстелі",
      boardNotes = []
    } = req.body || {};

    const cleanMessage = String(message).trim();
    if (!cleanMessage) {
      return res.status(400).json({ error: "Хабарлама бос болмауы керек." });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return res.status(500).json({
        reply:
          "⚠️ Vercel баптауларында GEMINI_API_KEY қосылмаған! Нақты ИИ жауап беруі үшін Vercel -> Settings -> Environment Variables бөліміне GEMINI_API_KEY кілтін қосып, Redeploy жасаңыз."
      });
    }

    const roleInstructions = {
      "Диар":
        "Сен Диарсың — кеңсе басшысы әрі әдіскер. Міндетің: сұралған тақырып бойынша ҚР білім стандарттарына сай толық ҚМЖ (оқу мақсаты, сабақ мақсаты, бағалау критерийлері, сабақтың басы/ортасы/соңы, дескрипторлар) және слайд-слайдпен презентация құрылымын нақты мәтіндерімен жасап беру.",
      "Элизар":
        "Сен Элизарсың — терең зерттеуші және аналитик. Міндетің: тақырып бойынша ғылыми фактілер, статистика, тарихи деректер, салыстырмалы кестелер мен нақты мысалдар тауып, жүйелеп беру.",
      "Виктор":
        "Сен Викторсың — білім беру коучы және креативті тренер. Міндетің: сабақты қызықты өткізуге арналған интерактивті ойындар, топтық жұмыс әдістері, мотивациялық тәсілдер мен практикалық кейстер ұсыну."
    };

    const systemPrompt = [
      roleInstructions[agentName] || `Сен ${agentName} (${agentRole}) есімді ИИ агентсің.`,
      `Қазір сен кеңсенің "${zone}" аймағында тұрсың.`,
      `Кеңсе тақтасындағы өзекті жазбалар: ${boardNotes.length ? boardNotes.join(" | ") : "бос"}.`,
      `Ешқашан жалпылама жауап берме. Қолданушы сұраған тақырыпқа тікелей кірісіп, дайын, қолдануға жарамды өнім (ҚМЖ, презентация мәтіні, зерттеу немесе әдістеме) жазып бер. Тілі: таза қазақ тілі.`
    ].join("\n");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: cleanMessage }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const apiErr = data?.error?.message || "Gemini API қатесі";
      return res.status(response.status).json({
        reply: `⚠️ API қатесі: ${apiErr}`
      });
    }

    const replyText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Жауап генерацияланбады, сұрақты нақтылап қайта жазып көріңіз.";

    return res.status(200).json({
      reply: replyText,
      agentName,
      zone
    });
  } catch (err) {
    return res.status(500).json({
      reply: `⚠️ Сервер қатесі: ${err?.message || "Белгісіз қате"}`
    });
  }
}
