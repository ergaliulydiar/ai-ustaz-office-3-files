export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Тек POST сұранысы' });

  const { agent, message } = req.body || {};

  const roles = {
    diar: "Сен Диарсың — AI офистің ең бастығы және бас үйлестірушісі. Жауаптарың нақты, басшылық деңгейде, қазақ тілінде болсын.",
    viktor: "Сен Викторсың — КМЖ (конструкторлық-жобалау құжаттамасы), жоспарлау және дизайн маманы. Жауаптарың техникалық әрі жүйелі, қазақ тілінде болсын.",
    igor: "Сен Игорьсың — зертханалық жұмыстар мен жаңа жобаларды шығару және ұйымдастыру маманы. Жауаптарың тәжірибелік әрі нақты, қазақ тілінде болсын."
  };

  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(200).json({
        reply: `Тапсырма қабылданды: "${message}". Қазір өз бағытым бойынша жұмысты бастаймын!`
      });
    }

    const r = await fetch('https://openai.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: roles[agent] || roles.diar },
          { role: 'user', content: message }
        ]
      })
    });

    const data = await r.json();
    return res.status(200).json({ reply: data.choices?.[0]?.message?.content || "Орындалуда." });
  } catch (e) {
    return res.status(500).json({ reply: "Байланыс қатесі, қайта көріңіз." });
  }
}
