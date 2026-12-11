'use client';

import { Menu, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { createInitialDemoSession } from '@/src/data/sample-datasets.ts';
import type {
  AnalysisSessionRecord,
  FeedbackSourceType,
} from '@/src/types/feedback.ts';
import { AnalysisResultsView } from './AnalysisResultsView.tsx';
import { AuthProvider, useAuth } from './AuthContext.tsx';
import { DashboardView } from './DashboardView.tsx';
import { FeedbackInputView } from './FeedbackInputView.tsx';
import { HistoryView } from './HistoryView.tsx';
import { ReportsView } from './ReportsView.tsx';
import { SidebarNav, type WorkspaceTab } from './SidebarNav.tsx';

const TAB_TITLES: Record<WorkspaceTab, string> = {
  dashboard: 'Dashboard',
  input: 'Feedback Input',
  results: 'Analysis Results',
  history: 'History',
  reports: 'Reports & Export',
};

function WorkspaceShell() {
  const { user, authReady, authenticatedFetch } = useAuth();
  const [sessions, setSessions] = useState<AnalysisSessionRecord[]>(() => [
    createInitialDemoSession(),
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string>(
    () => createInitialDemoSession().id,
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;

    const syncHistory = async () => {
      try {
        const res = await authenticatedFetch('/api/analyses');
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          sessions?: AnalysisSessionRecord[];
        };
        const cloudSessions = data.sessions ?? [];
        if (!cancelled && cloudSessions.length > 0) {
          setSessions((prev) => {
            const localOnly = prev.filter(
              (s) => !s.persistedInDb && s.id !== 'sample-saas-onboarding',
            );
            return [...cloudSessions, ...localOnly];
          });
          setActiveSessionId(cloudSessions[0].id);
        }
      } catch (err) {
        console.error('Failed to sync saved sessions:', err);
      }
    };

    void syncHistory();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, authenticatedFetch]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0];

  const handleRunAnalysis = async (params: {
    title: string;
    responses: string[];
    sourceType: FeedbackSourceType;
  }) => {
    setApiError(null);
    setIsAnalyzing(true);
    try {
      const res = user
        ? await authenticatedFetch('/api/analyze', {
            method: 'POST',
            body: JSON.stringify(params),
          })
        : await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
          });

      const payload = (await res.json()) as {
        session?: AnalysisSessionRecord;
        error?: string;
      };

      if (!res.ok || !payload.session) {
        throw new Error(payload.error || 'Failed to analyze feedback.');
      }

      const nextSession = payload.session;
      setSessions((prev) => [nextSession, ...prev]);
      setActiveSessionId(nextSession.id);
      setActiveTab('results');
    } catch (err: unknown) {
      setApiError(
        err instanceof Error ? err.message : 'Unexpected analysis error.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteSession = async (target: AnalysisSessionRecord) => {
    if (target.persistedInDb && user) {
      const res = await authenticatedFetch(`/api/analyses/${target.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errData = (await res.json()) as { error?: string };
        throw new Error(errData.error || 'Failed to delete session.');
      }
    }

    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== target.id);
      if (remaining.length === 0) {
        const fallback = createInitialDemoSession();
        setActiveSessionId(fallback.id);
        return [fallback];
      }
      if (activeSessionId === target.id) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  return (
    <div className="min-h-screen flex bg-[#FAF9FE] text-slate-900">
      <SidebarNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        sessionCount={sessions.length}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-violet-200/70 bg-white/95 backdrop-blur-xs px-4 sm:px-8 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-violet-50 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-violet-700"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-medium text-slate-500 hidden sm:inline whitespace-nowrap">
                Feedback Summarizer
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-slate-900 truncate">
                {TAB_TITLES[activeTab]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setApiError(null);
                setActiveTab('input');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-800 transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Analysis</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'dashboard' && (
                <DashboardView
                  sessions={sessions}
                  activeSession={activeSession}
                  onSelectSession={(s) => setActiveSessionId(s.id)}
                  onStartNewAnalysis={() => setActiveTab('input')}
                  onViewResults={() => setActiveTab('results')}
                  onViewHistory={() => setActiveTab('history')}
                />
              )}

              {activeTab === 'input' && (
                <FeedbackInputView
                  isAnalyzing={isAnalyzing}
                  apiError={apiError}
                  onRunAnalysis={handleRunAnalysis}
                />
              )}

              {activeTab === 'results' && (
                <AnalysisResultsView
                  session={activeSession}
                  sessions={sessions}
                  onSelectSession={(s) => setActiveSessionId(s.id)}
                />
              )}

              {activeTab === 'history' && (
                <HistoryView
                  sessions={sessions}
                  activeSessionId={activeSession.id}
                  loadingHistory={false}
                  onSelectAndOpen={(s) => {
                    setActiveSessionId(s.id);
                    setActiveTab('results');
                  }}
                  onDeleteSession={handleDeleteSession}
                  onStartNewAnalysis={() => setActiveTab('input')}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  sessions={sessions}
                  activeSession={activeSession}
                  onSelectSession={(s) => setActiveSessionId(s.id)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export function FeedbackWorkspace() {
  return (
    <AuthProvider>
      <WorkspaceShell />
    </AuthProvider>
  );
}
