# Phase 2 Research: Translation Pipeline

## Groq API

### Модели
- `llama-3.3-70b-versatile` — лучшее качество перевода
- `mixtral-8x7b-32768` — быстрый, хороший для перевода
- `llama-3.1-8b-instant` — самый быстрый, подходит для коротких фраз
- **Рекомендация:** `llama-3.3-70b-versatile` для качества, fallback на `llama-3.1-8b-instant`

### API
- REST API, совместим с OpenAI SDK
- Endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Поддерживает streaming (`stream: true`)
- Задержка: ~100-300мс до первого токена (самый быстрый LLM inference)

### npm-пакет
- `groq-sdk` — официальный SDK
- Или `openai` SDK с кастомным baseURL

### Rate Limits (Free Tier)
- 30 RPM (requests per minute) для 70b моделей
- 30 RPM для 8b моделей
- 14,400 requests/day
- Для лекции (~60 мин, ~1 запрос в 3-5 сек) = ~720-1200 запросов — укладываемся

## Prompt Engineering для перевода

### Базовый prompt
```
You are a real-time translator for Vedic lectures.
Translate the following text from {source_lang} to {target_lang}.
IMPORTANT: Do NOT translate Sanskrit/Vedic terms. Keep them as-is.
Examples of terms to preserve: karma, dharma, atma, prasad, Krishna, Vishnu, bhakti, guru, mantra, samsara, moksha...
Translate naturally and fluently. Output ONLY the translation, nothing else.
```

### Стратегия буферизации
- Deepgram отдаёт `is_final: true` когда предложение закончено
- Накапливаем interim results, отправляем на перевод только `is_final` фрагменты
- Можно группировать 1-3 предложения для лучшего контекста перевода

## Поток данных

```
Deepgram interim → показываем "..." или частичный текст
Deepgram is_final → отправляем на Groq → streaming перевод → показываем по словам
```

## Edge Runtime на Vercel

- Для streaming translation endpoint: `export const runtime = 'edge'`
- Нет таймаута, поддерживает `ReadableStream`
- Groq streaming response → пробрасываем как SSE клиенту
