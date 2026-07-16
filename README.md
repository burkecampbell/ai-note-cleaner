# AI Note Cleaner

A lightweight web app that transforms messy transcripts, voice-to-text dumps, and rough notes into clean, professional text using AI.

Built for anyone who deals with raw call transcripts, meeting notes, or multilingual voice recordings and needs them turned into something readable in seconds.

## What It Does

- Paste messy text, get a clean paragraph back
- Translates Spanish (and other languages) to English automatically
- Strips timestamps, speaker labels, and transcript formatting junk
- Preserves important details: callback numbers, third-party names, follow-up instructions
- Copy-to-clipboard for instant paste into any CRM, email, or doc

## How It Works

The app sends your text to the Gemini 2.0 Flash API with a carefully tuned system prompt that handles the formatting rules. No server needed - runs entirely in the browser.

You provide your own Gemini API key (free tier available at [Google AI Studio](https://aistudio.google.com/apikey)). The key is stored in your browser's localStorage and never transmitted anywhere except directly to Google's API.

## Tech Stack

- **React 18** with Vite for fast dev/build
- **Tailwind CSS** for styling
- **Gemini 2.0 Flash API** for text processing
- No backend, no database, no auth - just a single-page app

## Run Locally

```bash
git clone https://github.com/burkecampbell/ai-note-cleaner.git
cd ai-note-cleaner
npm install
npm run dev
```

Open `http://localhost:5173`, enter your Gemini API key in settings, and start cleaning.

## Deploy

```bash
npm run build
```

The `dist/` folder is a static site - deploy to Vercel, Netlify, or any static host.

## License

MIT
