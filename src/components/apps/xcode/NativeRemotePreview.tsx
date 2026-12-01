import React from 'react';
import { useBuildHostStore } from '../../../stores/buildHostStore';
import { 
  Server, 
  ExternalLink, 
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Play
} from 'lucide-react';

export const NativeRemotePreview: React.FC = () => {
  const { host, activeJob, startBuildJob, selectedDestination } = useBuildHostStore();

  const isBuilding = activeJob?.status === 'compiling' || activeJob?.status === 'queued';
  const hasScreenshot = !!activeJob?.screenshotUrl;

  return (
    <div className="flex-1 h-full bg-[#111317] flex flex-col overflow-hidden relative">
      {/* Remote Status Header */}
      <div className="h-9 px-3 bg-[#1a1d24] border-b border-[#2a2e3d] flex items-center justify-between text-xs text-zinc-300 shrink-0">
        <div className="flex items-center space-x-2">
          <Server className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-semibold text-white">Native Remote Preview (iOS Simulator)</span>
        </div>

        <div className="flex items-center space-x-2">
          {hasScreenshot ? (
            <span className="flex items-center space-x-1.5 text-[11px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Real iOS Simulator screenshot (GitHub runner)</span>
            </span>
          ) : isBuilding ? (
            <span className="flex items-center space-x-1.5 text-[11px] text-blue-400 font-medium bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
              <div className="w-2.5 h-2.5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
              <span>Running on Apple Silicon...</span>
            </span>
          ) : (
            <span className="text-[11px] text-zinc-400 font-mono">
              GitHub Actions (macos-latest)
            </span>
          )}

          {activeJob?.runUrl && (
            <a
              href={activeJob.runUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-[11px] bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 hover:border-blue-500/30"
              title="Open GitHub Actions run"
            >
              <span>Run Log</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[radial-gradient(#1e222d_1px,transparent_1px)] [background-size:16px_16px] overflow-auto">
        <div className="relative rounded-[48px] p-3 shadow-2xl border-4 border-zinc-700 bg-black flex flex-col w-[340px] h-[660px] overflow-hidden shrink-0">
          {/* Dynamic Island */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-30 flex items-center justify-between px-2.5 border border-white/5">
            <div className="w-2 h-2 rounded-full bg-emerald-500/80" />
            <div className="w-2 h-2 rounded-full bg-amber-500/60" />
          </div>

          {/* Screen Container */}
          <div className="flex-1 rounded-[38px] bg-zinc-950 flex flex-col overflow-hidden relative">
            {hasScreenshot ? (
              // Real Simulator Screenshot
              <div className="flex-1 relative flex flex-col bg-black">
                <img
                  src={activeJob!.screenshotUrl!}
                  alt="Real iOS Simulator Screenshot"
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-black/80 backdrop-blur-md border border-white/10 p-2 rounded-xl text-center">
                  <div className="text-[10px] font-semibold text-emerald-400">
                    Real iOS Simulator screenshot (GitHub runner)
                  </div>
                  <div className="text-[9px] text-zinc-400">
                    Captured from genuine iOS Simulator on Apple Silicon
                  </div>
                </div>
              </div>
            ) : isBuilding ? (
              // Building state
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin mb-2" />
                <div className="text-sm font-semibold text-white">Compiling Swift on macOS Runner</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Executing xcodebuild for iOS Simulator, booting simulator device, and capturing real screenshot.
                </p>
                {activeJob?.runUrl && (
                  <a
                    href={activeJob.runUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 text-xs text-blue-400 hover:underline pt-2"
                  >
                    <span>View Live GitHub Workflow</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ) : activeJob?.status === 'failed' ? (
              // Build Failed State
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-1">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div className="text-sm font-bold text-red-400">Build Failed</div>
                <p className="text-xs text-zinc-300 max-w-[240px]">
                  {activeJob.error || 'Compiler error detected. Inspect logs or diagnostics drawer.'}
                </p>
                {activeJob.runUrl && (
                  <a
                    href={activeJob.runUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 text-xs text-blue-400 hover:underline"
                  >
                    <span>Open GitHub Run Failure Log</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ) : (
              // Standby State
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                  <Smartphone className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white mb-1">Real iOS Simulator</div>
                  <p className="text-xs text-zinc-400 max-w-[240px]">
                    Click <strong>Run (⌘R)</strong> to compile with genuine Apple toolchain on GitHub Actions and view the real simulator screenshot.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Home Indicator */}
          <div className="h-4 flex items-center justify-center shrink-0">
            <div className="w-28 h-1 rounded-full bg-white/40" />
          </div>
        </div>
      </div>
    </div>
  );
};
