// api/chat.js
export default async function handler(req, res) {
  // 1. CORS erlauben (damit Webnode zugreifen darf)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Wenn der Browser nur "testet" (Preflight), sofort OK senden
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // 2. Deine OpenAI Anfrage
  const { message } = req.body;

  if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: { message: "API Key fehlt auf dem Server" } });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo', // oder 'gpt-4'
        messages: [
            { role: "system", content: "Du bist ein hilfreicher Hunde-Experte. Antworte kurz und freundlich." },
            { role: "user", content: message }
        ],
      }),
    });

    const data = await response.json();
    res.status(200).json(data);

  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
}
