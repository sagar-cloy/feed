import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAnalysisCsv,
  computeAggregateMetrics,
  parseFeedbackCsv,
  parseFeedbackText,
  reconcileAnalysisCounts,
  slugifyFilename,
  validateFeedbackInput,
} from './feedback-parser.ts';
import type {
  AnalysisSessionRecord,
  FeedbackAnalysisResult,
} from '../types/feedback.ts';

test('parseFeedbackText strips numbering, bullets, and blank lines', () => {
  const raw = `
    1. Onboarding was quick and straightforward.
    - Search latency spikes when filtering archives.
    * "Exporting PDF reports saves 20 minutes every Friday."

    2) Pricing page tier limits are hard to compare.
  `;
  const parsed = parseFeedbackText(raw);
  assert.deepEqual(parsed, [
    'Onboarding was quick and straightforward.',
    'Search latency spikes when filtering archives.',
    'Exporting PDF reports saves 20 minutes every Friday.',
    'Pricing page tier limits are hard to compare.',
  ]);
});

test('parseFeedbackCsv handles quoted commas, escaped quotes, and auto-detects feedback column', () => {
  const csv = [
    'id,user_role,customer_feedback,rating',
    '1,Admin,"Fast setup, love the ""Team Sync"" flow",5',
    '2,Analyst,"CSV import silently dropped 40 rows",2',
    '3,PM,"Dark mode toggle would help",3',
  ].join('\n');

  const result = parseFeedbackCsv(csv);
  assert.equal(result.selectedColumnIndex, 2);
  assert.deepEqual(result.responses, [
    'Fast setup, love the "Team Sync" flow',
    'CSV import silently dropped 40 rows',
    'Dark mode toggle would help',
  ]);
});

test('validateFeedbackInput enforces title and minimum response rules', () => {
  const invalid = validateFeedbackInput('Hi', ['Only one item']);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.responses);

  const valid = validateFeedbackInput('Q1 Survey', [
    'Great export speed.',
    'Checkout throws a timeout error.',
  ]);
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('reconcileAnalysisCounts computes exact counts and percentages from classifiedResponses', () => {
  const responses = ['Great UI', 'Crashes on login', 'Fine overall', 'Love charts'];
  const mockAnalysis: FeedbackAnalysisResult = {
    executiveSummary: 'Summary',
    keyObservations: ['Obs 1'],
    positiveFeedback: [],
    negativeFeedback: [],
    neutralFeedback: [],
    sentimentClassification: {
      overall: 'Mixed',
      totalResponses: 99,
      positiveCount: 1,
      negativeCount: 1,
      neutralCount: 1,
      positivePercent: 33,
      negativePercent: 33,
      neutralPercent: 34,
    },
    commonThemes: [],
    frequentKeywords: [],
    majorProblems: [],
    actionableRecommendations: [],
    classifiedResponses: [
      { index: 0, text: 'Great UI', sentiment: 'positive', topics: ['UI'] },
      { index: 1, text: 'Crashes on login', sentiment: 'negative', topics: ['Auth'] },
      { index: 2, text: 'Fine overall', sentiment: 'neutral', topics: ['General'] },
      { index: 3, text: 'Love charts', sentiment: 'positive', topics: ['Charts'] },
    ],
  };

  const reconciled = reconcileAnalysisCounts(responses, mockAnalysis);
  assert.equal(reconciled.sentimentClassification.totalResponses, 4);
  assert.equal(reconciled.sentimentClassification.positiveCount, 2);
  assert.equal(reconciled.sentimentClassification.negativeCount, 1);
  assert.equal(reconciled.sentimentClassification.neutralCount, 1);
  assert.equal(reconciled.sentimentClassification.positivePercent, 50);
  assert.equal(reconciled.sentimentClassification.negativePercent, 25);
  assert.equal(reconciled.sentimentClassification.neutralPercent, 25);
});

test('computeAggregateMetrics sums totals and topics across sessions', () => {
  const baseResult: FeedbackAnalysisResult = {
    executiveSummary: 'S1',
    keyObservations: [],
    positiveFeedback: [],
    negativeFeedback: [],
    neutralFeedback: [],
    sentimentClassification: {
      overall: 'Mostly Positive',
      totalResponses: 5,
      positiveCount: 4,
      negativeCount: 1,
      neutralCount: 0,
      positivePercent: 80,
      negativePercent: 20,
      neutralPercent: 0,
    },
    commonThemes: [{ theme: 'Onboarding', count: 3, sentiment: 'positive', summary: 'Easy' }],
    frequentKeywords: [],
    majorProblems: [],
    actionableRecommendations: [],
    classifiedResponses: [],
  };

  const sessions: AnalysisSessionRecord[] = [
    {
      id: '1',
      title: 'Session 1',
      sourceType: 'text',
      totalResponses: 5,
      positiveCount: 4,
      negativeCount: 1,
      neutralCount: 0,
      overallSentiment: 'Mostly Positive',
      rawResponses: [],
      analysisResult: baseResult,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: '2',
      title: 'Session 2',
      sourceType: 'csv',
      totalResponses: 5,
      positiveCount: 2,
      negativeCount: 2,
      neutralCount: 1,
      overallSentiment: 'Balanced',
      rawResponses: [],
      analysisResult: {
        ...baseResult,
        commonThemes: [
          { theme: 'Onboarding', count: 2, sentiment: 'mixed', summary: 'Okay' },
          { theme: 'Billing', count: 4, sentiment: 'negative', summary: 'Slow' },
        ],
      },
      createdAt: '2026-01-02T00:00:00.000Z',
    },
  ];

  const metrics = computeAggregateMetrics(sessions);
  assert.equal(metrics.totalSessions, 2);
  assert.equal(metrics.totalResponses, 10);
  assert.equal(metrics.positiveCount, 6);
  assert.equal(metrics.negativeCount, 3);
  assert.equal(metrics.neutralCount, 1);
  assert.equal(metrics.topTopics[0].topic, 'Onboarding');
  assert.equal(metrics.topTopics[0].count, 5);
});

test('buildAnalysisCsv produces valid escaped CSV rows and slugifies filenames', () => {
  const session: AnalysisSessionRecord = {
    id: 'abc',
    title: 'Q1 Mobile Checkout & UI Survey!',
    sourceType: 'text',
    totalResponses: 1,
    positiveCount: 1,
    negativeCount: 0,
    neutralCount: 0,
    overallSentiment: 'Mostly Positive',
    rawResponses: ['Fast "one-tap" checkout'],
    analysisResult: {
      executiveSummary: 'Good',
      keyObservations: [],
      positiveFeedback: [],
      negativeFeedback: [],
      neutralFeedback: [],
      sentimentClassification: {
        overall: 'Mostly Positive',
        totalResponses: 1,
        positiveCount: 1,
        negativeCount: 0,
        neutralCount: 0,
        positivePercent: 100,
        negativePercent: 0,
        neutralPercent: 0,
      },
      commonThemes: [],
      frequentKeywords: [],
      majorProblems: [],
      actionableRecommendations: [],
      classifiedResponses: [
        {
          index: 0,
          text: 'Fast "one-tap" checkout',
          sentiment: 'positive',
          topics: ['Checkout', 'Speed'],
        },
      ],
    },
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  const csv = buildAnalysisCsv(session);
  assert.ok(csv.includes('"1","positive","Checkout; Speed","Fast ""one-tap"" checkout"'));
  assert.equal(slugifyFilename(session.title), 'q1-mobile-checkout-ui-survey');
});
