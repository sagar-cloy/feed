import { NextResponse } from 'next/server';
import { listSessionsForUser, upsertUser } from '@/src/db/analyses.ts';
import { verifyBearerRequest } from '@/src/lib/auth-server.ts';

export async function GET(req: Request) {
  const decodedUser = await verifyBearerRequest(req);
  if (!decodedUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await upsertUser(
      decodedUser.uid,
      decodedUser.email ?? '',
      decodedUser.name ?? null,
    );
    const sessions = await listSessionsForUser(decodedUser.uid);
    return NextResponse.json({ sessions });
  } catch (error: unknown) {
    console.error('Failed to load analyses:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to load analyses.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
