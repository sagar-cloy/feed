'use client';

import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { AnalysisSessionRecord } from '@/src/types/feedback.ts';

interface HistoryViewProps {
  sessions: AnalysisSessionRecord[];
  activeSessionId: string;
  loadingHistory: boolean;
  onSelectAndOpen: (session: AnalysisSessionRecord) => void;
  onDeleteSession: (session: AnalysisSessionRecord) => Promise<void>;
  onStartNewAnalysis: () => void;
}

export function HistoryView({
  sessions,
  activeSessionId,
  loadingHistory,
  onSelectAndOpen,
  onDeleteSession,
  onStartNewAnalysis,
}: HistoryViewProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = async (session: AnalysisSessionRecord) => {
    setDeleteError(null);
    setDeletingId(session.id);
    try {
      await onDeleteSession(session);
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete session.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 text-balance">
            Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review past feedback analysis runs, response counts, and sentiment
            breakdowns.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewAnalysis}
          className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800 transition-colors whitespace-nowrap self-start"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Analysis</span>
        </button>
      </div>

      {deleteError && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {deleteError}
        </p>
      )}

      {loadingHistory ? (
        <div className="rounded-xl border border-violet-100 bg-white p-8 text-center text-sm text-slate-500">
          Loading saved analysis sessions...
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-violet-100 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-800">
            No saved analysis sessions yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Run a new feedback analysis to populate your history timeline.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-violet-100 bg-white overflow-hidden">
          {sessions.map((session) => {
            const isCurrent = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-violet-50/30 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      {new Date(session.createdAt).toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{session.sourceType.toUpperCase()}</span>
                    {isCurrent && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-violet-700">
                          Active view
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-base font-semibold text-slate-950 truncate">
                    {session.title}
                  </h2>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {session.analysisResult.executiveSummary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {session.totalResponses} responses · {session.overallSentiment}
                    </p>
                    <p className="mt-0.5 font-mono text-xs tabular-nums">
                      <span className="text-emerald-700">
                        +{session.positiveCount}
                      </span>
                      <span className="text-slate-300"> / </span>
                      <span className="text-amber-700">
                        ~{session.neutralCount}
                      </span>
                      <span className="text-slate-300"> / </span>
                      <span className="text-rose-700">
                        -{session.negativeCount}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectAndOpen(session)}
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-800 hover:bg-violet-50 transition-colors whitespace-nowrap"
                    >
                      <span>Open Results</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {sessions.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Delete ${session.title}`}
                        disabled={deletingId === session.id}
                        onClick={() => void handleDelete(session)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-200 hover:text-rose-700 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
