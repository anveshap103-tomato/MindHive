# MindHive

A real-time dashboard with ISS tracking, news, analytics, and an AI chatbot.

## Features

- **ISS Tracker** — live position, speed, astronaut count, reverse geocoding
- **News Dashboard** — articles with search, category filter, sort (uses Spaceflight News API by default; NewsAPI for general categories)
- **Analytics** — ISS speed history chart + news category breakdown
- **AI Chatbot** — context-aware assistant powered by Llama 3.3 via Hugging Face

## Setup

1. Clone the repo
2. Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

| Variable | Required | Where to get it |
|---|---|---|
| `VITE_HF_API_KEY` | Yes (chatbot) | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) |
| `VITE_NEWS_API_KEY` | No (falls back to space news) | [newsapi.org/register](https://newsapi.org/register) |

3. Install and run:

```bash
npm install
npm run dev
```

## Notes

- NewsAPI free tier only works on `localhost`. For deployment, a backend proxy is needed.
- The ISS tracker and spaceflight news work without any API keys.
