import React, { useState, useMemo } from 'react';
import { useBuildHostStore } from '../../../stores/buildHostStore';
import { useWindowStore } from '../../../stores/windowStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { parseSwiftUIFile } from '../../../services/swiftui/swiftUIParser';
import { SwiftUIRenderer } from '../xcode/SwiftUIRenderer';
import { 
  Smartphone, 
  RotateCw, 
  Camera, 
  Power, 
  Server, 
  Info, 
  ZoomIn, 
  ZoomOut, 
  SplitSquareVertical, 
  Tablet,
  CheckCircle2,
  FileCode,
  ExternalLink
} from 'lucide-react';

export const SimulatorApp: React.FC = () => {
  const { host, activeJob } = useBuildHostStore();
  const { tileWindow, windows } = useWindowStore();
  const isConnected = host.status === 'connected';

  // Find simulator window id
  const simWin = windows.find((w) => w.appId === 'simulator');

  const [deviceModel, setDeviceModel] = useState<'iphone16pro' | 'iphone16promax' | 'ipadpro'>('iphone16pro');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [zoomLevel, setZoomLevel] = useState<number>(0.75);
  const [isPoweredOn, setIsPoweredOn] = useState(true);
  const [screenshotTaken, setScreenshotTaken] = useState(false);

  // Live VFS binding to ContentView.swift (handles exact path or VFS lookup)
  const nodes = useVFSStore((s) => s.nodes);
  const contentViewNode = nodes['/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift']
    || nodes['/Developer/Projects/SwiftPulse/Sources/SwiftPulse/ContentView.swift']
    || Object.values(nodes).find((n) => n.name === 'ContentView.swift');
  const swiftCode = contentViewNode?.content || '';

  // Parse Swift source code live
  const parseResult = useMemo(() => {
    return parseSwiftUIFile(swiftCode);
  }, [swiftCode]);

  const [localStateOverrides, setLocalStateOverrides] = useState<Record<string, any>>({});
  const mergedState = useMemo(() => {
    return { ...parseResult.stateVars, ...localStateOverrides };
  }, [parseResult.stateVars, localStateOverrides]);

  const handleStateChange = (varName: string, value: any) => {
    setLocalStateOverrides((prev) => ({ ...prev, [varName]: value }));
  };

  const isPortrait = orientation === 'portrait';
  const isTablet = deviceModel === 'ipadpro';

  const handleScreenshot = () => {
    setScreenshotTaken(true);
    setTimeout(() => setScreenshotTaken(false), 1200);
  };

  const getDeviceDimensions = () => {
    if (isTablet) {
      return isPortrait ? { width: 460, height: 580 } : { width: 580, height: 460 };
    }
    if (deviceModel === 'iphone16promax') {
      return isPortrait ? { width: 310, height: 590 } : { width: 590, height: 310 };
    }
    // iPhone 16 Pro - Sleek, compact viewport
    return isPortrait ? { width: 280, height: 550 } : { width: 550, height: 280 };
  };

  const dims = getDeviceDimensions();

  return (
    <div className="flex-1 h-full flex flex-col bg-[#121316] text-white text-xs select-none overflow-hidden relative font-sans">
      {/* Top Controls Bar */}
      <div className="h-9 px-3 bg-[#1c1d22] border-b border-[#2a2e3d] flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          {isTablet ? <Tablet className="w-3.5 h-3.5 text-blue-400" /> : <Smartphone className="w-3.5 h-3.5 text-blue-400" />}
          <span className="font-semibold text-white">Simulator</span>
          
          <select
            value={deviceModel}
            onChange={(e) => setDeviceModel(e.target.value as any)}
            className="bg-zinc-800 border border-white/10 rounded px-2 py-0.5 text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="iphone16pro">iPhone 16 Pro (iOS 18.1)</option>
            <option value="iphone16promax">iPhone 16 Pro Max</option>
            <option value="ipadpro">iPad Pro 13-inch (M4)</option>
          </select>
        </div>

        {/* Viewport Zoom & Tiling Controls */}
        <div className="flex items-center space-x-2">
          {/* Zoom Selector */}
          <div className="flex items-center space-x-1 bg-black/40 border border-white/10 rounded px-1.5 py-0.5">
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}
              className="hover:text-white text-zinc-400 p-0.5"
              title="Zoom Out"
            >
              <ZoomOut className="w-3 h-3" />
            </button>
            <span className="font-mono text-[10px] w-8 text-center text-zinc-300">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(1.2, +(z + 0.15).toFixed(2)))}
              className="hover:text-white text-zinc-400 p-0.5"
              title="Zoom In"
            >
              <ZoomIn className="w-3 h-3" />
            </button>
          </div>

          {/* Quick Tile Right Button */}
          {simWin && (
            <button
              onClick={() => tileWindow(simWin.id, 'right')}
              className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white flex items-center space-x-1 text-[11px]"
              title="Tile Simulator to Right Half"
            >
              <SplitSquareVertical className="w-3.5 h-3.5 text-blue-400" />
              <span>Tile Right</span>
            </button>
          )}

          {/* Rotate Button */}
          <button
            onClick={() => setOrientation(isPortrait ? 'landscape' : 'portrait')}
            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
            title="Rotate Device"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Screenshot Button */}
          <button
            onClick={handleScreenshot}
            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
            title="Take Screenshot"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Power Button */}
          <button
            onClick={() => setIsPoweredOn(!isPoweredOn)}
            className={`p-1.5 rounded transition-colors ${
              isPoweredOn ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-emerald-500/20 text-emerald-400'
            }`}
            title={isPoweredOn ? 'Power Off' : 'Power On'}
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sub-header Host Streaming Status */}
      <div className={`h-6 px-3 border-b flex items-center justify-between text-[10px] shrink-0 ${
        activeJob?.screenshotUrl 
          ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-300' 
          : 'bg-zinc-900 border-white/5 text-zinc-400'
      }`}>
        <div className="flex items-center space-x-1.5 truncate">
          <Info className="w-3 h-3 text-blue-400 shrink-0" />
          {activeJob?.screenshotUrl ? (
            <span className="font-semibold text-emerald-400">Real iOS Simulator screenshot (GitHub runner)</span>
          ) : activeJob?.status === 'compiling' ? (
            <span className="text-blue-300 animate-pulse">Running Xcode build on GitHub Actions (macos-latest)...</span>
          ) : activeJob?.status === 'failed' ? (
            <span className="text-red-400">Build Failed on macOS runner — check diagnostics</span>
          ) : (
            <span>Approximate preview (not real SwiftUI) — Run on GitHub Actions for real screenshot</span>
          )}
        </div>

        {activeJob?.runUrl && (
          <a
            href={activeJob.runUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-1 font-mono text-[9px] text-blue-400 hover:text-blue-300 underline shrink-0 ml-2"
          >
            <span>GitHub Run</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        )}
      </div>

      {/* Screenshot Flash */}
      {screenshotTaken && (
        <div className="absolute inset-0 bg-white/80 pointer-events-none z-50 animate-out fade-out duration-300" />
      )}

      {/* Device Viewport with Zoom and Responsive Centering */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-3 bg-[radial-gradient(#1f222d_1px,transparent_1px)] [background-size:16px_16px]">
        <div
          style={{
            width: `${dims.width}px`,
            height: `${dims.height}px`,
            transform: `scale(${zoomLevel})`,
            transformOrigin: 'center center'
          }}
          className="relative rounded-[40px] p-2.5 shadow-2xl shadow-black/80 border-[3px] border-zinc-700 bg-black flex flex-col overflow-hidden transition-all duration-300 shrink-0"
        >
          {/* Dynamic Island (for iPhone models) */}
          {!isTablet && (
            <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-full z-30 flex items-center justify-between px-2 border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/80" />
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
            </div>
          )}

          {/* Screen Content */}
          {isPoweredOn ? (
            <div className="flex-1 rounded-[32px] bg-zinc-950 text-white overflow-y-auto flex flex-col p-3.5 select-none relative">
              {/* Status Bar */}
              <div className="h-6 px-1 flex items-center justify-between text-[10px] font-semibold text-white/90 z-20 shrink-0">
                <span>9:41</span>
                <div className="flex items-center space-x-1 text-[9px]">
                  <span>5G</span>
                  <div className="w-3.5 h-2 border border-white/60 rounded-xs p-0.5 flex items-center">
                    <div className="w-full h-full bg-white rounded-2xs" />
                  </div>
                </div>
              </div>

              {/* Screen Display: Real Screenshot if available, else approximate preview */}
              {activeJob?.screenshotUrl ? (
                <div className="flex-1 relative flex flex-col bg-black">
                  <img
                    src={activeJob.screenshotUrl}
                    alt="Real iOS Simulator Screenshot"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-2 left-2 right-2 bg-black/80 backdrop-blur-md border border-white/10 p-1.5 rounded-lg text-center text-[10px] text-emerald-400 font-medium">
                    Real iOS Simulator screenshot (GitHub runner)
                  </div>
                </div>
              ) : (
                /* Live Rendered SwiftUI Content from ContentView.swift */
                <div className="flex-1 flex flex-col pt-1.5 overflow-y-auto">
                  {parseResult.root ? (
                    <SwiftUIRenderer
                      element={parseResult.root}
                      stateVars={mergedState}
                      onStateChange={handleStateChange}
                      isDark={true}
                    />
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-zinc-500 space-y-2">
                      <FileCode className="w-8 h-8 text-zinc-600" />
                      <div className="text-xs font-semibold">SwiftPulse Ready</div>
                      <p className="text-[10px]">Edit ContentView.swift to see changes render here.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Home Indicator */}
              <div className="h-4 flex items-center justify-center shrink-0">
                <div className="w-20 h-1 rounded-full bg-white/40" />
              </div>
            </div>
          ) : (
            <div className="flex-1 rounded-[38px] bg-black flex items-center justify-center">
              <span className="text-zinc-600 text-xs">Device is Powered Off</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
