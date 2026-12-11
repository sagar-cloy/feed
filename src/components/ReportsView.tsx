'use client';

import { Download, FileText } from 'lucide-react';
import {
  downloadCsvReport,
  downloadPdfReport,
} from '@/src/lib/exporters.ts';
import type { AnalysisSessionRecord } from '@/src/types/feedback.ts';

interface ReportsViewProps {
  sessions: AnalysisSessionRecord[];
  activeSession: AnalysisSessionRecord;
  onSelectSession: (session: AnalysisSessionRecord) => void;
}

export function ReportsView({
  sessions,
  activeSession,
  onSelectSession,
}: ReportsViewProps) {
  const sc = activeSession.analysisResult.sentimentClassification;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 text-balance">
          Reports & Exports
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Download structured PDF executive briefs or raw categorized CSV files
          for any analyzed feedback session.
        </p>
      </div>

      <section className="rounded-xl border border-violet-100 bg-white p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <label
              htmlFor="report-session-select"
              className="block text-xs font-semibold text-slate-500 uppercase tracking-wide"
            >
              Selected Session for Export
            </label>
            <select
              id="report-session-select"
              value={activeSession.id}
              onChange={(e) => {
                const found = sessions.find((s) => s.id === e.target.value);
                if (found) onSelectSession(found);
              }}
              className="mt-1.5 w-full sm:w-80 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-violet-600 focus:outline-none"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.totalResponses} responses)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => downloadCsvReport(activeSession)}
              className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-violet-50 transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV Dataset</span>
            </button>

            <button
              type="button"
              onClick={() => downloadPdfReport(activeSession)}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-800 transition-colors whitespace-nowrap"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Generate PDF Report</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-950">
              {activeSession.title}
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {sc.overall} · +{sc.positiveCount} / ~{sc.neutralCount} / -
              {sc.negativeCount}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            {activeSession.analysisResult.executiveSummary}
          </p>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 pt-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Included Observations ({activeSession.analysisResult.keyObservations.length})
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {activeSession.analysisResult.keyObservations.map((obs, idx) => (
                  <li key={idx}>• {obs}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Included Recommendations (
                {activeSession.analysisResult.actionableRecommendations.length})
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {activeSession.analysisResult.actionableRecommendations.map(
                  (rec, idx) => (
                    <li key={idx}>
                      • <strong className="font-semibold">{rec.title}</strong> (
                      {rec.priority})
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
