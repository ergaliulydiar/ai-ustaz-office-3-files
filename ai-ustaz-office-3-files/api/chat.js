 export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Тек POST' });

  const { agent, message } = req.body || {};
  const apiKey = (process.env.GROQ_API_KEY || '').replace(/[^a-zA-Z0-9_-]/g, '');

  if (!apiKey) {
    return res.status(200).json({ reply: "GROQ_API_KEY табылмады." });
  }

  const systemPrompts = {
    diar: "Сен Диарсың — AI офистің бастығы. Нақты басшылық кеңес беріп, Виктор мен Игорьға тапсырма бөліп, қазақ тілінде жауап бер.",
    viktor: "Сен Викторсың — КМЖ, жоспарлау және дизайн маманы. Сұралған тақырып бойынша нақты жоспар, құрылым мен дизайн шешімін қазақ тілінде жасап бер.",
    igor: "Сен Игорьсың — зертхана және жоба шығару маманы. Жобаны іс жүзінде қалай жасау керектігін қадамдап қазақ тілінде жазып бер."
  };

  try {
    const response = await fetch('https://groq.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: systemPrompts[agent] || systemPrompts.diar },
          { role: 'user', content: message }
        ]
      })
    });

    const rawText = await response.text();
    if (!rawText) {
      return res.status(200).json({ reply: `Groq бос жауап қайтарды (Статус: ${response.status}).` });
    }

    const data = JSON.parse(rawText);
    if (!response.ok) {
      return res.status(200).json({ reply: "Groq қатесі: " + (data.error?.message || response.status) });
    }

    const reply = data.choices?.[0]?.message?.content || "Жауап алынбады.";
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(200).json({ reply: "Қате: " + error.message });
  }
}
