import React, { useState } from 'react';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { useBuildHostStore } from '../../../stores/buildHostStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { useProjectStore } from '../../../stores/projectStore';
import { 
  Play, 
  Square, 
  Hammer, 
  ChevronDown, 
  ChevronLeft,
  Smartphone, 
  CheckCircle2, 
  AlertCircle, 
  Sliders, 
  Sidebar, 
  Layout, 
  Plus, 
  Terminal,
  Download,
  X,
  ExternalLink
} from 'lucide-react';

export const BuildStatusToolbar: React.FC = () => {
  const { 
    activeScheme, 
    setActiveScheme, 
    schemes, 
    isNavigatorOpen, 
    toggleNavigator, 
    isInspectorOpen, 
    toggleInspector,
    toggleLibrary,
    isConsoleOpen,
    toggleConsole,
    previewMode,
    setPreviewMode
  } = useXcodeStore();

  const {
    activeProject,
    setDashboardOpen,
    exportProjectZip,
    openTab
  } = useProjectStore();

  const { 
    host, 
    activeJob, 
    selectedDestination, 
    setSelectedDestination, 
    startBuildJob, 
    cancelBuildJob,
    setSelectedDiagnostic,
    initHostConnection
  } = useBuildHostStore();

  const { nodes } = useVFSStore();
  const [isLogsDrawerOpen, setIsLogsDrawerOpen] = useState(false);

  React.useEffect(() => {
    initHostConnection();
  }, [initHostConnection]);

  const isBuilding = activeJob?.status === 'compiling' || activeJob?.status === 'queued' || activeJob?.status === 'preparing' || activeJob?.status === 'signing';

  const handleRun = async () => {
    // Collect genuine project files from active project or fallback to VFS
    const projectFiles = activeProject?.files && activeProject.files.length > 0
      ? activeProject.files.map(f => ({ path: f.file_path, content: f.content }))
      : Object.values(nodes)
          .filter((n) => n.type === 'file' && n.content)
          .map((n) => ({ path: n.path, content: n.content! }));

    setIsLogsDrawerOpen(true);
    await startBuildJob({
      projectId: activeProject?.id || 'prj_default',
      projectName: activeProject?.name || 'SwiftPulse',
      scheme: activeScheme,
      configuration: 'Debug',
      destination: selectedDestination,
      files: projectFiles
    });
  };

  const handleStop = () => {
    if (activeJob) {
      cancelBuildJob(activeJob.id);
    }
  };

  const handleDiagnosticClick = (diag: any) => {
    // Open file tab in editor and select diagnostic
    const matchedFile = activeProject?.files?.find(f => f.file_name === diag.file || f.file_path.endsWith(diag.file));
    if (matchedFile) {
      openTab(matchedFile.file_path);
    } else {
      openTab('/' + diag.file);
    }
    setSelectedDiagnostic(diag);
  };

  return (
    <>
      <div className="h-10 px-3 bg-[#1e2029] border-b border-[#2a2e3d] flex items-center justify-between text-xs text-white shrink-0">
        {/* Left: Run / Stop & Scheme Selector */}
        <div className="flex items-center space-x-2">
          {/* Back to Project Dashboard Button */}
          <button
            onClick={() => setDashboardOpen(true)}
            className="py-1 px-2 rounded-md bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white flex items-center space-x-1 transition-colors text-[11px] font-semibold"
            title="Return to Project Dashboard"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-blue-400" />
            <span>Projects</span>
          </button>

          {/* Run / Build Button */}
          <button
            onClick={isBuilding ? handleStop : handleRun}
            className={`p-1.5 rounded flex items-center justify-center transition-colors ${
              isBuilding 
                ? 'bg-amber-600/30 text-amber-300 hover:bg-amber-600/50' 
                : 'hover:bg-white/10 text-emerald-400'
            }`}
            title={isBuilding ? 'Stop Build' : 'Build and Run (⌘R)'}
          >
            {isBuilding ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>

          {/* Scheme & Destination Selector Capsule */}
          <div className="flex items-center bg-black/40 border border-white/10 rounded-md px-2 py-1 space-x-2 hover:border-white/20 cursor-pointer">
            <Hammer className="w-3.5 h-3.5 text-blue-400" />
            
            <select
              value={activeScheme}
              onChange={(e) => setActiveScheme(e.target.value)}
              className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
            >
              {schemes.map((s) => (
                <option key={s.name} value={s.name} className="bg-zinc-800 text-white">
                  {s.name}
                </option>
              ))}
            </select>

            <span className="text-zinc-500">›</span>

            <select
              value={selectedDestination}
              onChange={(e) => setSelectedDestination(e.target.value)}
              className="bg-transparent text-zinc-300 focus:outline-none cursor-pointer"
            >
              <option value="iPhone 16 Pro" className="bg-zinc-800 text-white">iPhone 16 Pro (iOS 18.1)</option>
              <option value="iPhone 16 Pro Max" className="bg-zinc-800 text-white">iPhone 16 Pro Max</option>
              <option value="iPad Pro 13-inch" className="bg-zinc-800 text-white">iPad Pro 13-inch (M4)</option>
              <option value="Any iOS Device (arm64)" className="bg-zinc-800 text-white">Any iOS Device (arm64)</option>
            </select>
          </div>
        </div>

        {/* Center: Live Status Capsule with GitHub Run Link */}
        <div className="flex items-center space-x-2">
          <div 
            onClick={() => setIsLogsDrawerOpen(true)}
            className="flex items-center space-x-2 px-3 py-1 bg-black/50 border border-white/10 rounded-md cursor-pointer hover:border-white/20 transition-all max-w-sm truncate"
            title="Click to view build logs and compiler diagnostics"
          >
            {activeJob?.status === 'queued' ? (
              <>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-xs text-amber-300 font-medium">Queued</span>
              </>
            ) : isBuilding ? (
              <>
                <div className="w-3 h-3 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
                <span className="text-xs text-blue-300 font-medium truncate">
                  Running (Apple Silicon)
                </span>
              </>
            ) : activeJob?.status === 'succeeded' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-xs text-emerald-300 font-medium">Build Succeeded</span>
              </>
            ) : activeJob?.status === 'failed' ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span className="text-xs text-red-300 font-medium truncate">Build Failed</span>
              </>
            ) : (
              <span className="text-xs text-zinc-400">
                Ready | GitHub Actions (macos-latest)
              </span>
            )}
          </div>

          {activeJob?.runUrl && (
            <a
              href={activeJob.runUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center space-x-1 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20 hover:border-blue-500/40 transition-colors"
              title="Open GitHub Actions run log"
            >
              <span>Run Log</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Right: Layout & View Toggles */}
        <div className="flex items-center space-x-1">
          {/* Preview Mode Switcher */}
          <div className="flex bg-black/40 border border-white/10 rounded p-0.5 mr-2">
            <button
              onClick={() => setPreviewMode('browser')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                previewMode === 'browser' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Browser Preview
            </button>
            <button
              onClick={() => setPreviewMode('native_remote')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                previewMode === 'native_remote' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Native Remote
            </button>
          </div>

          {/* Export ZIP Button */}
          {activeProject && (
            <button
              onClick={() => exportProjectZip(activeProject.id)}
              className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-emerald-400 transition-colors"
              title={`Export "${activeProject.name}" as ZIP`}
            >
              <Download className="w-4 h-4 text-emerald-400" />
            </button>
          )}

          {/* Component Library Button */}
          <button
            onClick={() => toggleLibrary()}
            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
            title="SwiftUI Component Library (+)"
          >
            <Plus className="w-4 h-4 text-blue-400" />
          </button>

          {/* Toggle Left Navigator */}
          <button
            onClick={() => toggleNavigator()}
            className={`p-1.5 rounded transition-colors ${
              isNavigatorOpen ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Toggle Project Navigator"
          >
            <Sidebar className="w-4 h-4" />
          </button>

          {/* Toggle Right Inspector */}
          <button
            onClick={() => toggleInspector()}
            className={`p-1.5 rounded transition-colors ${
              isInspectorOpen ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Toggle Inspector"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {/* Toggle Logs / Terminal */}
          <button
            onClick={() => setIsLogsDrawerOpen(!isLogsDrawerOpen)}
            className={`p-1.5 rounded transition-colors ${
              isLogsDrawerOpen ? 'bg-zinc-800 text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Toggle Build Logs Drawer"
          >
            <Terminal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Build Logs & Artifacts Drawer */}
      {isLogsDrawerOpen && (
        <div className="h-56 bg-[#16181e] border-t border-[#2a2e3d] flex flex-col z-40 select-text">
          {/* Drawer Bar */}
          <div className="h-8 px-3 bg-[#1e2029] border-b border-[#2a2e3d] flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center space-x-2">
              <Terminal className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-semibold text-white">xcodebuild Output Stream</span>
              {activeJob && (
                <span className="text-[10px] text-zinc-500 font-mono">Job: {activeJob.id}</span>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {activeJob?.artifactPath && (
                <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-[10px] font-mono text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span className="text-zinc-400 font-sans">Artifact:</span>
                  <span className="truncate max-w-[280px]" title={activeJob.artifactPath}>{activeJob.artifactPath}</span>
                </div>
              )}

              <button
                onClick={() => setIsLogsDrawerOpen(false)}
                className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Logs Viewport with Clickable Compiler Diagnostics */}
          <div className="flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed space-y-1">
            {activeJob?.logs && activeJob.logs.length > 0 ? (
              activeJob.logs.map((log) => {
                const match = log.message.match(/^(?:.*?\/)?([^/:]+):(\d+):(\d+):\s*(error|warning|note):\s*(.*)$/);
                const isDiagnostic = !!match;

                return (
                  <div
                    key={log.id}
                    onClick={() => {
                      if (match) {
                        handleDiagnosticClick({
                          file: match[1],
                          line: parseInt(match[2], 10),
                          col: parseInt(match[3], 10),
                          severity: match[4],
                          message: match[5]
                        });
                      }
                    }}
                    className={`flex items-start space-x-2 ${
                      isDiagnostic
                        ? 'cursor-pointer hover:bg-red-900/30 border border-red-500/40 rounded p-1 text-red-300 transition-colors'
                        : log.type === 'error'
                        ? 'text-red-400 font-bold bg-red-950/20 p-1 rounded'
                        : log.type === 'success'
                        ? 'text-emerald-400 font-bold'
                        : log.type === 'info'
                        ? 'text-blue-400'
                        : log.type === 'warning'
                        ? 'text-amber-400'
                        : 'text-zinc-300'
                    }`}
                    title={isDiagnostic ? `Click to navigate to ${match[1]}:${match[2]}` : undefined}
                  >
                    <span className="text-zinc-600 text-[9px] shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    {isDiagnostic && (
                      <span className="px-1 py-0.2 rounded bg-red-800 text-white text-[9px] font-sans font-bold uppercase shrink-0">
                        {match[1]}:{match[2]}
                      </span>
                    )}
                    <span>{log.message}</span>
                  </div>
                );
              })
            ) : (
              <div className="text-zinc-500 italic">No active build logs. Click Run (▶) to build with genuine Apple toolchain.</div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
