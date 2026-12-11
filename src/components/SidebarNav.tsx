'use client';

import {
  BarChart3,
  FileSpreadsheet,
  History,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquarePlus,
  X,
} from 'lucide-react';
import { useAuth } from './AuthContext.tsx';

export type WorkspaceTab =
  | 'dashboard'
  | 'input'
  | 'results'
  | 'history'
  | 'reports';

interface SidebarNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  sessionCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'input', label: 'Feedback Input', icon: MessageSquarePlus },
  { id: 'results', label: 'Analysis Results', icon: BarChart3 },
  { id: 'history', label: 'History', icon: History },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
];

export function SidebarNav({
  activeTab,
  onSelectTab,
  sessionCount,
  mobileOpen,
  onCloseMobile,
}: SidebarNavProps) {
  const { user, authReady, signingIn, authError, signIn, signOut } = useAuth();

  const handleSelect = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#F5F2FF] border-r border-violet-200/70 px-3.5 py-6">
      <div>
        <div className="flex items-center justify-between px-1 pb-6 border-b border-violet-200/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-700 text-white">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-slate-900 whitespace-nowrap">
                Feedback Summarizer
              </p>
              <p className="text-xs text-slate-500 whitespace-nowrap">
                Feedback Intelligence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-violet-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-violet-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="mt-6 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-violet-700 ${
                  isActive
                    ? 'bg-violet-700 text-white'
                    : 'text-slate-700 hover:bg-violet-100/80 hover:text-slate-950'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'history' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-violet-100' : 'text-slate-500'
                    }`}
                  >
                    {sessionCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-violet-200/70">
        {authError && (
          <p className="mb-2 text-xs text-rose-700 px-2">{authError}</p>
        )}

        {!authReady ? (
          <div className="h-10 rounded-lg bg-violet-100/70 animate-pulse" />
        ) : user ? (
          <div className="space-y-2.5 px-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-900 truncate">
                {user.displayName || 'Workspace User'}
              </p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-violet-50 hover:text-slate-950 transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2 px-1">
            <p className="text-xs text-slate-600 leading-relaxed">
              Sign in with Google to persist analysis history in PostgreSQL.
            </p>
            <button
              type="button"
              onClick={signIn}
              disabled={signingIn}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-800 hover:bg-violet-50 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-[272px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            aria-label="Dismiss menu backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-xs"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
