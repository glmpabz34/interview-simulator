export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { role, level, details } = req.body;
  const apiKey = (process.env.GEMINI_API_KEY || '').replace(/\s+/g, '');

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is missing in Vercel settings.' });
  }

  const prompt = 'You are an expert hiring manager and career coach. ' +
    'Generate the top 5 toughest, most realistic interview questions for a ' + level + ' "' + role + '" position. ' +
    (details ? 'Context from the job description: ' + details + ' ' : '') +
    'For each of the 5 questions, provide: ' +
    '1. The Question ' +
    '2. Why interviewers ask it (1 short sentence) ' +
    '3. A clear, natural-sounding Answer Framework + short example response. ' +
    'Keep formatting clean, practical, and easy to read without robotic buzzwords.';

  const urls = [
    'https://googleapis.com',
    'https://googleapis.com'
  ];

  const logs = [];

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        })
      });

      const rawText = await response.text();
      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        logs.push(url + ' -> HTTP ' + response.status + ' (Non-JSON)');
        continue;
      }

      if (!response.ok) {
        logs.push(url + ' -> HTTP ' + response.status + ': ' + (data.error?.message || 'Error'));
        continue;
      }

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
      return res.status(200).json({ result: text });
    } catch (err) {
      logs.push(url + ' -> ' + err.message);
    }
  }

  return res.status(500).json({ error: 'Debug Log: ' + logs.join(' | ') });
}
