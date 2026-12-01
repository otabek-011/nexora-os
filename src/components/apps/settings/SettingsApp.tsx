import React, { useEffect, useState } from 'react';
import { version } from '../../../../package.json';
import { useBuildHostStore } from '../../../stores/buildHostStore';
import { useAIStore } from '../../../stores/aiStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { 
  Server, 
  ShieldCheck, 
  Sparkles, 
  HardDrive, 
  CheckCircle, 
  AlertCircle, 
  Moon,
  Laptop,
  Info,
  Cpu,
  Monitor
} from 'lucide-react';

export const SettingsApp: React.FC = () => {
  const { host, initHostConnection, signingConfig, updateSigningConfig } = useBuildHostStore();
  const { provider, setProvider, apiKey, setApiKeys, model, setModel } = useAIStore();
  const { resetToDefaults } = useVFSStore();

  const [activeTab, setActiveTab] = useState<'about' | 'buildHost' | 'signing' | 'ai' | 'storage'>('about');
  const [aiKeyInput, setAiKeyInput] = useState(apiKey);

  useEffect(() => {
    void initHostConnection();
  }, [initHostConnection]);

  return (
    <div className="flex-1 h-full flex bg-[#0c1022] text-white text-xs select-none overflow-hidden font-sans">
      {/* Settings Navigation Sidebar */}
      <div className="w-56 bg-[#080d1b] border-r border-[#1f2845] p-3 flex flex-col justify-between shrink-0">
        <div className="space-y-1">
          <div className="text-[10px] font-semibold text-[#9CA6BD] uppercase tracking-wider mb-2 px-2">Nexora Settings</div>

          <button
            onClick={() => setActiveTab('about')}
            className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2.5 transition-colors ${
              activeTab === 'about' ? 'bg-[#3468F5] text-white font-medium shadow-md shadow-[#3468F5]/30' : 'text-[#9CA6BD] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Info className="w-4 h-4 text-cyan-400" />
            <span>About Nexora OS</span>
          </button>

          <button
            onClick={() => setActiveTab('buildHost')}
            className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2.5 transition-colors ${
              activeTab === 'buildHost' ? 'bg-[#3468F5] text-white font-medium shadow-md shadow-[#3468F5]/30' : 'text-[#9CA6BD] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Server className="w-4 h-4 text-blue-400" />
            <span>Mac Build Host</span>
          </button>

          <button
            onClick={() => setActiveTab('signing')}
            className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2.5 transition-colors ${
              activeTab === 'signing' ? 'bg-[#3468F5] text-white font-medium shadow-md shadow-[#3468F5]/30' : 'text-[#9CA6BD] hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Signing Preferences</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2.5 transition-colors ${
              activeTab === 'ai' ? 'bg-[#3468F5] text-white font-medium shadow-md shadow-[#3468F5]/30' : 'text-[#9CA6BD] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Nexora AI Engine</span>
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2.5 transition-colors ${
              activeTab === 'storage' ? 'bg-[#3468F5] text-white font-medium shadow-md shadow-[#3468F5]/30' : 'text-[#9CA6BD] hover:bg-white/5 hover:text-white'
            }`}
          >
            <HardDrive className="w-4 h-4 text-amber-400" />
            <span>Storage & Workspace</span>
          </button>
        </div>

        <div className="p-2.5 bg-[#171C2C] rounded-xl border border-[#232D4B] text-[10px] text-[#9CA6BD] flex items-center space-x-2.5">
          <img src="/branding/nexora-icon-32.png" className="w-5 h-5 rounded shadow" alt="Nexora OS" />
          <div>
            <div className="font-semibold text-white">Nexora OS {version}</div>
            <div className="text-[9px] text-[#17C5E8]">Nebula Edition</div>
          </div>
        </div>
      </div>

      {/* Main Settings Panel */}
      <div className="flex-1 overflow-y-auto p-6 bg-[#0c1022]">
        {/* Tab: About Nexora OS */}
        {activeTab === 'about' && (
          <div className="max-w-xl space-y-6 animate-in fade-in">
            {/* Header with Full Brand Logo */}
            <div className="flex items-center space-x-5 p-5 bg-[#171C2C]/80 rounded-2xl border border-[#232D4B] shadow-xl">
              <img
                src="/branding/nexora-full-logo.jpg"
                alt="Nexora OS"
                className="w-40 object-contain rounded-xl border border-white/10 shadow-lg"
              />
              <div className="space-y-1">
                <h1 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
                  <span>Nexora OS</span>
                  <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#3468F5]/20 text-[#17C5E8] border border-[#3468F5]/40 font-mono">
                    v{version}
                  </span>
                </h1>
                <p className="text-xs font-medium text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-indigo-200 to-purple-300">
                  The Future of Development, Everywhere.
                </p>
                <div className="text-[10px] text-[#9CA6BD] pt-1">
                  Independent Virtual Cloud & Web Operating System
                </div>
              </div>
            </div>

            {/* System Specs Overview */}
            <div className="p-4 rounded-xl bg-[#171C2C]/60 border border-[#232D4B] space-y-3">
              <div className="font-semibold text-xs text-white flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-[#17C5E8]" />
                <span>System Specifications</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[11px] pt-1">
                <div className="p-2.5 rounded-lg bg-black/20 border border-white/5 space-y-0.5">
                  <div className="text-[#9CA6BD] text-[10px]">Virtual Kernel</div>
                  <div className="font-mono text-white">Nexora Core v{version}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/20 border border-white/5 space-y-0.5">
                  <div className="text-[#9CA6BD] text-[10px]">Execution Architecture</div>
                  <div className="font-mono text-white">WebAssembly 64-bit + Workers</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/20 border border-white/5 space-y-0.5">
                  <div className="text-[#9CA6BD] text-[10px]">Graphics & Display</div>
                  <div className="font-mono text-white">WebGL 2.0 / WebGPU Canvas</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/20 border border-white/5 space-y-0.5">
                  <div className="text-[#9CA6BD] text-[10px]">VFS Persistence</div>
                  <div className="font-mono text-white">IndexedDB (Encrypted)</div>
                </div>
              </div>
            </div>

            {/* Remote Mac Host Bridge Status */}
            <div className={`p-4 rounded-xl border ${
              host.status === 'connected' 
                ? 'bg-emerald-950/20 border-emerald-500/30' 
                : 'bg-[#171C2C]/60 border-white/10'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-xs text-white">Mac Host Toolchain Status</span>
                {host.status === 'connected' ? (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold flex items-center space-x-1 text-[11px]">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Host Active</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold flex items-center space-x-1 text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Host Offline (Local Web Mode)</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#9CA6BD] leading-relaxed">
                {host.status === 'connected'
                  ? `The Nexora backend is configured to send builds to ${host.name}.`
                  : 'Web-based SwiftUI preview and JavaScript/Python runtimes are active. Configure the Nexora backend for Xcode builds.'}
              </p>
            </div>
          </div>
        )}

        {/* Tab: Mac Build Host */}
        {activeTab === 'buildHost' && (
          <div className="max-w-xl space-y-6">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Server className="w-5 h-5 text-blue-400" />
                <span>macOS Remote Build Host</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Check whether Nexora is configured to send Swift builds to a macOS runner on GitHub Actions.
              </p>
            </div>

            {/* Current Host Status Card */}
            <div className={`p-4 rounded-xl border ${
              host.status === 'connected' 
                ? 'bg-emerald-950/20 border-emerald-500/30' 
                : 'bg-zinc-800/40 border-white/10'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">Connection Status</span>
                {host.status === 'connected' ? (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold flex items-center space-x-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Connected</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Disconnected</span>
                  </span>
                )}
              </div>

              {host.status === 'connected' && host.systemInfo && (
                <div className="space-y-1 text-[11px] font-mono text-zinc-300 pt-2 border-t border-white/10">
                  <div>Hardware: <span className="text-white">{host.systemInfo.model}</span></div>
                  <div>OS: <span className="text-white">{host.systemInfo.macosVersion}</span></div>
                  <div>Xcode Toolchain: <span className="text-blue-400">{host.systemInfo.xcodeVersion}</span></div>
                  <div>Swift Compiler: <span className="text-orange-400">{host.systemInfo.swiftVersion}</span></div>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-white/5 bg-zinc-800/30 p-4">
              <p className="text-xs leading-relaxed text-zinc-300">
                Configure the build repository and token in the Nexora server environment. Restart the server, then refresh this status.
              </p>
              <button
                type="button"
                onClick={() => void initHostConnection()}
                disabled={host.status === 'connecting'}
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                {host.status === 'connecting' ? 'Checking build host...' : 'Refresh build host status'}
              </button>
            </div>
          </div>
        )}

        {/* Tab: Signing & Cloud */}
        {activeTab === 'signing' && (
          <div className="max-w-xl space-y-6">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Apple Signing Preferences</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                These preferences are stored for this session. The current GitHub Actions workflow compiles for iOS Simulator with signing disabled.
              </p>
            </div>

            <div className="space-y-3 bg-zinc-800/30 p-4 rounded-xl border border-white/5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Apple Developer Team ID</label>
                <input
                  type="text"
                  value={signingConfig.teamId}
                  onChange={(e) => updateSigningConfig({ teamId: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Provisioning Profile Type</label>
                <select
                  value={signingConfig.provisioningProfileType}
                  onChange={(e) => updateSigningConfig({ provisioningProfileType: e.target.value as any })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none"
                >
                  <option value="Development">Development (Local Devices)</option>
                  <option value="App Store">App Store (Production Distribution)</option>
                  <option value="Ad Hoc">Ad Hoc (TestFlight / Enterprise)</option>
                </select>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="autoSign"
                  checked={signingConfig.automaticSigning}
                  onChange={(e) => updateSigningConfig({ automaticSigning: e.target.checked })}
                  className="rounded accent-blue-500"
                />
                <label htmlFor="autoSign" className="text-xs text-zinc-300 cursor-pointer">
                  Prefer automatic signing
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Tab: AI Assistant Settings */}
        {activeTab === 'ai' && (
          <div className="max-w-xl space-y-6">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <span>Nexora AI Developer Assistant Configuration</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Choose the local assistant or supply your own provider API key.
              </p>
            </div>

            <div className="space-y-3 bg-zinc-800/30 p-4 rounded-xl border border-white/5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Active AI Provider</label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as any)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none"
                >
                  <option value="openai">OpenAI (GPT-4o / O1)</option>
                  <option value="gemini">Google Gemini (Gemini 1.5 Pro)</option>
                  <option value="anthropic">Anthropic (Claude 3.5 Sonnet)</option>
                  <option value="local">Local Intelligent Engine (Offline)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">Model Name</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300">API Key</label>
                <input
                  type="password"
                  value={aiKeyInput}
                  onChange={(e) => setAiKeyInput(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none font-mono"
                />
              </div>

              <button
                onClick={() => {
                  setApiKeys({ openai: aiKeyInput });
                  alert('AI credentials updated successfully!');
                }}
                className="py-2 px-4 rounded-lg bg-gradient-to-r from-[#3468F5] to-[#8057E7] hover:opacity-90 text-white font-semibold mt-2 shadow-md"
              >
                Save AI Settings
              </button>
            </div>
          </div>
        )}

        {/* Tab: Storage & Workspace */}
        {activeTab === 'storage' && (
          <div className="max-w-xl space-y-6">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <HardDrive className="w-5 h-5 text-amber-400" />
                <span>Unified Virtual File System & Persistence</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                All projects, source code files, and editor tabs are automatically persisted in browser IndexedDB.
              </p>
            </div>

            <div className="p-4 bg-zinc-800/30 rounded-xl border border-white/5 space-y-3">
              <div className="font-semibold text-zinc-200">Reset Local Storage to Factory Defaults</div>
              <p className="text-[11px] text-zinc-400">
                Restores the default SwiftPulse iOS App, CoreNetwork Swift Package, and DataScience Python projects.
              </p>
              <button
                onClick={async () => {
                  if (confirm('Are you sure you want to reset all projects to factory defaults?')) {
                    await resetToDefaults();
                    alert('Virtual File System reset to default templates.');
                  }
                }}
                className="py-2 px-4 rounded-lg bg-red-600/30 hover:bg-red-600/50 text-red-200 border border-red-500/30 font-semibold"
              >
                Reset Virtual File System
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
