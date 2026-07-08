// API Route: /api/copilot/recommend
// Accepts POST with CopilotInput, returns CopilotOutput
// Uses a deterministic rule engine over the synced poe.ninja / poe2db catalog.
// The interface is stable if an LLM planner is added later.
//
// Data sources:
//   - poe2db.tw — skill/gear wiki
//   - poe.ninja/poe2 — economy data (cached, min 1hr)
//   - pathofexile.com/api/trade — official trade API

import { NextRequest, NextResponse } from 'next/server';
import { runCopilotEngine, type CopilotInput } from '@/lib/copilot/rule-engine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as CopilotInput;

    if (!body.description || typeof body.description !== 'string') {
      return NextResponse.json(
        { error: 'Please provide a build description' },
        { status: 400 }
      );
    }

    if (body.description.length > 500) {
      return NextResponse.json(
        { error: 'Description too long, please keep it under 500 characters' },
        { status: 400 }
      );
    }

    const result = runCopilotEngine(body);

    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (err) {
    console.error('[copilot/recommend] Error:', err);
    return NextResponse.json(
      { error: 'Recommendation engine error, please try again later' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Build Copilot API',
    version: '1.0.0',
    engine: 'rule-based over synced poe.ninja / poe2db catalog',
    usage: 'POST /api/copilot/recommend with { description, preferredClass?, preferredDamage?, preferredDefense?, difficulty? }',
  });
}
