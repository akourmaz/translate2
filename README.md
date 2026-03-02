# Transkrib — Live Translation for Vedic Lectures

Real-time speech translation service. Speaker talks in one language, audience sees translation on screen — word by word, with minimal delay.

Built for Vedic/Krishna consciousness lectures where Sanskrit terms must be preserved untranslated.

## How It Works

```
🎤 Microphone → Deepgram (speech-to-text) → Groq LLM (translation) → Screen
```

1. Press **Start** — microphone captures audio
2. Deepgram transcribes speech in real-time via WebSocket
3. Groq translates with Sanskrit term preservation
4. Translation appears on screen word by word

## Quick Start

```bash
# Clone
git clone <your-repo-url>
cd transkrib2

# Install
npm install

# Configure API keys
cp .env.local.example .env.local
# Edit .env.local with your keys

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Keys

### Deepgram (Speech-to-Text)
1. Sign up at [console.deepgram.com](https://console.deepgram.com)
2. Create a new API key
3. Free tier: 45,000 minutes/year

### Groq (Translation)
1. Sign up at [console.groq.com](https://console.groq.com)
2. Create a new API key
3. Free tier: 14,400 requests/day

## Deploy to Vercel

1. Push to GitHub
2. Import project at [vercel.com/new](https://vercel.com/new)
3. Add environment variables:
   - `DEEPGRAM_API_KEY` — your Deepgram key
   - `GROQ_API_KEY` — your Groq key
4. Deploy

Or use Vercel CLI:

```bash
npm i -g vercel
vercel --prod
```

## Controls

| Control | Action |
|---------|--------|
| **▶ Start** | Begin recording + translating |
| **■ Stop** | Stop recording |
| **RU → EN / EN → RU** | Switch translation direction |
| **S / M / L** | Font size (36 / 48 / 64 px) |
| **Original** | Toggle original text display |

Controls auto-hide after 5 seconds during translation. Move mouse to show them.

## Configuration

Settings are saved in browser localStorage:
- Translation direction
- Font size
- Show original text

## Adding Sanskrit Terms

Edit `src/data/sanskrit-terms.ts` to add new terms:

```typescript
export const sanskritTerms = new Set([
  // ... existing terms
  'your-new-term',
]);
```

Terms in both Latin and Cyrillic are supported.

## Tech Stack

- **Next.js 14+** — React framework (App Router, TypeScript)
- **Deepgram** — Speech-to-text (WebSocket streaming, Nova-2 model)
- **Groq** — LLM translation (LLaMA 3.3 70B, streaming)
- **Tailwind CSS** — Styling
- **Vercel** — Hosting (Edge Runtime for streaming)

## Architecture

```
src/
├── app/
│   ├── api/
│   │   ├── deepgram-token/route.ts  # Deepgram key endpoint
│   │   └── translate/route.ts        # Groq translation (Edge, SSE)
│   ├── layout.tsx                     # Root layout (dark theme)
│   ├── page.tsx                       # Main page (orchestrator)
│   └── globals.css                    # Global styles
├── components/
│   ├── LiveDisplay.tsx                # Main text display
│   ├── TextBlock.tsx                  # Single text segment
│   ├── AnimatedText.tsx               # Word-by-word reveal
│   ├── ControlPanel.tsx               # Bottom control bar
│   ├── StatusIndicator.tsx            # Connection status
│   └── OriginalText.tsx               # Original text overlay
├── hooks/
│   ├── useAudioCapture.ts             # Microphone capture
│   ├── useDeepgramSTT.ts              # Deepgram WebSocket
│   ├── useTranslation.ts              # Translation pipeline
│   ├── useWordReveal.ts               # Text animation
│   └── useSessionState.ts             # Settings persistence
├── data/
│   └── sanskrit-terms.ts              # Term dictionary (100+ terms)
├── lib/
│   └── groq.ts                        # Groq client
└── types/
    └── index.ts                       # TypeScript types
```

## License

MIT
