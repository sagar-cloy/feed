import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { reconcileAnalysisCounts } from './feedback-parser.ts';
import type { FeedbackAnalysisResult } from '../types/feedback.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || !apiKey.trim()) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Set it in Settings > Secrets.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: {
      type: Type.STRING,
      description:
        'A concise 2-4 sentence executive summary strictly grounded in the supplied feedback.',
    },
    keyObservations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        '3 to 6 concrete observations grounded strictly in the provided feedback.',
    },
    positiveFeedback: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          quote: { type: Type.STRING },
          reason: { type: Type.STRING },
          topic: { type: Type.STRING },
        },
        required: ['quote', 'reason', 'topic'],
      },
    },
    negativeFeedback: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          quote: { type: Type.STRING },
          reason: { type: Type.STRING },
          topic: { type: Type.STRING },
          severity: { type: Type.STRING },
        },
        required: ['quote', 'reason', 'topic', 'severity'],
      },
    },
    neutralFeedback: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          quote: { type: Type.STRING },
          reason: { type: Type.STRING },
          topic: { type: Type.STRING },
        },
        required: ['quote', 'reason', 'topic'],
      },
    },
    sentimentClassification: {
      type: Type.OBJECT,
      properties: {
        overall: { type: Type.STRING },
        totalResponses: { type: Type.INTEGER },
        positiveCount: { type: Type.INTEGER },
        negativeCount: { type: Type.INTEGER },
        neutralCount: { type: Type.INTEGER },
        positivePercent: { type: Type.INTEGER },
        negativePercent: { type: Type.INTEGER },
        neutralPercent: { type: Type.INTEGER },
      },
      required: [
        'overall',
        'totalResponses',
        'positiveCount',
        'negativeCount',
        'neutralCount',
        'positivePercent',
        'negativePercent',
        'neutralPercent',
      ],
    },
    commonThemes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          theme: { type: Type.STRING },
          count: { type: Type.INTEGER },
          sentiment: { type: Type.STRING },
          summary: { type: Type.STRING },
        },
        required: ['theme', 'count', 'sentiment', 'summary'],
      },
    },
    frequentKeywords: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          keyword: { type: Type.STRING },
          count: { type: Type.INTEGER },
          sentiment: { type: Type.STRING },
        },
        required: ['keyword', 'count', 'sentiment'],
      },
    },
    majorProblems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          problem: { type: Type.STRING },
          frequency: { type: Type.INTEGER },
          impact: { type: Type.STRING },
          affectedArea: { type: Type.STRING },
        },
        required: ['problem', 'frequency', 'impact', 'affectedArea'],
      },
    },
    actionableRecommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          priority: { type: Type.STRING },
          expectedImpact: { type: Type.STRING },
          targetArea: { type: Type.STRING },
        },
        required: [
          'title',
          'description',
          'priority',
          'expectedImpact',
          'targetArea',
        ],
      },
    },
    classifiedResponses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          index: { type: Type.INTEGER },
          text: { type: Type.STRING },
          sentiment: { type: Type.STRING },
          topics: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['index', 'text', 'sentiment', 'topics'],
      },
    },
  },
  required: [
    'executiveSummary',
    'keyObservations',
    'positiveFeedback',
    'negativeFeedback',
    'neutralFeedback',
    'sentimentClassification',
    'commonThemes',
    'frequentKeywords',
    'majorProblems',
    'actionableRecommendations',
    'classifiedResponses',
  ],
};

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED/i.test(msg);
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

export async function analyzeFeedbackWithGemini(
  title: string,
  responses: string[],
): Promise<FeedbackAnalysisResult> {
  const ai = getGeminiClient();

  const numberedPrompt = responses
    .map((text, index) => `[${index}] ${text}`)
    .join('\n');

  const systemInstruction = `You are a senior product intelligence analyst. Analyze ONLY the supplied customer feedback responses.
Rules:
1. Do NOT fabricate statistics, quotes, counts, or observations that are not directly supported by the provided responses.
2. Classify EVERY response index from 0 to ${responses.length - 1} in classifiedResponses with sentiment strictly one of "positive", "negative", or "neutral", plus 1-3 short topic tags.
3. All quotes in positiveFeedback, negativeFeedback, and neutralFeedback MUST be verbatim quotes from the input responses.
4. For negativeFeedback.severity use "high", "medium", or "low".
5. For commonThemes.sentiment and frequentKeywords.sentiment use "positive", "negative", "neutral", or "mixed".
6. For majorProblems.impact and actionableRecommendations.priority use "High", "Medium", or "Low".
7. Ensure counts in commonThemes, frequentKeywords, and majorProblems accurately reflect actual occurrences in the supplied responses.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Analysis Session Title: ${title}\nTotal Responses: ${responses.length}\n\nFeedback Responses:\n${numberedPrompt}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_RESPONSE_SCHEMA,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    }),
  );

  const rawJson = (response.text ?? '').trim();
  if (!rawJson) {
    throw new Error('Gemini returned an empty analysis response.');
  }

  let parsed: FeedbackAnalysisResult;
  try {
    parsed = JSON.parse(rawJson) as FeedbackAnalysisResult;
  } catch (err) {
    console.error('Failed to parse Gemini JSON output:', rawJson, err);
    throw new Error('Received malformed structured JSON from Gemini.');
  }

  return reconcileAnalysisCounts(responses, parsed);
}
