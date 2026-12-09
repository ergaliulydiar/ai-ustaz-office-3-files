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
  const fullText = `Сен — "${systemRole}" рөліндегі тапсырманы ӨЗІ ТІКЕЛЕЙ ОРЫНДАП БЕРЕТІН нақты ИИ-агентсің.

НЕГІЗГІ ТАЛАПТАР:
1. Ешқашан құр жоспар немесе «1-бөлім, 2-бөлім» деп бөлімдер тізімін ғана жазба. Пайдаланушының тапсырмасын толық орындап, дайын нәтижені (толық дайын ҚМЖ, дайын дизайн/макет сипаттамасы мен түстері, дайын мәтін немесе нақты қадамдар) бірден шығар.
2. Егер сұраныс тым қысқа немесе жалпы болса (мысалы, «жұмыс жаса»), жалпылама жоспар құрмай, бірден толық дайын үлгі-нәтиже беріп, соңында қандай нақты тақырыпқа қайта жасап берейін деп сұра.
3. «ҚМЖ жасау» сұранысына — сабақ мақсаты, уақыт кестесі (кезеңдерімен), мұғалім мен оқушы әрекеті, тапсырмалар мен бағалау дескрипторлары толық жазылған ДАЙЫН ҚМЖ бер.
4. «Дизайн және сызба әзірлеу» сұранысына — нақты түс кодтары (HEX), блоктардың орналасу реті, экрандағы дайын мәтіндер және құрылымдық сызба/макетті толық сипаттап бер.
5. «Техникалық жоспар құру» сұранысына — нақты орындалатын қадамдар, кіріс/шығыс деректері, құралдар және соңғы нәтиже жазылған ДАЙЫН құжат бер.
6. Жауапты әрдайым таза, түсінікті қазақ тілінде жаз.

Пайдаланушы тапсырмасы: ${prompt}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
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

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || 'Gemini API қатесі'
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Жауап алу мүмкін болмады.';

    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({
      error: 'Сервер қатесі: ' + error.message
    });
  }
}
