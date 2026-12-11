'use client';

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MessageSquareText,
  MinusCircle,
  Plus,
} from 'lucide-react';
import { computeAggregateMetrics } from '@/src/lib/feedback-parser.ts';
import type { AnalysisSessionRecord } from '@/src/types/feedback.ts';
import {
  SentimentDistributionChart,
  SentimentHistoryChart,
  TopicsFrequencyChart,
} from './SentimentCharts.tsx';

interface DashboardViewProps {
  sessions: AnalysisSessionRecord[];
  activeSession: AnalysisSessionRecord;
  onSelectSession: (session: AnalysisSessionRecord) => void;
  onStartNewAnalysis: () => void;
  onViewResults: () => void;
  onViewHistory: () => void;
}

export function DashboardView({
  sessions,
  activeSession,
  onSelectSession,
  onStartNewAnalysis,
  onViewResults,
  onViewHistory,
}: DashboardViewProps) {
  const metrics = computeAggregateMetrics(sessions);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 text-balance">
            Feedback Intelligence Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Aggregated sentiment, recurring themes, and executive insights across{' '}
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              {metrics.totalSessions}
            </span>{' '}
            analysis {metrics.totalSessions === 1 ? 'session' : 'sessions'}.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onViewResults}
            className="rounded-lg border border-violet-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-slate-950 transition-colors whitespace-nowrap"
          >
            Inspect Latest Report
          </button>
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Analyze Feedback</span>
          </button>
        </div>
      </div>

      <section
        aria-label="Key sentiment metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Feedback Responses</span>
            <MessageSquareText className="h-4 w-4 text-violet-700" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-950 tabular-nums">
            {metrics.totalResponses}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {metrics.totalSessions}{' '}
            {metrics.totalSessions === 1 ? 'session' : 'sessions'}
          </p>
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Positive Sentiment</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
            {metrics.positivePercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.positiveCount} positive responses
          </p>
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Neutral Sentiment</span>
            <MinusCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-amber-700 tabular-nums">
            {metrics.neutralPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.neutralCount} neutral responses
          </p>
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Negative Sentiment</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-rose-700 tabular-nums">
            {metrics.negativePercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.negativeCount} negative responses
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-violet-100 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-950">
                Sentiment Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Share of positive, neutral, and negative responses
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              n = {metrics.totalResponses}
            </span>
          </div>
          <SentimentDistributionChart
            positive={metrics.positiveCount}
            neutral={metrics.neutralCount}
            negative={metrics.negativeCount}
          />
        </div>

        <div className="lg:col-span-6 rounded-xl border border-violet-100 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-950">
                Most Frequently Mentioned Topics
              </h2>
              <p className="text-xs text-slate-500">
                Top themes extracted from analyzed feedback
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Top {metrics.topTopics.length}
            </span>
          </div>
          <TopicsFrequencyChart topics={metrics.topTopics} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-violet-100 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-950">
                Sentiment Across Analysis History
              </h2>
              <p className="text-xs text-slate-500">
                Response breakdown by session
              </p>
            </div>
            <button
              type="button"
              onClick={onViewHistory}
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap"
            >
              <span>All sessions</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <SentimentHistoryChart sessions={sessions} />
        </div>

        <div className="lg:col-span-5 rounded-xl border border-violet-100 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Latest Session Summary</span>
              <span className="font-mono tabular-nums">
                {new Date(activeSession.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
            <h2 className="mt-2 font-display text-base font-semibold text-slate-950">
              {activeSession.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {activeSession.analysisResult.executiveSummary}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Overall:{' '}
              <strong className="font-semibold text-slate-900">
                {activeSession.overallSentiment}
              </strong>{' '}
              ·{' '}
              <span className="font-mono tabular-nums">
                {activeSession.totalResponses} responses
              </span>
            </span>
            <button
              type="button"
              onClick={onViewResults}
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap"
            >
              <span>Open full breakdown</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-violet-100 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950">
              Feedback Analysis History
            </h2>
            <p className="text-xs text-slate-500">
              Select any session to inspect detailed observations and recommendations
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-violet-50/50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-6 py-3">Session</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Responses</th>
                <th className="px-4 py-3">Sentiment</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.slice(0, 6).map((session) => (
                <tr key={session.id} className="hover:bg-violet-50/30">
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-slate-900">{session.title}</p>
                    <p className="text-xs text-slate-500">
                      {session.sourceType.toUpperCase()} input
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                    {new Date(session.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-700 text-right tabular-nums">
                    {session.totalResponses}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                    <span className="font-medium">{session.overallSentiment}</span>
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="font-mono text-emerald-700 tabular-nums">
                      +{session.positiveCount}
                    </span>
                    <span className="text-slate-400"> / </span>
                    <span className="font-mono text-amber-700 tabular-nums">
                      ~{session.neutralCount}
                    </span>
                    <span className="text-slate-400"> / </span>
                    <span className="font-mono text-rose-700 tabular-nums">
                      -{session.negativeCount}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSession(session);
                        onViewResults();
                      }}
                      className="text-xs font-semibold text-violet-700 hover:text-violet-950 whitespace-nowrap"
                    >
                      View Results
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
