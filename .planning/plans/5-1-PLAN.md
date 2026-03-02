# Phase 5, Plan 1: Deploy + Integration Test

**Phase:** 5 — Deploy + Integration Test
**Requirements:** R10, R15, R16
**Dependencies:** Phase 4 (all features working)
**Wave:** 5

## Tasks

```xml
<plan>
  <task type="config">
    <name>Vercel deployment configuration</name>
    <files>
      vercel.json
      .env.local.example (update)
      next.config.ts (update)
    </files>
    <action>
      Configure for Vercel:
      1. vercel.json with region settings (closest to lecture location)
      2. Document required env vars: DEEPGRAM_API_KEY, GROQ_API_KEY
      3. Ensure Edge Runtime for streaming endpoints
      4. Set up proper headers (CORS, security)
      5. Configure function timeout if needed
    </action>
    <verify>vercel build succeeds locally</verify>
    <done>Vercel deployment config ready</done>
  </task>

  <task type="feature">
    <name>Session history log</name>
    <files>
      src/components/SessionHistory.tsx
      src/hooks/useSessionHistory.ts
    </files>
    <action>
      Create in-memory session history:
      1. Store all translated segments with timestamps
      2. Accessible via control panel button "History"
      3. Scrollable overlay with all translated text
      4. Optional: copy to clipboard button
      5. Clears on new session start
      
      No persistent storage needed — just in-memory for current session.
    </action>
    <verify>History shows all translated text, scrollable and copyable</verify>
    <done>Session history accessible during lecture</done>
  </task>

  <task type="docs">
    <name>README and documentation</name>
    <files>
      README.md
    </files>
    <action>
      Create comprehensive README:
      1. What is transkrib2 (one paragraph)
      2. Quick start: clone, npm install, add API keys, npm run dev
      3. Deployment to Vercel (step by step)
      4. Required API keys: where to get Deepgram + Groq keys
      5. Configuration options
      6. Tech stack overview
      7. Adding new Sanskrit terms to dictionary
    </action>
    <verify>README covers all essential information for setup and deploy</verify>
    <done>Documentation complete</done>
  </task>

  <task type="test">
    <name>End-to-end integration test</name>
    <files>
      TESTING.md
    </files>
    <action>
      Create manual test checklist:
      1. Open app in Chrome
      2. Click Start → mic permission → speaking Russian
      3. Verify English translation appears within 3 seconds
      4. Verify Sanskrit terms preserved
      5. Switch to EN→RU, speak English
      6. Verify Russian translation
      7. Test font size changes
      8. Test auto-hide of controls
      9. Test fullscreen mode (F11)
      10. Test on mobile browser
      11. Test session history
      12. Test 30-minute continuous session (stability)
    </action>
    <verify>Test checklist covers all requirements</verify>
    <done>Test plan ready for manual verification</done>
  </task>
</plan>
```

## Verification Criteria

- [ ] App deploys to Vercel successfully
- [ ] Vercel URL works in browser
- [ ] Full pipeline works on deployed version
- [ ] Session history captures all translations
- [ ] README is clear and complete
- [ ] 30-minute continuous test passes without issues
