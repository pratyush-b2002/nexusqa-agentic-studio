export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.'
    });
  }

  const {
    prompt = '',
    framework = 'playwright',
    targetUrl = 'https://www.saucedemo.com',
    caseType = 'positive'
  } = req.body || {};

  if (!prompt.trim()) {
    return res.status(400).json({ error: 'Missing required "prompt" field.' });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const systemInstruction = [
    'You are the NexusQA Planner & Generator Agents.',
    'Convert the user requirement into a structured QA test plan and production-ready Page Object Model test code.',
    'Use resilient locators (ARIA roles, data-testid, ShadowRoot traversal) and avoid hardcoded sleeps.',
    'Return valid JSON matching this exact schema:',
    '{',
    '  "steps": [{ "step": "string", "locator": "string", "type": "string" }],',
    '  "explainer": "plain-English summary for beginners",',
    '  "code": "complete runnable test script"',
    '}'
  ].join('\n');

  const userPrompt = `Target URL: ${targetUrl}
Target Framework: ${framework}
Scenario Type: ${caseType} (positive / negative / boundary / validation)
Requirement: ${prompt}`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gemini API request failed',
        details: data?.error?.status || response.statusText
      });
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return res.status(200).json({
      status: 'generated',
      model,
      framework,
      caseType,
      targetUrl,
      ...parsed
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to synthesize test via Gemini API.',
      message: err?.message || 'Unknown error'
    });
  }
}
