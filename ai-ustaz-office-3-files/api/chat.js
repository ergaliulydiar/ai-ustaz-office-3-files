 export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Тек POST' });

  const { agent, message } = req.body || {};
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return res.status(200).json({ reply: "Vercel-де GROQ_API_KEY қосылмаған." });
  }

  const systemPrompts = {
    diar: "Сен Диарсың — AI офистің ең бастығы және бас үйлестірушісі. Пайдаланушының сұрағына басшы ретінде нақты стратегия құрып, Викторға (дизайн/КМЖ) және Игорьға (зертхана/прототип) нақты тапсырмалар бөліп, қазақ тілінде жауап бер.",
    viktor: "Сен Викторсың — КМЖ (конструкторлық-жобалау құжаттамасы), жоба жоспары және дизайн маманы. Сұралған жоба бойынша нақты техникалық жоспар, құрылым, дизайн шешімдері мен сызба сипаттамасын қазақ тілінде жасап бер.",
    igor: "Сен Игорьсың — зертханалық жұмыстар мен жаңа жобаларды шығару және ұйымдастыру маманы. Жобаны іс жүзінде қалай жинауға, қандай құрал-жабдықтар мен тәжірибелер керек екенін нақты қадамдармен қазақ тілінде жазып бер."
  };

  try {
    const response = await fetch('https://groq.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompts[agent] || systemPrompts.diar },
          { role: 'user', content: message }
        ]
      })
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "Жауап алу мүмкін болмады.";
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ reply: "AI серверімен байланыс үзілді." });
  }
}
