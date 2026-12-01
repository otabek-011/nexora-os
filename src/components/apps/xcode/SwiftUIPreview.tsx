import React, { useState, useMemo } from 'react';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { useProjectStore } from '../../../stores/projectStore';
import { parseSwiftUIFile } from '../../../services/swiftui/swiftUIParser';
import { SwiftUIRenderer } from './SwiftUIRenderer';
import { 
  Smartphone, 
  RotateCw, 
  Sun, 
  Moon, 
  AlertTriangle,
  Info,
  CheckCircle2, 
  FileCode
} from 'lucide-react';

export const SwiftUIPreview: React.FC = () => {
  const { 
    activeFilePath: xcodeActivePath,
    previewDevice, 
    setPreviewDevice, 
    previewOrientation, 
    togglePreviewOrientation, 
    previewColorScheme, 
    togglePreviewColorScheme
  } = useXcodeStore();

  const nodes = useVFSStore((s) => s.nodes);
  const activeProject = useProjectStore((s) => s.activeProject);
  const projectActiveFilePath = useProjectStore((s) => s.activeFilePath);

  const activeFilePath = projectActiveFilePath || xcodeActivePath;

  // Target file: active file if it exists and is a Swift file, or default to ContentView.swift
  const projectFile = activeProject?.files?.find((f) => f.file_path === activeFilePath && f.file_name.endsWith('.swift'))
    || activeProject?.files?.find((f) => f.file_name === 'ContentView.swift');

  const swiftNode = (activeFilePath && activeFilePath.endsWith('.swift') && nodes[activeFilePath])
    ? nodes[activeFilePath]
    : nodes['/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift']
    || nodes['/Developer/Projects/SwiftPulse/Sources/SwiftPulse/ContentView.swift']
    || Object.values(nodes).find((n) => n.name === 'ContentView.swift');

  const targetSwiftPath = projectFile?.file_path || swiftNode?.path || activeFilePath || '/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift';
  const swiftCode = projectFile?.content || swiftNode?.content || '';

  // Parse Swift source code into AST
  const parseResult = useMemo(() => {
    return parseSwiftUIFile(swiftCode);
  }, [swiftCode]);

  // Interactive dynamic state values inside Preview
  const [localStateOverrides, setLocalStateOverrides] = useState<Record<string, any>>({});

  const mergedState = useMemo(() => {
    return { ...parseResult.stateVars, ...localStateOverrides };
  }, [parseResult.stateVars, localStateOverrides]);

  const handleStateChange = (varName: string, value: any) => {
    setLocalStateOverrides((prev) => ({ ...prev, [varName]: value }));
  };

  const isPortrait = previewOrientation === 'portrait';
  const isDark = previewColorScheme === 'dark';

  return (
    <div className="flex-1 h-full bg-[#16181d] flex flex-col overflow-hidden relative">
      {/* Canvas Top Bar */}
      <div className="h-9 px-3 bg-[#1e2029] border-b border-[#2a2e3d] flex items-center justify-between text-xs text-zinc-300 shrink-0">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-white flex items-center space-x-1.5">
            <Smartphone className="w-3.5 h-3.5 text-blue-400" />
            <span>Canvas</span>
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
            {targetSwiftPath.split('/').pop()}
          </span>
        </div>

        {/* Preview Device & Controls */}
        <div className="flex items-center space-x-2">
          <select
            value={previewDevice}
            onChange={(e) => setPreviewDevice(e.target.value)}
            className="bg-zinc-800 border border-white/10 rounded px-2 py-0.5 text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="iPhone 16 Pro">iPhone 16 Pro</option>
            <option value="iPhone 16 Pro Max">iPhone 16 Pro Max</option>
            <option value="iPad Pro 13-inch">iPad Pro 13-inch</option>
            <option value="Mac (Designed for iPad)">Mac</option>
          </select>

          {/* Orientation Toggle */}
          <button
            onClick={togglePreviewOrientation}
            className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
            title="Rotate Device"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Color Scheme Toggle */}
          <button
            onClick={togglePreviewColorScheme}
            className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
            title="Toggle Light/Dark Scheme"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Honest Disclaimer Banner (Task 3 Requirement) */}
      <div className="px-3 py-1 bg-amber-950/30 border-b border-amber-500/20 text-[10px] text-amber-300/80 flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <Info className="w-3 h-3 text-amber-400 shrink-0" />
          <span>Approximate preview (not real SwiftUI)</span>
        </div>
        <div className="flex items-center space-x-1 font-mono text-[9px] text-amber-400">
          <CheckCircle2 className="w-3 h-3" />
          <span>Live Sync</span>
        </div>
      </div>

      {/* Diagnostics Warning if any */}
      {parseResult.diagnostics.length > 0 && (
        <div className="px-3 py-1.5 bg-amber-950/40 border-b border-amber-500/30 text-[11px] text-amber-200 flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            {parseResult.diagnostics.map((diag, i) => (
              <div key={i}>{diag}</div>
            ))}
          </div>
        </div>
      )}

      {/* Canvas Viewport */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-6 bg-[radial-gradient(#252936_1px,transparent_1px)] [background-size:16px_16px]">
        {/* Hardware Bezel */}
        <div
          style={{
            width: isPortrait ? '320px' : '580px',
            height: isPortrait ? '620px' : '320px'
          }}
          className={`relative rounded-[44px] p-2.5 shadow-2xl transition-all duration-300 border-4 border-[#3a3f50] bg-black flex flex-col overflow-hidden ${
            isDark ? 'text-white' : 'text-zinc-900'
          }`}
        >
          {/* Dynamic Island */}
          <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-full z-30 flex items-center justify-between px-2 border border-white/10">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
          </div>

          {/* Status Bar */}
          <div className="h-7 px-4 flex items-center justify-between text-[10px] font-semibold text-white/90 z-20 shrink-0">
            <span>9:41</span>
            <div className="flex items-center space-x-1 text-[9px]">
              <span>5G</span>
              <div className="w-3.5 h-2 border border-white/60 rounded-xs p-0.5 flex items-center">
                <div className="w-full h-full bg-white rounded-2xs" />
              </div>
            </div>
          </div>

          {/* Live SwiftUI Render Container */}
          <div 
            className={`flex-1 rounded-[32px] overflow-y-auto overflow-x-hidden flex flex-col p-4 transition-colors select-none ${
              isDark ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-900'
            }`}
          >
            {parseResult.root ? (
              <SwiftUIRenderer
                element={parseResult.root}
                stateVars={mergedState}
                onStateChange={handleStateChange}
                isDark={isDark}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-zinc-500 space-y-2">
                <FileCode className="w-8 h-8 text-zinc-600" />
                <div className="text-xs font-semibold">No Preview Available</div>
                <p className="text-[10px]">Open a SwiftUI View with <code>var body: some View</code> to render live.</p>
              </div>
            )}
          </div>

          {/* Home Indicator Bar */}
          <div className="h-3 flex items-center justify-center shrink-0">
            <div className="w-24 h-1 rounded-full bg-white/40" />
          </div>
        </div>
      </div>
    </div>
  );
};
