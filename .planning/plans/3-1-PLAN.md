# Phase 3, Plan 1: Display UI

**Phase:** 3 — Display UI
**Requirements:** R4, R5, R9, R13
**Dependencies:** Phase 2 (Translation pipeline working)
**Wave:** 3

## Tasks

```xml
<plan>
  <task type="feature">
    <name>Fullscreen translation display</name>
    <files>
      src/components/LiveDisplay.tsx
      src/components/TextBlock.tsx
    </files>
    <action>
      Create LiveDisplay — the main presentation component:
      1. Full viewport height, dark background (#0a0a0a)
      2. Shows translated text in large font (48-64px default)
      3. Current sentence highlighted (white, full opacity)
      4. Previous sentences fade out (opacity transitions: 1.0 → 0.6 → 0.3)
      5. Only last 3-5 text blocks visible, older ones removed from DOM
      6. Smooth scroll behavior — new text pushes old text up
      
      TextBlock component:
      - Renders one translated segment
      - CSS transition for opacity fade
      - Word-by-word reveal animation using CSS or JS timing
      
      Use Tailwind for layout, custom CSS for text animations.
      Font: system sans-serif, high contrast (white on near-black).
    </action>
    <verify>Text appears with word-by-word animation, old text fades smoothly</verify>
    <done>Beautiful, readable live translation display</done>
  </task>

  <task type="feature">
    <name>Word-by-word reveal animation</name>
    <files>
      src/components/AnimatedText.tsx
      src/hooks/useWordReveal.ts
    </files>
    <action>
      Create AnimatedText component that reveals words one at a time:
      1. Accepts text string + animation speed
      2. Splits into words, reveals each with slight delay (50-100ms)
      3. Each word fades in (opacity 0→1) and slightly slides up
      4. Smooth, not jarring — feels like real-time typing
      5. When streaming, new words append smoothly
      
      Hook useWordReveal manages the animation state:
      - Queue of words to reveal
      - Timer-based reveal
      - Supports appending new words mid-animation
    </action>
    <verify>Text "Hello beautiful world" reveals word by word with smooth animation</verify>
    <done>Smooth word-by-word text reveal working</done>
  </task>

  <task type="feature">
    <name>Status indicator</name>
    <files>
      src/components/StatusIndicator.tsx
    </files>
    <action>
      Subtle status indicator in bottom-left corner:
      - 🔴 Recording (pulsing red dot + "Listening...")
      - 🔄 Translating (spinning + "Translating...")
      - ⏸ Paused / Stopped (gray dot)
      Small font (14px), low opacity (0.5), doesn't distract from main text.
      Auto-hides after 5 seconds of inactivity, shows on state change.
    </action>
    <verify>Status changes correctly with recording/translation states</verify>
    <done>Non-intrusive status indicator working</done>
  </task>
</plan>
```

## Verification Criteria

- [ ] Dark background, white text, readable from 5+ meters
- [ ] Words appear one by one with smooth animation
- [ ] Old text fades out gradually (last 3-5 blocks visible)
- [ ] No jarring jumps or layout shifts
- [ ] Status indicator visible but non-intrusive
- [ ] Works in fullscreen browser mode
