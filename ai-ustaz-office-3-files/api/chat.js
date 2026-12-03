  export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Тек POST сұраныс қабылданады' });
  }

  const { agent, prompt } = req.body;
  const apiKey = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ 
      error: 'Vercel баптауларында (Environment Variables) API кілт орнатылмаған!' 
    });
  }

  // Әр агенттің рөлі
  const roles = {
    'Дияр': 'Сен білім беру саласындағы көмекшісің. Сұрақтарға нақты, қатесіз және түсінікті етіп қазақ тілінде жауап бер.',
    'Ақылбек': 'Сен жоспарлау және әдістеме саласының маманысың. Мұғалімге қажетті сабақ жоспарлары мен ұсыныстарды жүйелі түрде жаз.',
    'Элизар': 'Сен құжаттар мен презентациялар бойынша сарапшысың. Құрылымды және сапалы мәтіндер дайында.'
  };

  const systemPrompt = roles[agent] || roles['Дияр'];

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3
      })
    });

    const data = await response.json();
    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const reply = data.choices[0].message.content;
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: 'Серверде қате орын алды: ' + error.message });
  }
}
   
