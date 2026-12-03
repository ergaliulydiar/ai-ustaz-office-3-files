export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { agent, prompt } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY табылмады. Vercel жүйесінде API кілтті тексеріңіз.' });
  }

  // Әр агенттің рөлі мен міндеті
  let systemPrompt = "Сен — AI Ұстаздар офисінің жасанды интеллект көмекшісісің. Қазақ тілінде нақты, түсінікті әрі сыпайы жауап бер.";
  if (agent === 'Дияр') {
    systemPrompt = "Сен — Диярсың, Оқу ассистентісің. Оқушыларға сабақ түсіндіріп, тапсырмаларға көмектесесің.";
  } else if (agent === 'Ақылбек') {
    systemPrompt = "Сен — Ақылбексің, Әдіскер-жоспарлаушысың. Мұғалімдерге сабақ жоспарын құруға, әдістемелік кеңес беруге көмектесесің.";
  } else if (agent === 'Элизар') {
    systemPrompt = "Сен — Элизарсың, Құжат және 2D слайд маманысың. Презентация құрылымы мен ресми құжаттарды жасауға көмектесесің.";
  }

  try {
    // Gemini 1.5 Flash моделін қолдану
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: `${systemPrompt}\n\nҚолданушы сұрағы: ${prompt}` }] }
        ]
      })
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Жауап алынбады.';
    return res.status(200).json({ reply });

  } catch (error) {
    return res.status(500).json({ error: 'Серверде қате орын алды: ' + error.message });
  }
}
