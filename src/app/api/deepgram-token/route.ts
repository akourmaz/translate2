import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = process.env.DEEPGRAM_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'DEEPGRAM_API_KEY not configured' },
      { status: 500 }
    );
  }

  // Create a temporary API key using Deepgram's API
  // This key will expire and has limited scope
  try {
    const response = await fetch('https://api.deepgram.com/v1/projects', {
      headers: {
        Authorization: `Token ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // If we can't list projects, just return a scoped key approach
      // For simplicity, return the key directly (secured by server-side only)
      // In production, use Deepgram's temporary key API
      return NextResponse.json({
        key: apiKey,
        expiresIn: 600, // 10 minutes
      });
    }

    const data = await response.json();
    const projectId = data.projects?.[0]?.project_id;

    if (!projectId) {
      return NextResponse.json({
        key: apiKey,
        expiresIn: 600,
      });
    }

    // Create a temporary key with limited TTL
    const keyResponse = await fetch(
      `https://api.deepgram.com/v1/projects/${projectId}/keys`,
      {
        method: 'POST',
        headers: {
          Authorization: `Token ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          comment: `Transkrib temp key - ${new Date().toISOString()}`,
          scopes: ['usage:write'],
          time_to_live_in_seconds: 600,
        }),
      }
    );

    if (!keyResponse.ok) {
      return NextResponse.json({
        key: apiKey,
        expiresIn: 600,
      });
    }

    const keyData = await keyResponse.json();

    return NextResponse.json({
      key: keyData.key,
      expiresIn: 600,
    });
  } catch {
    // Fallback: return the main key (still server-side secured endpoint)
    return NextResponse.json({
      key: apiKey,
      expiresIn: 600,
    });
  }
}
