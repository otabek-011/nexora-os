import { version } from '../../../package.json';
import React, { useState, useEffect } from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useBuildHostStore } from '../../stores/buildHostStore';
import { useAIStore } from '../../stores/aiStore';
import { useAuthStore } from '../../stores/authStore';
import { 
  Wifi, 
  Battery, 
  Search, 
  Sliders, 
  Sparkles, 
  Server, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  Hammer, 
  Maximize2, 
  Minimize2,
  LogIn,
  LogOut,
  User
} from 'lucide-react';

export const MenuBar: React.FC = () => {
  const { 
    focusedAppId, 
    openWindow, 
    toggleSpotlight, 
    toggleControlCenter, 
    isFullscreen, 
    toggleFullscreen 
  } = useWindowStore();
  const { host, activeJob } = useBuildHostStore();
  const { isThinking } = useAIStore();
  const { user, isAuthenticated, openWelcomeModal, signOut } = useAuthStore();
  
  const [time, setTime] = useState<string>('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getAppName = () => {
    switch (focusedAppId) {
      case 'xcode': return 'Nexora X Studio';
      case 'codestudio': return 'Nexora Studio';
      case 'ai': return 'Nexora AI';
      case 'simulator': return 'Nexora Simulator';
      case 'terminal': return 'Nexora Terminal';
      case 'finder': return 'Nexora Files';
      case 'settings': return 'Nexora Settings';
      case 'safari': return 'Nexora Browser';
      case 'notes': return 'Nexora Notes';
      case 'activity': return 'Nexora Activity';
      case 'calculator': return 'Nexora Calculator';
      case 'music': return 'Nexora Music';
      case 'appstore': return 'Nexora Store';
      default: return 'Nexora OS';
    }
  };

  return (
    <div className="h-7 w-full bg-[#080d1b]/80 backdrop-blur-2xl text-white/90 text-xs px-3.5 flex items-center justify-between select-none z-[9999] border-b border-[#1f2845] shadow-sm fixed top-0 left-0">
      {/* Left Menu Items */}
      <div className="flex items-center space-x-3.5 font-medium">
        {/* Nexora Brand Menu */}
        <div className="relative">
          <button 
            onClick={() => setActiveMenu(activeMenu === 'nexora' ? null : 'nexora')}
            className="hover:opacity-90 transition-opacity px-0.5 flex items-center"
            title="Nexora OS Menu"
          >
            <img src="/branding/nexora-icon-32.png" alt="Nexora OS" className="w-4 h-4 object-contain shadow-[0_0_8px_rgba(52,104,245,0.6)]" />
          </button>

          {activeMenu === 'nexora' && (
            <div 
              className="absolute top-6 left-0 w-60 bg-[#0c1022]/95 backdrop-blur-2xl border border-[#232d4b] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_20px_rgba(52,104,245,0.2)] py-1.5 text-white text-xs z-50 animate-in fade-in zoom-in-95"
              onMouseLeave={() => setActiveMenu(null)}
            >
              <div className="px-3 py-1 font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 text-[10px] tracking-wider uppercase">
                Nexora OS {version}
              </div>
              <div className="px-3 pb-1 text-[9px] text-zinc-400 border-b border-white/10">
                The Future of Development, Everywhere.
              </div>
              <button 
                onClick={() => { openWindow('settings'); setActiveMenu(null); }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between mt-1"
              >
                <span>About Nexora OS</span>
              </button>
              <button 
                onClick={() => { openWindow('settings'); setActiveMenu(null); }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-600 hover:text-white"
              >
                Nexora Settings...
              </button>
              <button 
                onClick={() => { toggleFullscreen(); setActiveMenu(null); }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
              >
                <span>{isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}</span>
                <span className="text-[10px] text-white/50">F11</span>
              </button>
              <div className="my-1 border-t border-white/10" />
              <button 
                onClick={() => { openWindow('xcode'); setActiveMenu(null); }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
              >
                <span>Nexora X Studio</span>
                <span className="text-[10px] text-white/50">⌘X</span>
              </button>
              <button 
                onClick={() => { openWindow('codestudio'); setActiveMenu(null); }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
              >
                <span>Nexora Studio (Universal)</span>
                <span className="text-[10px] text-white/50">⌘C</span>
              </button>
              <button 
                onClick={() => { openWindow('ai'); setActiveMenu(null); }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
              >
                <span>Nexora AI Assistant</span>
                <span className="text-[10px] text-white/50">⌘A</span>
              </button>
              <button 
                onClick={() => { openWindow('safari'); setActiveMenu(null); }}
                className="w-full text-left px-3 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
              >
                <span>Nexora Browser</span>
                <span className="text-[10px] text-white/50">⌘B</span>
              </button>
              <div className="my-1 border-t border-white/10" />
              <button 
                onClick={() => { window.location.reload(); }}
                className="w-full text-left px-3 py-1.5 hover:bg-red-600/80 hover:text-white"
              >
                Restart Nexora OS...
              </button>
            </div>
          )}
        </div>

        {/* Current Focused App */}
        <span className="font-semibold text-white tracking-wide">{getAppName()}</span>

        {/* Dynamic App Menus */}
        {focusedAppId === 'xcode' && (
          <div className="flex items-center space-x-3 text-white/80">
            <button className="hover:text-white">File</button>
            <button className="hover:text-white">Edit</button>
            <button className="hover:text-white">View</button>
            <button className="hover:text-white">Find</button>
            <button className="hover:text-white">Navigate</button>
            <button className="hover:text-white">Editor</button>
            <button className="hover:text-white font-medium text-blue-400">Product</button>
            <button className="hover:text-white">Debug</button>
            <button className="hover:text-white">Window</button>
            <button className="hover:text-white">Help</button>
          </div>
        )}

        {focusedAppId === 'codestudio' && (
          <div className="flex items-center space-x-3 text-white/80">
            <button className="hover:text-white">File</button>
            <button className="hover:text-white">Edit</button>
            <button className="hover:text-white">Selection</button>
            <button className="hover:text-white">View</button>
            <button className="hover:text-white">Go</button>
            <button className="hover:text-white">Run</button>
            <button className="hover:text-white">Terminal</button>
            <button className="hover:text-white">Help</button>
          </div>
        )}

        {(focusedAppId !== 'xcode' && focusedAppId !== 'codestudio') && (
          <div className="flex items-center space-x-3 text-white/80">
            <button className="hover:text-white">File</button>
            <button className="hover:text-white">Edit</button>
            <button className="hover:text-white">View</button>
            <button className="hover:text-white">Window</button>
            <button className="hover:text-white">Help</button>
          </div>
        )}
      </div>

      {/* Right Menu Items & Status */}
      <div className="flex items-center space-x-3 text-white/80">
        {/* Mac Build Host Status Pill */}
        <button
          onClick={() => openWindow('settings')}
          className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-all ${
            host.status === 'connected'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
              : host.status === 'simulated'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
              : 'bg-zinc-800/80 text-zinc-400 border border-white/5 hover:bg-zinc-700/80'
          }`}
          title={
            host.status === 'connected'
              ? `Connected: ${host.name} (${host.systemInfo?.xcodeVersion || 'Xcode'})`
              : host.status === 'simulated'
              ? 'SIMULATED Mac Node (Protocol Test Node — Not Genuine)'
              : 'Mac Build Host Disconnected (Click to configure)'
          }
        >
          <Server className="w-3 h-3" />
          <span>
            {host.status === 'connected' ? 'Mac Host' : host.status === 'simulated' ? 'SIMULATED' : 'Host Offline'}
          </span>
          {host.status === 'connected' ? (
            <CheckCircle2 className="w-3 h-3 text-emerald-400 ml-0.5" />
          ) : host.status === 'simulated' ? (
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-0.5"></span>
          ) : (
            <AlertCircle className="w-3 h-3 text-amber-400 ml-0.5" />
          )}
        </button>

        {/* User Account / Google Auth Pill */}
        <div className="relative">
          {isAuthenticated && user ? (
            <button
              onClick={() => setActiveMenu(activeMenu === 'user' ? null : 'user')}
              className="flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-blue-900/30 hover:bg-blue-800/40 border border-blue-500/30 text-[11px] font-medium transition-all text-white"
              title={`Logged in as ${user.name} (${user.email})`}
            >
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-3.5 h-3.5 rounded-full object-cover" />
              ) : (
                <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-[9px] flex items-center justify-center font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </button>
          ) : (
            <button
              onClick={() => openWelcomeModal()}
              className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-[11px] font-medium transition-all text-blue-200"
              title="Sign In with Google"
            >
              <LogIn className="w-3 h-3 text-blue-400" />
              <span>Sign In</span>
            </button>
          )}

          {activeMenu === 'user' && user && (
            <div
              className="absolute top-6 right-0 w-64 bg-[#0c1022]/95 backdrop-blur-2xl border border-[#232d4b] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_20px_rgba(52,104,245,0.2)] py-2 text-white text-xs z-50 animate-in fade-in zoom-in-95"
              onMouseLeave={() => setActiveMenu(null)}
            >
              {/* User Header */}
              <div className="px-3.5 py-2 border-b border-white/10 flex items-center space-x-3">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/40" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-sm font-bold shadow-md">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="overflow-hidden">
                  <div className="font-semibold text-white truncate text-[13px]">{user.name}</div>
                  <div className="text-[10px] text-zinc-400 truncate">{user.email}</div>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span className="text-[9px] text-emerald-400 font-medium">PostgreSQL Isolated Cloud</span>
                  </div>
                </div>
              </div>

              {/* Account Actions */}
              <div className="py-1">
                <button
                  onClick={() => { openWindow('xcode'); setActiveMenu(null); }}
                  className="w-full text-left px-3.5 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
                >
                  <span>Nexora X Studio (IDE)</span>
                  <span className="text-[10px] text-white/50">⌘X</span>
                </button>
                <button
                  onClick={() => { openWelcomeModal(); setActiveMenu(null); }}
                  className="w-full text-left px-3.5 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
                >
                  <span>Switch Account / Google...</span>
                  <User className="w-3 h-3 text-white/50" />
                </button>
                <button
                  onClick={() => { openWindow('settings'); setActiveMenu(null); }}
                  className="w-full text-left px-3.5 py-1.5 hover:bg-blue-600 hover:text-white flex items-center justify-between"
                >
                  <span>Nexora Settings...</span>
                </button>
              </div>

              <div className="my-1 border-t border-white/10" />

              <button
                onClick={() => { signOut(); setActiveMenu(null); }}
                className="w-full text-left px-3.5 py-1.5 hover:bg-red-600/80 hover:text-white flex items-center space-x-2 text-red-300"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out from Nexora OS</span>
              </button>
            </div>
          )}
        </div>

        {/* AI Assistant Indicator */}
        <button
          onClick={() => openWindow('ai')}
          className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] transition-colors ${
            isThinking ? 'bg-purple-600/30 text-purple-200 animate-pulse' : 'hover:bg-white/10'
          }`}
        >
          <Sparkles className="w-3 h-3 text-purple-400" />
          <span>AI</span>
        </button>

        {/* Fullscreen Button */}
        <button 
          onClick={() => toggleFullscreen()}
          className="p-1 hover:bg-white/10 rounded transition-colors"
          title={isFullscreen ? "Exit Fullscreen (F11)" : "Enter Nexora OS Fullscreen (F11)"}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-blue-400" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>

        {/* Nexora Search Icon */}
        <button 
          onClick={() => toggleSpotlight()}
          className="p-1 hover:bg-white/10 rounded transition-colors"
          title="Nexora Search (Cmd+Space)"
        >
          <Search className="w-3.5 h-3.5" />
        </button>

        {/* Control Center */}
        <button 
          onClick={() => toggleControlCenter()}
          className="p-1 hover:bg-white/10 rounded transition-colors"
          title="Control Center"
        >
          <Sliders className="w-3.5 h-3.5" />
        </button>

        {/* Wi-Fi & Battery */}
        <div className="flex items-center space-x-2">
          <Wifi className="w-3.5 h-3.5 text-white/80" />
          <div className="flex items-center space-x-1">
            <span className="text-[10px] text-white/70">100%</span>
            <Battery className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* Clock */}
        <span className="font-medium tracking-tight text-white/90 pl-1">{time}</span>
      </div>
    </div>
  );
};
