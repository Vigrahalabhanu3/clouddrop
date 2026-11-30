import { Cloud, RefreshCw, Settings, ShieldCheck, Globe, AlertTriangle } from 'lucide-react';
import type { HealthStatus } from '../types/clouddrop';

interface HeaderProps {
  health: HealthStatus;
  loadingAssets: boolean;
  onRefresh: () => void;
  onOpenSetup: () => void;
}

export function Header({ health, loadingAssets, onRefresh, onOpenSetup }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3 py-3 sm:px-6 sm:py-3.5">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 shadow-lg shadow-sky-500/20 sm:h-10 sm:w-10">
            <Cloud className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
              CloudDrop
            </h1>
            <p className="hidden text-xs text-slate-400 sm:block">
              Cloudinary + Cloudflare Pages
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {health.mode === 'signed' && (
            <span className="inline-flex max-w-[165px] items-center gap-1.5 truncate rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 sm:max-w-none sm:px-3 sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Signed ({health.cloudName})</span>
            </span>
          )}
          {health.mode === 'unsigned' && (
            <span className="inline-flex max-w-[165px] items-center gap-1.5 truncate rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300 sm:max-w-none sm:px-3 sm:text-xs">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Unsigned ({health.cloudName})</span>
            </span>
          )}
          {health.mode === 'unconfigured' && (
            <button
              type="button"
              onClick={onOpenSetup}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 transition hover:bg-amber-500/20 sm:px-3 sm:text-xs"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Setup Required
            </button>
          )}

          {health.mode === 'signed' && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loadingAssets}
              title="Refresh assets from Cloudinary"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-800 disabled:opacity-50 sm:px-3"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingAssets ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSetup}
            title="Configure Cloudinary"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-800 sm:px-3"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Configure</span>
          </button>
        </div>
      </div>
    </header>
  );
}
