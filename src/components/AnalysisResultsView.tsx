'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Lightbulb,
  MinusCircle,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  downloadCsvReport,
  downloadPdfReport,
} from '@/src/lib/exporters.ts';
import type {
  AnalysisSessionRecord,
  SentimentLabel,
} from '@/src/types/feedback.ts';
import {
  SentimentDistributionChart,
  TopicsFrequencyChart,
} from './SentimentCharts.tsx';

interface AnalysisResultsViewProps {
  session: AnalysisSessionRecord;
  sessions: AnalysisSessionRecord[];
  onSelectSession: (session: AnalysisSessionRecord) => void;
}

export function AnalysisResultsView({
  session,
  sessions,
  onSelectSession,
}: AnalysisResultsViewProps) {
  const [sentimentFilter, setSentimentFilter] = useState<
    'all' | SentimentLabel
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { analysisResult } = session;
  const sc = analysisResult.sentimentClassification;

  const themeChartData = useMemo(
    () =>
      analysisResult.commonThemes.map((t) => ({
        topic: t.theme,
        count: t.count,
      })),
    [analysisResult.commonThemes],
  );

  const filteredResponses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return analysisResult.classifiedResponses.filter((item) => {
      if (sentimentFilter !== 'all' && item.sentiment !== sentimentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.text.toLowerCase().includes(q) ||
        item.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [analysisResult.classifiedResponses, sentimentFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{session.sourceType.toUpperCase()} source</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {new Date(session.createdAt).toLocaleString('en-US', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {session.totalResponses} responses
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 truncate">
            {session.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {sessions.length > 1 && (
            <select
              aria-label="Switch analyzed session"
              value={session.id}
              onChange={(e) => {
                const found = sessions.find((s) => s.id === e.target.value);
                if (found) onSelectSession(found);
              }}
              className="max-w-56 rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-violet-600 focus:outline-none"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => downloadCsvReport(session)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-slate-950 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => downloadPdfReport(session)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-800 transition-colors whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Overall Classification
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-violet-900">
            {sc.overall}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            {sc.totalResponses} total responses
          </p>
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Positive</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {sc.positiveCount}{' '}
            <span className="text-sm font-medium text-slate-500">
              ({sc.positivePercent}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Favorable responses</p>
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Neutral</p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {sc.neutralCount}{' '}
            <span className="text-sm font-medium text-slate-500">
              ({sc.neutralPercent}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Balanced or informational</p>
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Negative</p>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-700 tabular-nums">
            {sc.negativeCount}{' '}
            <span className="text-sm font-medium text-slate-500">
              ({sc.negativePercent}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Friction or issues reported</p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-xl border border-violet-100 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-950">
            Executive Summary
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {analysisResult.executiveSummary}
          </p>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-violet-100 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-950">
            Key Observations
          </h2>
          <ol className="mt-3 space-y-2.5 text-sm text-slate-700">
            {analysisResult.keyObservations.map((obs, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-violet-700 mt-0.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="leading-relaxed">{obs}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-violet-100 bg-white p-6">
          <h2 className="mb-4 font-display text-base font-semibold text-slate-950">
            Session Sentiment Breakdown
          </h2>
          <SentimentDistributionChart
            positive={sc.positiveCount}
            neutral={sc.neutralCount}
            negative={sc.negativeCount}
          />
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-6">
          <h2 className="mb-4 font-display text-base font-semibold text-slate-950">
            Common Themes Frequency
          </h2>
          <TopicsFrequencyChart topics={themeChartData} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-violet-100 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-950">
            Major Problems Identified
          </h2>
          {analysisResult.majorProblems.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No major problems were identified in this feedback batch.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {analysisResult.majorProblems.map((prob, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        prob.impact === 'High'
                          ? 'text-rose-700'
                          : prob.impact === 'Medium'
                            ? 'text-amber-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {prob.impact} Impact · {prob.affectedArea}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {prob.frequency} {prob.frequency === 1 ? 'mention' : 'mentions'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-800">{prob.problem}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-6">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-violet-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-950">
              Actionable Recommendations
            </h2>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {analysisResult.actionableRecommendations.map((rec, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-violet-800">
                    {rec.priority} Priority · {rec.targetArea}
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                  {rec.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {rec.description}
                </p>
                <p className="mt-1.5 text-xs text-emerald-700">
                  Expected impact: {rec.expectedImpact}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-violet-100 bg-white p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-semibold text-slate-950">
              Key Strengths
            </h2>
          </div>
          {analysisResult.positiveFeedback.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No positive highlights recorded in this batch.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {analysisResult.positiveFeedback.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-xs font-semibold text-emerald-700">
                    {item.topic}
                  </p>
                  <p className="mt-1 text-sm text-slate-900">“{item.quote}”</p>
                  <p className="mt-1 text-xs text-slate-600">{item.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-violet-100 bg-white p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle
              className="h-4 w-4 text-rose-600"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-semibold text-slate-950">
              Key Weaknesses
            </h2>
          </div>
          {analysisResult.negativeFeedback.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No negative weaknesses recorded in this batch.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {analysisResult.negativeFeedback.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-xs font-semibold text-rose-700 capitalize">
                    {item.severity} severity · {item.topic}
                  </p>
                  <p className="mt-1 text-sm text-slate-900">“{item.quote}”</p>
                  <p className="mt-1 text-xs text-slate-600">{item.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-violet-100 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-950">
            Topic & Theme Details
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {analysisResult.commonThemes.map((theme, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {theme.theme}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {theme.count} mentions · {theme.sentiment}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {theme.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-violet-100 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-950">
            Frequently Mentioned Keywords
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {analysisResult.frequentKeywords.map((kw, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-sm"
              >
                <span className="font-medium text-slate-800">{kw.keyword}</span>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {kw.count} · {kw.sentiment}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-violet-100 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950">
              Categorized Feedback Responses
            </h2>
            <p className="text-xs text-slate-500">
              Filter by sentiment classification or search extracted topics
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg bg-violet-100/70 p-1 gap-1">
              {(
                [
                  { id: 'all', label: `All (${sc.totalResponses})` },
                  { id: 'positive', label: `Positive (${sc.positiveCount})` },
                  { id: 'neutral', label: `Neutral (${sc.neutralCount})` },
                  { id: 'negative', label: `Negative (${sc.negativeCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSentimentFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    sentimentFilter === tab.id
                      ? 'bg-white text-violet-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search classified feedback"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter responses..."
                className="rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredResponses.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No feedback responses match your current filter.
            </p>
          ) : (
            filteredResponses.map((item) => (
              <div
                key={item.index}
                className="py-4 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1 pr-4">
                  <p className="text-sm text-slate-800 leading-relaxed">
                    <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                      #{item.index + 1}
                    </span>
                    {item.text}
                  </p>
                  {item.topics.length > 0 && (
                    <p className="text-xs text-slate-500">
                      Topics: {item.topics.join(' · ')}
                    </p>
                  )}
                </div>
                <div className="shrink-0 flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                  {item.sentiment === 'positive' && (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Positive
                    </span>
                  )}
                  {item.sentiment === 'neutral' && (
                    <span className="inline-flex items-center gap-1 text-amber-700">
                      <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Neutral
                    </span>
                  )}
                  {item.sentiment === 'negative' && (
                    <span className="inline-flex items-center gap-1 text-rose-700">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Negative
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
