import { NextResponse } from 'next/server';
import { deleteSessionForUser } from '@/src/db/analyses.ts';
import { verifyBearerRequest } from '@/src/lib/auth-server.ts';

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const decodedUser = await verifyBearerRequest(req);
  if (!decodedUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const removed = await deleteSessionForUser(decodedUser.uid, id);
    if (!removed) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id });
  } catch (error: unknown) {
    console.error('Failed to delete analysis session:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to delete session.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
