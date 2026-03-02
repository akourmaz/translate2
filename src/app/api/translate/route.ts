import { NextRequest } from 'next/server';
import { getGroqClient, TRANSLATION_MODEL, FALLBACK_MODEL } from '@/lib/groq';
import { sanskritTermsForPrompt } from '@/data/sanskrit-terms';

export const runtime = 'edge';

interface TranslateRequest {
  text: string;
  sourceLang: 'ru' | 'en';
  targetLang: 'ru' | 'en';
}

function buildSystemPrompt(sourceLang: string, targetLang: string): string {
  const sourceName = sourceLang === 'ru' ? 'Russian' : 'English';
  const targetName = targetLang === 'ru' ? 'Russian' : 'English';

  return `You are a real-time translator for Vedic/spiritual lectures (Krishna consciousness, ISKCON).

TASK: Translate from ${sourceName} to ${targetName}.

CRITICAL RULES:
1. Do NOT translate Sanskrit/Vedic terms. Keep them EXACTLY as-is.
   Terms to preserve: ${sanskritTermsForPrompt}
2. If a term sounds like Sanskrit but is not in the list, still keep it as-is.
3. Translate naturally and fluently — this is spoken language, not literary text.
4. Keep the spiritual/devotional tone of the lecture.
5. Output ONLY the translation. No explanations, no notes, no brackets.
6. If the input is unclear or too short, translate what you can.
7. Preserve sentence structure where possible for readability.`;
}

export async function POST(req: NextRequest) {
  try {
    const body: TranslateRequest = await req.json();
    const { text, sourceLang, targetLang } = body;

    if (!text || !sourceLang || !targetLang) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: text, sourceLang, targetLang' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'GROQ_API_KEY not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const groq = getGroqClient();
    const systemPrompt = buildSystemPrompt(sourceLang, targetLang);

    let stream;
    try {
      stream = await groq.chat.completions.create({
        model: TRANSLATION_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text },
        ],
        stream: true,
        temperature: 0.3,
        max_tokens: 1024,
      });
    } catch {
      // Fallback to smaller model
      stream = await groq.chat.completions.create({
        model: FALLBACK_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text },
        ],
        stream: true,
        temperature: 0.3,
        max_tokens: 1024,
      });
    }

    // Convert Groq stream to ReadableStream for SSE
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: content })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (err) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: String(err) })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Translation failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
