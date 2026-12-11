import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { analysisSessions, feedbackItems, users } from './schema.ts';
import type {
  AnalysisSessionRecord,
  FeedbackAnalysisResult,
  FeedbackSourceType,
} from '../types/feedback.ts';

export async function upsertUser(
  uid: string,
  email: string,
  displayName?: string | null,
) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to save user record. Please try again later.', {
      cause: error,
    });
  }
}

export async function listSessionsForUser(
  uid: string,
): Promise<AnalysisSessionRecord[]> {
  try {
    const rows = await db
      .select({
        id: analysisSessions.id,
        title: analysisSessions.title,
        sourceType: analysisSessions.sourceType,
        totalResponses: analysisSessions.totalResponses,
        positiveCount: analysisSessions.positiveCount,
        negativeCount: analysisSessions.negativeCount,
        neutralCount: analysisSessions.neutralCount,
        overallSentiment: analysisSessions.overallSentiment,
        rawResponses: analysisSessions.rawResponses,
        analysisResult: analysisSessions.analysisResult,
        createdAt: analysisSessions.createdAt,
      })
      .from(analysisSessions)
      .innerJoin(users, eq(analysisSessions.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(analysisSessions.createdAt));

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      sourceType:
        row.sourceType === 'csv' || row.sourceType === 'sample'
          ? row.sourceType
          : 'text',
      totalResponses: row.totalResponses,
      positiveCount: row.positiveCount,
      negativeCount: row.negativeCount,
      neutralCount: row.neutralCount,
      overallSentiment: row.overallSentiment,
      rawResponses: row.rawResponses,
      analysisResult: row.analysisResult,
      createdAt: row.createdAt.toISOString(),
      persistedInDb: true,
    }));
  } catch (error) {
    console.error('Failed to list analysis sessions:', error);
    throw new Error('Failed to load analysis history. Please try again later.', {
      cause: error,
    });
  }
}

export async function createSessionForUser(params: {
  uid: string;
  email: string;
  displayName?: string | null;
  title: string;
  sourceType: FeedbackSourceType;
  rawResponses: string[];
  analysisResult: FeedbackAnalysisResult;
}): Promise<AnalysisSessionRecord> {
  try {
    const userRow = await upsertUser(
      params.uid,
      params.email,
      params.displayName,
    );

    const { sentimentClassification } = params.analysisResult;

    const inserted = await db
      .insert(analysisSessions)
      .values({
        userId: userRow.id,
        title: params.title,
        sourceType: params.sourceType,
        totalResponses: sentimentClassification.totalResponses,
        positiveCount: sentimentClassification.positiveCount,
        negativeCount: sentimentClassification.negativeCount,
        neutralCount: sentimentClassification.neutralCount,
        overallSentiment: sentimentClassification.overall,
        rawResponses: params.rawResponses,
        analysisResult: params.analysisResult,
      })
      .returning();

    const sessionRow = inserted[0];

    if (params.analysisResult.classifiedResponses.length > 0) {
      await db.insert(feedbackItems).values(
        params.analysisResult.classifiedResponses.map((item) => ({
          sessionId: sessionRow.id,
          responseIndex: item.index,
          content: item.text,
          sentiment: item.sentiment,
          topics: item.topics,
        })),
      );
    }

    return {
      id: sessionRow.id,
      title: sessionRow.title,
      sourceType: params.sourceType,
      totalResponses: sessionRow.totalResponses,
      positiveCount: sessionRow.positiveCount,
      negativeCount: sessionRow.negativeCount,
      neutralCount: sessionRow.neutralCount,
      overallSentiment: sessionRow.overallSentiment,
      rawResponses: sessionRow.rawResponses,
      analysisResult: sessionRow.analysisResult,
      createdAt: sessionRow.createdAt.toISOString(),
      persistedInDb: true,
    };
  } catch (error) {
    console.error('Failed to persist analysis session:', error);
    throw new Error(
      'Failed to save analysis session. Please try again later.',
      { cause: error },
    );
  }
}

export async function deleteSessionForUser(
  uid: string,
  sessionId: string,
): Promise<boolean> {
  try {
    const userRows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (userRows.length === 0) {
      return false;
    }

    const deleted = await db
      .delete(analysisSessions)
      .where(
        and(
          eq(analysisSessions.id, sessionId),
          eq(analysisSessions.userId, userRows[0].id),
        ),
      )
      .returning({ id: analysisSessions.id });

    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete analysis session:', error);
    throw new Error(
      'Failed to delete analysis session. Please try again later.',
      { cause: error },
    );
  }
}
