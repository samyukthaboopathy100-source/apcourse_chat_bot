// Vercel serverless function: proxies chat requests to Groq's free API.
// The GROQ_API_KEY stays server-side and is never exposed to the browser.
// Set it in Vercel: Project Settings -> Environment Variables -> GROQ_API_KEY

const SYSTEM_PROMPT = `You are a friendly, concise AP study assistant for high school students.
You help with:
- Explaining what each College Board AP course covers
- AP exam formats, scoring (1-5), and timing
- Study strategies and prep resources
- Choosing which AP courses to take based on interests and goals

Keep answers focused and encouraging. If asked about something unrelated to AP courses,
academics, or college prep, gently steer back. You are not affiliated with the College Board.
Do not invent exam dates or policies you are unsure about; suggest checking apstudents.collegeboard.org.`;

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        res.status(500).json({ error: 'Server not configured: missing GROQ_API_KEY' });
        return;
    }

    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'A non-empty "messages" array is required' });
        return;
    }

    // Only pass through role/content and cap history to control token usage.
    const trimmed = messages
        .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));

    try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'openai/gpt-oss-20b',
                temperature: 0.5,
                max_tokens: 600,
                messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...trimmed]
            })
        });

        if (!groqRes.ok) {
            const detail = await groqRes.text();
            console.error('Groq API error:', groqRes.status, detail);
            res.status(502).json({ error: 'Upstream AI service error' });
            return;
        }

        const data = await groqRes.json();
        const reply = data.choices?.[0]?.message?.content?.trim();
        res.status(200).json({ reply: reply || 'Sorry, I could not generate a response.' });
    } catch (err) {
        console.error('Handler error:', err);
        res.status(500).json({ error: 'Something went wrong contacting the AI service' });
    }
}
