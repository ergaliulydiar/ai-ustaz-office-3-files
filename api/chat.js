 export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Тек POST сұранысы қабылданады' });
  }

  const { prompt, role } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'API кілт табылмады!' });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Сен "${role}" рөліндегі AI көмекшісің. Пайдаланушының тапсырмасын толық, нақты әрі сапалы орындап бер (жай ғана жоспар емес, толық дайын нәтиже жаз). Тапсырма: ${prompt}`
            }]
          }]
        })
      }
    );

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Жауап алу мүмкін болмады.';
    res.status(200).json({ reply });
  } catch (error) {
    res.status(500).json({ error: 'Серверлік қате шықты' });
  }
}
