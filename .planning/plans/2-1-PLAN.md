# Phase 2, Plan 1: Translation Pipeline

**Phase:** 2 — Translation Pipeline
**Requirements:** R3, R8
**Dependencies:** Phase 1 (STT working)
**Wave:** 2

## Tasks

```xml
<plan>
  <task type="data">
    <name>Sanskrit terms dictionary</name>
    <files>
      src/data/sanskrit-terms.ts
    </files>
    <action>
      Create a comprehensive list of Sanskrit/Vedic terms that should NOT be translated.
      Include: common terms (karma, dharma, atma, bhakti, guru, mantra, Krishna, Vishnu, etc.)
      Include: specific to ISKCON/Gaudiya Vaishnavism (Prabhupada, Chaitanya, japa, kirtan, etc.)
      Include: scripture names (Bhagavad-gita, Srimad-Bhagavatam, Upanishads, etc.)
      Export as Set for O(1) lookup and as formatted string for LLM prompt.
    </action>
    <verify>Import works, contains 50+ terms, exported in both formats</verify>
    <done>Sanskrit dictionary ready for use in translation prompt</done>
  </task>

  <task type="feature">
    <name>Groq translation API route</name>
    <files>
      src/app/api/translate/route.ts
      src/lib/groq.ts
    </files>
    <action>
      Create Edge Runtime API route for translation:
      1. POST /api/translate with { text, sourceLang, targetLang }
      2. Uses Groq SDK with streaming enabled
      3. System prompt includes Sanskrit terms preservation instruction
      4. Returns streaming response (SSE or ReadableStream)
      5. Model: llama-3.3-70b-versatile (with fallback)
      
      Create lib/groq.ts with Groq client initialization.
      
      Runtime must be 'edge' for Vercel streaming support.
    </action>
    <verify>
      POST with Russian text → returns English translation (streaming)
      POST with English text → returns Russian translation
      Sanskrit terms preserved in both directions
    </verify>
    <done>Translation API working with streaming and Sanskrit preservation</done>
  </task>

  <task type="feature">
    <name>Translation hook with buffering</name>
    <files>
      src/hooks/useTranslation.ts
    </files>
    <action>
      Create hook useTranslation that:
      1. Accepts final transcript segments from Deepgram
      2. Buffers segments (waits for sentence completion or 3-second timeout)
      3. Sends buffered text to /api/translate
      4. Reads streaming response, exposes translated text word by word
      5. Manages queue: if new text arrives while translating, queues it
      6. Exposes: translatedText, isTranslating, currentTranslation
      
      Buffering strategy:
      - Collect final results until we have 1-3 sentences or 3 sec passes
      - Send batch for translation
      - Stream response back to UI
    </action>
    <verify>Speaking continuously → translated text appears with ~2-3 second delay</verify>
    <done>Real-time translation pipeline working end-to-end</done>
  </task>

  <task type="integration">
    <name>Connect STT → Translation on page</name>
    <files>
      src/app/page.tsx
      src/components/TranslationView.tsx
    </files>
    <action>
      Wire useDeepgramSTT → useTranslation on main page.
      Create TranslationView component showing translated text.
      Replace/update TranscriptionView to show both original and translated.
      Flow: mic → Deepgram → buffer → Groq → display.
      Still using temporary UI — Phase 3 will finalize design.
    </action>
    <verify>
      Full pipeline: speak Russian → see English translation on screen
      Sanskrit terms (karma, Krishna) stay untranslated
    </verify>
    <done>Complete STT → Translation → Display pipeline working</done>
  </task>
</plan>
```

## Verification Criteria

- [ ] Speaking Russian → English translation appears within 3 seconds
- [ ] Speaking English → Russian translation appears within 3 seconds
- [ ] "Кришна" stays as "Krishna" in English output
- [ ] "karma", "dharma", "bhakti" preserved as-is in both directions
- [ ] Translation streams word by word (not all at once)
- [ ] Multiple sentences translate sequentially without loss
