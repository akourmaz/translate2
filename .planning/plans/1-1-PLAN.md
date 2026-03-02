# Phase 1, Plan 1: Next.js Project Setup + Audio Capture

**Phase:** 1 — Audio Capture + Speech-to-Text
**Requirements:** R1, R2
**Dependencies:** None
**Wave:** 1

## Tasks

```xml
<plan>
  <task type="setup">
    <name>Initialize Next.js project</name>
    <files>
      package.json
      tsconfig.json
      next.config.ts
      tailwind.config.ts
      src/app/layout.tsx
      src/app/page.tsx
      src/app/globals.css
      .env.local.example
      .gitignore
    </files>
    <action>
      Create Next.js 14+ project with TypeScript, Tailwind CSS, App Router.
      Configure for Vercel deployment.
      Add dependencies: @deepgram/sdk, groq-sdk.
      Create .env.local.example with DEEPGRAM_API_KEY and GROQ_API_KEY placeholders.
      Set up dark theme as default in globals.css.
    </action>
    <verify>npm run build succeeds without errors</verify>
    <done>Next.js project builds and runs locally on localhost:3000</done>
  </task>

  <task type="feature">
    <name>Deepgram token API route</name>
    <files>
      src/app/api/deepgram-token/route.ts
    </files>
    <action>
      Create API route that generates a temporary Deepgram API key.
      Uses DEEPGRAM_API_KEY from env to create a short-lived token.
      Returns JSON with token, expires_in.
      If Deepgram doesn't support temp keys easily, return the key
      with a proxy approach or use project key scoping.
    </action>
    <verify>curl localhost:3000/api/deepgram-token returns valid JSON with key</verify>
    <done>Client can obtain Deepgram credentials without exposing main API key</done>
  </task>

  <task type="feature">
    <name>Audio capture hook</name>
    <files>
      src/hooks/useAudioCapture.ts
    </files>
    <action>
      Create React hook useAudioCapture that:
      1. Requests microphone permission (getUserMedia)
      2. Creates MediaRecorder with audio/webm;codecs=opus
      3. Exposes start(), stop(), isRecording state
      4. On data available, calls onAudioChunk callback with Blob
      5. Handles errors (no mic, permission denied)
      Uses timeslice of 250ms for frequent chunks.
    </action>
    <verify>Hook captures audio, onAudioChunk fires every 250ms with Blob data</verify>
    <done>Microphone audio captured as stream of blobs in the browser</done>
  </task>

  <task type="feature">
    <name>Deepgram streaming connection</name>
    <files>
      src/hooks/useDeepgramSTT.ts
      src/types/index.ts
    </files>
    <action>
      Create hook useDeepgramSTT that:
      1. Fetches temp token from /api/deepgram-token
      2. Opens WebSocket to wss://api.deepgram.com/v1/listen
         with params: model=nova-2, language (configurable), 
         smart_format=true, interim_results=true, endpointing=300,
         encoding=opus (for webm audio)
      3. Accepts audio Blob chunks and sends to WebSocket
      4. Parses Deepgram responses: interim vs final transcripts
      5. Exposes: interimText, finalText, isConnected, error
      Define TypeScript types for Deepgram responses in types/index.ts.
    </action>
    <verify>Speaking into mic produces text output in console from Deepgram</verify>
    <done>Real-time speech-to-text working through Deepgram WebSocket</done>
  </task>

  <task type="integration">
    <name>Wire up audio → STT on page</name>
    <files>
      src/app/page.tsx
      src/components/TranscriptionView.tsx
    </files>
    <action>
      Connect useAudioCapture + useDeepgramSTT on the main page.
      Create TranscriptionView component showing:
      - Current interim text (gray, updating)
      - Final transcribed text (white, committed)
      Add a simple Start/Stop button.
      Basic dark background, large white text.
      This is a TEMPORARY UI — Phase 3 will redesign it.
    </action>
    <verify>
      1. Click Start → mic permission requested
      2. Speak → text appears on screen in real-time
      3. Click Stop → recording stops
    </verify>
    <done>End-to-end: mic → Deepgram → text on screen working</done>
  </task>
</plan>
```

## Verification Criteria

- [ ] `npm run dev` starts without errors
- [ ] Microphone permission prompt appears on Start
- [ ] Spoken Russian text appears on screen in ~1 second
- [ ] Spoken English text appears on screen in ~1 second
- [ ] Interim (partial) results show while speaking
- [ ] Final results commit when sentence ends
- [ ] Stop button cleanly disconnects
