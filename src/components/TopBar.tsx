import React from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { HorizonWatchLogo } from './HorizonWatchLogo';

export type AppView = 'chronicle' | 'telemetry' | 'dossier' | 'heptalogy';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  hasActiveSession: boolean;
  onResetSession: () => void;
  onExportChronicle: () => void;
  userDisplayName: string | null;
  authReady: boolean;
  isSigningIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  hasActiveSession,
  onResetSession,
  onExportChronicle,
  userDisplayName,
  authReady,
  isSigningIn,
  onSignIn,
  onSignOut,
}) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'chronicle', label: 'Chronicle' },
    { id: 'telemetry', label: 'Telemetry' },
    { id: 'dossier', label: 'Dossier' },
    { id: 'heptalogy', label: 'Heptalogy' },
  ];

  return (
    <header className="border-b border-slate-800/90 bg-[#07090E]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('chronicle')}
          className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-cyan-500/30 bg-[#0B0E17] p-1">
            <HorizonWatchLogo className="w-full h-full" />
          </span>
          <span>Horizon Watch</span>
        </button>

        {/* Desktop inline navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  isActive
                    ? 'border-cyan-400 text-slate-100'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {authReady && (
            userDisplayName ? (
              <div className="flex items-center gap-2.5 text-xs">
                <span className="hidden md:inline font-mono text-slate-300 max-w-[150px] truncate">
                  {userDisplayName}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 text-xs font-medium text-slate-300 bg-[#0B0E17] border border-slate-800 rounded-md hover:border-slate-600 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                disabled={isSigningIn}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium text-cyan-200 bg-[#0B0E17] border border-cyan-500/40 rounded-md hover:border-cyan-400 hover:bg-[#0E1522] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isSigningIn ? 'Signing In...' : 'Sign In'}</span>
              </button>
            )
          )}

          {hasActiveSession ? (
            <button
              type="button"
              onClick={onResetSession}
              className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 rounded-md hover:border-cyan-500/70 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              New Chronicle
            </button>
          ) : (
            <button
              type="button"
              onClick={onExportChronicle}
              disabled={!hasActiveSession}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-medium text-slate-400 bg-slate-900/50 border border-slate-800 rounded-md opacity-50 cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Setup Active
            </button>
          )}
        </div>
      </div>

      {/* Tablet & Mobile secondary ribbon navigation */}
      <nav
        className="lg:hidden border-t border-slate-800/70 bg-[#0A0D14]"
        aria-label="Mobile and tablet navigation"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between sm:justify-start sm:gap-8 px-4 sm:px-6">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  isActive
                    ? 'border-cyan-400 text-slate-100'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
