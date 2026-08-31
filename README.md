# AP Courses Hub

A simple MVP website that lists every College Board AP course and includes an
AI study assistant chatbot (powered by Groq's free API). Built to launch fast
and gauge student interest before adding more features.

## What's here

```
index.html      Static frontend: course catalog + chatbot UI (no build step)
api/chat.js      Vercel serverless function that proxies chat to Groq (hides the API key)
.env.example     Environment variable template
vercel.json      Vercel config
```

## 1. Get a free Groq API key

1. Go to https://console.groq.com/keys and sign in (free).
2. Create an API key and copy it.

## 2. Run locally

```bash
npm i -g vercel          # one-time
cp .env.example .env.local
# edit .env.local and paste your key into GROQ_API_KEY
vercel dev               # serves index.html + /api/chat at http://localhost:3000
```

Open http://localhost:3000, browse courses, and try the chatbot.

## 3. Deploy to Vercel

```bash
vercel                   # first deploy (follow prompts, link/create project)
```

Then add your key so the deployed function can reach Groq:

- Vercel Dashboard -> your project -> **Settings -> Environment Variables**
- Add `GROQ_API_KEY` = your key (Production + Preview)
- Redeploy: `vercel --prod`

That's it — share the URL with students.

## Notes

- The Groq key lives only on the server; the browser never sees it.
- Model used: `llama-3.1-8b-instant` (fast, free tier). Change it in `api/chat.js`.
- Course list mirrors the official College Board AP catalog. Update the
  `AP_COURSES` object in `index.html` if the catalog changes.
- Not affiliated with or endorsed by the College Board.

## Ideas for next iterations

- Per-course detail pages (units, exam weightings, dates)
- Save favorite courses / a "my schedule" builder
- Streaming chatbot responses
- Analytics (Vercel Analytics is one line) to measure usage
