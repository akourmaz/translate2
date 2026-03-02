# STATE

## Current Position

- **Milestone:** 1 — MVP
- **Phase:** 1 — Audio Capture + Speech-to-Text
- **Status:** Not started
- **Last updated:** 2026-03-02

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-03-02 | Next.js + TypeScript + Tailwind | Нативный деплой на Vercel, SSR, App Router — оптимально для данной задачи |
| 2026-03-02 | Deepgram для STT | Реальное время через WebSocket, хорошее качество русского/английского |
| 2026-03-02 | Groq для перевода | Самый быстрый LLM inference, минимальная задержка для real-time |
| 2026-03-02 | Vercel для деплоя | Бесплатный тир, нативная поддержка Next.js, serverless functions |
| 2026-03-02 | Санскрит не переводить | Ведические термины сохраняются как есть (транслитерация) |

## Blockers

_None_

## Notes

- Deepgram поддерживает streaming через WebSocket — аудио отправляется чанками
- Groq API совместим с OpenAI SDK — можно использовать `openai` npm-пакет
- Для Vercel: API routes не должны превышать таймаут (10с free tier, 60с pro)
- В Edge Runtime таймаута нет — использовать для streaming endpoints
- Санскритские термины: карма, дхарма, атма, прасад, Кришна, Вишну, бхакти, гуру, мантра, самсара, мокша, пуджа, ягья, ашрам, свами, прабхупада, шастры, шлока, веды, упанишады, махамантра, джапа, киртан, сангха, садхана, тилак, туласи
