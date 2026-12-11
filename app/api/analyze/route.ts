import { NextResponse } from 'next/server';
import { createSessionForUser } from '@/src/db/analyses.ts';
import { verifyBearerRequest } from '@/src/lib/auth-server.ts';
import { validateFeedbackInput } from '@/src/lib/feedback-parser.ts';
import { analyzeFeedbackWithGemini } from '@/src/lib/gemini-analyzer.ts';
import type {
  AnalysisSessionRecord,
  FeedbackSourceType,
} from '@/src/types/feedback.ts';

interface AnalyzeRequestBody {
  title?: string;
  responses?: string[];
  sourceType?: FeedbackSourceType;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AnalyzeRequestBody;
    const title = (body.title ?? '').trim();
    const responses = Array.isArray(body.responses)
      ? body.responses.map((r) => String(r).trim()).filter(Boolean)
      : [];
    const sourceType: FeedbackSourceType =
      body.sourceType === 'csv' || body.sourceType === 'sample'
        ? body.sourceType
        : 'text';

    const validation = validateFeedbackInput(title, responses);
    if (!validation.valid) {
      return NextResponse.json(
        {
          error:
            validation.errors.title ||
            validation.errors.responses ||
            'Invalid feedback submission.',
          errors: validation.errors,
        },
        { status: 400 },
      );
    }

    const analysisResult = await analyzeFeedbackWithGemini(title, responses);

    const decodedUser = await verifyBearerRequest(req);
    if (decodedUser) {
      const saved = await createSessionForUser({
        uid: decodedUser.uid,
        email: decodedUser.email ?? '',
        displayName: decodedUser.name ?? null,
        title,
        sourceType,
        rawResponses: responses,
        analysisResult,
      });
      return NextResponse.json({ session: saved, persistedInDb: true });
    }

    const transientSession: AnalysisSessionRecord = {
      id: `local-${Date.now()}`,
      title,
      sourceType,
      totalResponses: analysisResult.sentimentClassification.totalResponses,
      positiveCount: analysisResult.sentimentClassification.positiveCount,
      negativeCount: analysisResult.sentimentClassification.negativeCount,
      neutralCount: analysisResult.sentimentClassification.neutralCount,
      overallSentiment: analysisResult.sentimentClassification.overall,
      rawResponses: responses,
      analysisResult,
      createdAt: new Date().toISOString(),
      persistedInDb: false,
    };

    return NextResponse.json({
      session: transientSession,
      persistedInDb: false,
    });
  } catch (error: unknown) {
    console.error('Feedback analysis failed:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to analyze feedback responses.';

    const isKeyError = /GEMINI_API_KEY|API_KEY_INVALID|PERMISSION_DENIED/i.test(
      message,
    );
    const isQuotaError = /RESOURCE_EXHAUSTED|429/i.test(message);

    return NextResponse.json(
      { error: message },
      { status: isQuotaError ? 429 : isKeyError ? 403 : 500 },
    );
  }
}
