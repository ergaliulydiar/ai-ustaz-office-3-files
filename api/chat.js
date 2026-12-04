export default async function handler(req, res) {
  const q = req.query.q || 'Сәлем';
  try {
    const r = await fetch('https://pollinations.ai' + encodeURIComponent(q));
    const text = await r.text();
    res.status(200).json({ reply: text });
  } catch (e) {
    res.status(200).json({ reply: 'Сервер қатесі: ' + e.message });
  }
}
