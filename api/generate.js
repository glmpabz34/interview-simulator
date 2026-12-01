export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { role, level, details } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'API key is not configured on the server.' });
  }

  const prompt = `You are an expert hiring manager and career coach. 
Generate the top 5 toughest, most realistic interview questions for a ${level} "${role}" position.
${details ? `Context from the job description: ${details}` : ''}

For each of the 5 questions, provide:
1. The Question
2. Why interviewers ask it (1 short sentence)
3. A clear, natural-sounding Answer Framework + short example response.

Keep formatting clean, practical, and easy to read without robotic buzzwords.`;

  try {
    const response = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({ error: data.error?.message || 'Gemini API error' });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
    return res.status(200).json({ result: text });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to connect to AI service.' });
  }
}
