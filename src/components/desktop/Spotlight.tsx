import React, { useState, useEffect, useRef } from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useVFSStore } from '../../stores/vfsStore';
import { useAIStore } from '../../stores/aiStore';
import { Search, Folder, FileCode, Hammer, Terminal, Sparkles, Smartphone, Code2 } from 'lucide-react';
import { AppId } from '../../types/os';

export const Spotlight: React.FC = () => {
  const { isSpotlightOpen, toggleSpotlight, openWindow } = useWindowStore();
  const { nodes } = useVFSStore();
  const { sendMessage } = useAIStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.code === 'Space') {
        e.preventDefault();
        toggleSpotlight();
      } else if (e.key === 'Escape' && isSpotlightOpen) {
        toggleSpotlight(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSpotlightOpen, toggleSpotlight]);

  useEffect(() => {
    if (isSpotlightOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isSpotlightOpen]);

  if (!isSpotlightOpen) return null;

  // Filter matching files and apps
  const matchingFiles = Object.values(nodes).filter(n => 
    query.trim() && n.name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  const apps: { id: AppId; name: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'xcode', name: 'Nexora X Studio', icon: <Hammer className="w-5 h-5 text-[#3468F5]" />, desc: 'Swift & SwiftUI IDE with live AST renderer' },
    { id: 'codestudio', name: 'Nexora Studio', icon: <Code2 className="w-5 h-5 text-[#17C5E8]" />, desc: 'VS Code universal editor with Pyodide runtime' },
    { id: 'ai', name: 'Nexora AI', icon: <Sparkles className="w-5 h-5 text-[#8057E7]" />, desc: 'AI Developer Assistant & intelligent coding agent' },
    { id: 'simulator', name: 'Nexora Simulator', icon: <Smartphone className="w-5 h-5 text-zinc-300" />, desc: 'Interactive device simulator' },
    { id: 'safari', name: 'Nexora Browser', icon: <Search className="w-5 h-5 text-blue-400" />, desc: 'Web browser with Google, YouTube & account session' },
    { id: 'terminal', name: 'Nexora Terminal', icon: <Terminal className="w-5 h-5 text-emerald-400" />, desc: 'Developer shell with swift/python/git runners' },
    { id: 'finder', name: 'Nexora Files', icon: <Folder className="w-5 h-5 text-amber-400" />, desc: 'Virtual File System & IndexedDB project manager' },
    { id: 'settings', name: 'Nexora Settings', icon: <img src="/branding/nexora-icon-16.png" className="w-4 h-4 rounded" alt="Settings" />, desc: 'About Nexora OS & environment configuration' }
  ];

  const matchingApps = apps.filter(a => 
    !query.trim() || a.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelectApp = (appId: AppId) => {
    openWindow(appId);
    toggleSpotlight(false);
  };

  const handleAskAI = () => {
    if (!query.trim()) return;
    openWindow('ai');
    sendMessage(query);
    toggleSpotlight(false);
  };

  return (
    <div 
      className="fixed inset-0 z-[99999] flex items-start justify-center pt-32 bg-black/40 backdrop-blur-sm"
      onClick={() => toggleSpotlight(false)}
    >
      <div 
        className="w-[620px] bg-zinc-900/90 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-white/10">
          <Search className="w-5 h-5 text-white/50 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (matchingApps.length > 0) {
                  handleSelectApp(matchingApps[0].id);
                } else {
                  handleAskAI();
                }
              }
            }}
            placeholder="Nexora Search or Ask Nexora AI..."
            className="w-full bg-transparent text-lg text-white placeholder-white/40 focus:outline-none"
          />
          <span className="text-[10px] text-white/40 uppercase tracking-wider font-semibold border border-white/10 px-1.5 py-0.5 rounded">
            ESC
          </span>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-white/5">
          {/* Applications Section */}
          <div className="py-1">
            <div className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 py-1">Applications</div>
            {matchingApps.map((app) => (
              <button
                key={app.id}
                onClick={() => handleSelectApp(app.id)}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-600/30 hover:border hover:border-blue-500/40 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 rounded-lg bg-zinc-800 border border-white/10 group-hover:bg-zinc-700">
                    {app.icon}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{app.name}</div>
                    <div className="text-xs text-white/50">{app.desc}</div>
                  </div>
                </div>
                <span className="text-xs text-white/40 group-hover:text-white">Open ↵</span>
              </button>
            ))}
          </div>

          {/* Files Section */}
          {matchingFiles.length > 0 && (
            <div className="py-1">
              <div className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 py-1">Matching Files</div>
              {matchingFiles.map((file) => (
                <button
                  key={file.path}
                  onClick={() => {
                    openWindow(file.path.endsWith('.swift') ? 'xcode' : 'codestudio');
                    toggleSpotlight(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-600/30 flex items-center justify-between group transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    {file.type === 'directory' ? (
                      <Folder className="w-4 h-4 text-blue-400" />
                    ) : (
                      <FileCode className="w-4 h-4 text-emerald-400" />
                    )}
                    <div>
                      <div className="text-sm text-white font-mono">{file.name}</div>
                      <div className="text-xs text-white/40">{file.path}</div>
                    </div>
                  </div>
                  <span className="text-xs text-white/40">View</span>
                </button>
              ))}
            </div>
          )}

          {/* Ask AI Option */}
          {query.trim() && (
            <div className="py-1">
              <button
                onClick={handleAskAI}
                className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-purple-600/30 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 rounded-lg bg-purple-900/50 border border-purple-500/30">
                    <Sparkles className="w-4 h-4 text-purple-300" />
                  </div>
                  <div className="text-sm text-purple-200">
                    Ask AI Assistant: <span className="font-semibold text-white">"{query}"</span>
                  </div>
                </div>
                <span className="text-xs text-purple-300 group-hover:text-white">Ask AI ↵</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
