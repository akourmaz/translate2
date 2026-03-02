# Phase 1 Research: Audio Capture + Speech-to-Text

## Deepgram Streaming API

### Подключение
- WebSocket endpoint: `wss://api.deepgram.com/v1/listen`
- Параметры: `language=ru` или `language=en`, `model=nova-2`, `smart_format=true`, `interim_results=true`
- `interim_results=true` — даёт промежуточные результаты (слова появляются по мере произнесения)
- `endpointing=300` — задержка окончания фразы (мс)

### Аутентификация
- API ключ передаётся через WebSocket URL или header
- **Важно:** ключ не должен попасть на клиент → нужен серверный proxy или временный токен
- Deepgram предоставляет endpoint для создания временных ключей: `POST /v1/keys`

### Формат аудио
- Браузер отдаёт аудио через `MediaRecorder` или `AudioWorklet`
- Рекомендуемый формат: `linear16` (PCM 16-bit) или `opus/webm`
- `MediaRecorder` с `audio/webm;codecs=opus` — самый совместимый

### npm-пакет
- `@deepgram/sdk` (v3+) — официальный SDK
- Для браузера: прямое WebSocket подключение (SDK серверный)

## Web Audio API

### Захват микрофона
```typescript
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
```

### Отправка чанков
- `mediaRecorder.ondataavailable` → отправка blob через WebSocket
- `timeslice: 250` (мс) — частота отправки чанков

## Архитектурное решение

### Вариант: Client → Server Proxy → Deepgram
```
Browser (mic) → WebSocket → Next.js API Route → WebSocket → Deepgram
                           ← SSE/WS ←                      ← results
```

### Вариант (выбран): Client → Deepgram напрямую с temporary key
```
Browser → fetch /api/deepgram-token → получает temp key
Browser (mic) → WebSocket → Deepgram (с temp key)
                          ← interim + final results
```

Выбран второй вариант — меньше задержка, проще архитектура, Vercel не нужно держать WebSocket.

## Ограничения Vercel

- Serverless functions имеют таймаут (10с free / 60с pro)
- WebSocket НЕ поддерживается в serverless functions
- **Решение:** клиент подключается к Deepgram напрямую, сервер только выдаёт токен
- Для translation pipeline: использовать Edge Runtime + streaming responses
