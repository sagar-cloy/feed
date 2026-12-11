import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'feedback-summarizer',
    timestamp: new Date().toISOString(),
  });
}
