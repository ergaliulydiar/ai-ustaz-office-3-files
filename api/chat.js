 export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Тек POST сұранысы қабылданады' });
  }

  const { prompt, role } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Сұрау мәтіні (prompt) бос болмауы керек' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercel-де GEMINI_API_KEY орнатылмаған' });
  }

  const systemRole = role || 'AI көмекші';
  const fullText = `Сен "${systemRole}" рөліндегі AI көмекшісің. Қазақ тілінде жауап бер. Пайдаланушының тапсырмасын қысқаша жоспармен шектемей, нақты әрі толық орындап бер.\n\nТапсырма: ${prompt}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: fullText }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok || data.error) {
      return res.status(response.status || 500).json({
        error: data.error?.message || 'Gemini API қатесі'
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Жауап алу мүмкін болмады.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({
      error: 'Серверлік қате: ' + (err.message || 'белгісіз қате')
    });
  }
}
