# Phase 4, Plan 1: Controls + Polish

**Phase:** 4 — Controls + Polish
**Requirements:** R6, R7, R11, R12, R14
**Dependencies:** Phase 3 (Display UI working)
**Wave:** 4

## Tasks

```xml
<plan>
  <task type="feature">
    <name>Control panel</name>
    <files>
      src/components/ControlPanel.tsx
      src/hooks/useSessionState.ts
    </files>
    <action>
      Create floating control panel (bottom of screen):
      1. Start / Stop button (large, clear)
      2. Language direction toggle: RU→EN / EN→RU
      3. Font size selector: S / M / L (maps to 36px / 48px / 64px)
      4. Panel auto-hides after 5 seconds, reappears on mouse move / tap
      5. Semi-transparent background, minimal design
      
      useSessionState hook manages:
      - isRecording, sourceLanguage, targetLanguage, fontSize
      - Persists settings in localStorage
    </action>
    <verify>Controls work, settings persist across page reload</verify>
    <done>Full control panel with auto-hide behavior</done>
  </task>

  <task type="feature">
    <name>Responsive design</name>
    <files>
      src/app/globals.css
      src/components/LiveDisplay.tsx (update)
      src/components/ControlPanel.tsx (update)
    </files>
    <action>
      Ensure the app works well on:
      1. Desktop browser (1920x1080) — projector output
      2. Laptop (1366x768) — control station
      3. Tablet (768px width) — portable display
      4. Mobile (375px width) — personal viewing
      
      Adjust font sizes, padding, control panel layout per breakpoint.
      Use Tailwind responsive prefixes (sm:, md:, lg:, xl:).
    </action>
    <verify>App looks good on all screen sizes, text readable</verify>
    <done>Responsive design working across all target devices</done>
  </task>

  <task type="feature">
    <name>Original text display (optional toggle)</name>
    <files>
      src/components/OriginalText.tsx
      src/components/ControlPanel.tsx (update)
    </files>
    <action>
      Optional feature: show original text below translation.
      1. Toggle in control panel: "Show original"
      2. Original text in smaller font (20px), lower opacity (0.4)
      3. Positioned below the translated text block
      4. Off by default
    </action>
    <verify>Toggle shows/hides original text, does not interfere with main display</verify>
    <done>Original text display as optional overlay</done>
  </task>
</plan>
```

## Verification Criteria

- [ ] Start/Stop button starts and stops recording
- [ ] Language direction switch changes STT and translation languages
- [ ] Font size changes apply immediately
- [ ] Control panel auto-hides and reappears
- [ ] App works on desktop, tablet, mobile
- [ ] Original text toggle works correctly
