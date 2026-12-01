
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const { role, level, details } = req.body || {};

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is missing in Vercel settings.'
      });
    }

    if (!role || !level) {
      return res.status(400).json({
        error: 'Please provide both role and level.'
      });
    }

    const prompt =
      'You are an expert hiring manager and career coach. ' +
      'Generate the top 5 toughest, most realistic interview questions for a ' +
      level + ' "' + role + '" position. ' +
      (details
        ? 'Context from the job description: ' + details + ' '
        : '') +
      'For each of the 5 questions, provide: ' +
      '1. The Question. ' +
      '2. Why interviewers ask it (1 short sentence). ' +
      '3. A clear, natural-sounding Answer Framework and short example response. ' +
      'Keep formatting clean, practical, and easy to read without robotic buzzwords.';

    const url =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    console.log('GEMINI ENDPOINT CHECK:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 8192
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', data.error);

      return res.status(response.status).json({
        error: data.error?.message || 'Gemini API request failed.'
      });
    }

    const result =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || '')
        .join('') || '';

    if (!result) {
      return res.status(500).json({
        error: 'Gemini returned an empty response.'
      });
    }

    return res.status(200).json({ result });

  } catch (error) {
    console.error('Server error:', error);

    return res.status(500).json({
      error: 'An internal server error occurred.'
    });
  }
}
