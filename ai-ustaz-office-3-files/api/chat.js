 
   
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Тек POST сұранысына рұқсат.'
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY табылмады.'
      });
    }

    const { prompt, agent } = req.body || {};

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({
        error: 'Сұрақ енгізіңіз.'
      });
    }

    const systemPrompt = `
Сен AI Physics Office жүйесінің көмекшісісің.
Сенің агентің: ${agent || 'Ақбар'}.
Қолданушыға қазақ тілінде жауап бер.
Физика есептерін формуламен, түсіндірумен шығар.
Жауаптарың нақты және түсінікті болсын.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${systemPrompt}\n\nҚолданушы сұрағы: ${prompt}`
                }
              ]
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

    if (!response.ok || data.error) {
      return res.status(500).json({
        error: data.error?.message || 'Gemini API қатесі.'
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || '')
        .join('') || 'Жауап алынбады.';

    return res.status(200).json({
      success: true,
      reply
    });

  } catch (error) {
    return res.status(500).json({
      error: 'Серверде қате орын алды: ' + error.message
    });
  }
}
