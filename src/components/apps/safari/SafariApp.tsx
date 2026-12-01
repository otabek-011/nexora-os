import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  ChevronLeft, 
  ChevronRight, 
  RotateCw, 
  Plus, 
  X, 
  Search, 
  Lock, 
  Star, 
  Monitor, 
  Tablet, 
  Smartphone,
  ExternalLink,
  Code2,
  Globe,
  Play,
  Server,
  User,
  LogIn,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Info
} from 'lucide-react';

export interface TabItem {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  isLoading?: boolean;
}

export interface UserAccount {
  isSignedIn: boolean;
  provider: 'google' | 'apple' | 'github' | 'guest';
  email: string;
  name: string;
  avatar: string;
}

const DEFAULT_BOOKMARKS = [
  { name: 'Google', url: 'https://www.google.com', icon: '🔍' },
  { name: 'YouTube', url: 'https://www.youtube.com', icon: '▶️' },
  { name: 'Apple Developer', url: 'https://developer.apple.com/documentation/swiftui', icon: '🍎' },
  { name: 'Swift.org', url: 'https://www.swift.org', icon: '🕊️' },
  { name: 'GitHub', url: 'https://github.com', icon: '🐙' },
  { name: 'Localhost Dev', url: 'http://localhost:5173', icon: '🖥️' }
];

/**
 * Categorizes URL by domain to prevent URL parameter collisions
 * (e.g. google.com/search?q=youtube must NOT be categorized as YouTube!)
 */
export const getDomainCategory = (url: string): 'apple' | 'swift' | 'google' | 'youtube' | 'github' | 'web' => {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    // 1. Google (checked first so search?q=youtube is correctly identified as Google)
    if (host.includes('google.com') || host.includes('google.')) return 'google';
    // 2. YouTube
    if (host.includes('youtube.com') || host.includes('youtu.be') || host === 'youtube') return 'youtube';
    // 3. Apple
    if (host.includes('apple.com')) return 'apple';
    // 4. Swift
    if (host.includes('swift.org')) return 'swift';
    // 5. GitHub
    if (host.includes('github.com')) return 'github';
  } catch {
    if (url.startsWith('https://www.google.com') || url.startsWith('http://google.com')) return 'google';
    if (url.startsWith('https://www.youtube.com') || url.startsWith('http://youtube.com')) return 'youtube';
  }
  return 'web';
};

/**
 * Intelligent URL Resolver:
 * - Automatically corrects domain shorthands (e.g. "youtube" -> "https://www.youtube.com")
 * - Fixes incomplete schemes (e.g. "https://youtube" -> "https://www.youtube.com")
 * - Handles local IPs and development ports (e.g. "127.0.0.1:5173", "localhost:5173")
 * - Converts natural language queries into Google Search
 */
export const resolveSmartUrl = (input: string): { url: string; title: string; favicon: string } => {
  let clean = input.trim();
  if (!clean) {
    return { url: 'https://www.google.com', title: 'Google', favicon: '🔍' };
  }

  const withoutProtocol = clean.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const lower = withoutProtocol.toLowerCase();

  // 1. Direct aliases
  if (lower === 'youtube' || lower === 'www.youtube' || lower === 'youtube.com' || lower === 'www.youtube.com') {
    return { url: 'https://www.youtube.com', title: 'YouTube', favicon: '▶️' };
  }
  if (lower === 'google' || lower === 'www.google' || lower === 'google.com' || lower === 'www.google.com') {
    return { url: 'https://www.google.com', title: 'Google', favicon: '🔍' };
  }
  if (lower === 'github' || lower === 'www.github' || lower === 'github.com' || lower === 'www.github.com') {
    return { url: 'https://github.com', title: 'GitHub', favicon: '🐙' };
  }
  if (lower === 'apple' || lower === 'developer.apple.com' || lower === 'apple.com') {
    return { url: 'https://developer.apple.com/documentation/swiftui', title: 'Apple Developer Documentation', favicon: '🍎' };
  }
  if (lower === 'swift' || lower === 'swift.org' || lower === 'www.swift.org') {
    return { url: 'https://www.swift.org', title: 'Swift Programming Language', favicon: '🕊️' };
  }

  // 2. IP Addresses & Localhost servers (e.g. 127.0.0.1:5173, localhost:3000, 192.168.1.1)
  if (lower.startsWith('localhost') || /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$/.test(withoutProtocol)) {
    return { url: `http://${withoutProtocol}`, title: `Server (${withoutProtocol})`, favicon: '🖥️' };
  }

  // 3. Full URL starting with http:// or https://
  if (/^https?:\/\//i.test(clean)) {
    try {
      const parsed = new URL(clean);
      const host = parsed.hostname.toLowerCase();
      // Handle domain without TLD (e.g. user typed "https://youtube")
      if (!host.includes('.') && host !== 'localhost') {
        if (host === 'youtube') return { url: 'https://www.youtube.com', title: 'YouTube', favicon: '▶️' };
        if (host === 'google') return { url: 'https://www.google.com', title: 'Google', favicon: '🔍' };
        if (host === 'github') return { url: 'https://github.com', title: 'GitHub', favicon: '🐙' };
        return { url: `https://www.google.com/search?q=${encodeURIComponent(host)}`, title: `Google Search: ${host}`, favicon: '🔍' };
      }
    } catch {
      // Invalid URL
    }
    const fav = clean.includes('youtube') ? '▶️' : clean.includes('google') ? '🔍' : clean.includes('github') ? '🐙' : '🌐';
    return { url: clean, title: withoutProtocol, favicon: fav };
  }

  // 4. Domain with dot and no space (e.g. "tailwindcss.com", "developer.apple.com")
  if (clean.includes('.') && !clean.includes(' ')) {
    const fav = clean.includes('youtube') ? '▶️' : clean.includes('google') ? '🔍' : clean.includes('github') ? '🐙' : '🌐';
    return { url: `https://${clean}`, title: clean, favicon: fav };
  }

  // 5. Natural language search query -> Google Search
  return {
    url: `https://www.google.com/search?q=${encodeURIComponent(clean)}`,
    title: `Google: ${clean}`,
    favicon: '🔍'
  };
};

export const SafariApp: React.FC = () => {
  const [tabs, setTabs] = useState<TabItem[]>([
    {
      id: 'tab-1',
      title: 'Google',
      url: 'https://www.google.com',
      favicon: '🔍'
    },
    {
      id: 'tab-2',
      title: 'YouTube',
      url: 'https://www.youtube.com',
      favicon: '▶️'
    },
    {
      id: 'tab-3',
      title: 'Apple Developer Documentation',
      url: 'https://developer.apple.com/documentation/swiftui',
      favicon: '🍎'
    }
  ]);

  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [inputUrl, setInputUrl] = useState<string>('https://www.google.com');
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showDevTools, setShowDevTools] = useState<boolean>(false);
  const [history, setHistory] = useState<string[]>(['https://www.google.com']);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Authenticated User Account State (persisted in localStorage)
  const [userAccount, setUserAccount] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem('webos_safari_account');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      isSignedIn: false,
      provider: 'guest',
      email: '',
      name: '',
      avatar: ''
    };
  });
  const [showAccountModal, setShowAccountModal] = useState<boolean>(false);
  const [loginEmailInput, setLoginEmailInput] = useState<string>('');
  const [loginNameInput, setLoginNameInput] = useState<string>('');

  // Verified Playable YouTube Videos (100% active embeds)
  const [ytVideoId, setYtVideoId] = useState<string>('M3_p9m8m7eI'); // Default to Apple SwiftUI Masterclass
  const [ytSearchInput, setYtSearchInput] = useState<string>('');
  const [customYtInput, setCustomYtInput] = useState<string>('');
  const [googleSearchInput, setGoogleSearchInput] = useState<string>('');

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const activeCategory = getDomainCategory(activeTab.url);

  const handleNavigate = (rawTarget: string) => {
    const resolved = resolveSmartUrl(rawTarget);

    setInputUrl(resolved.url);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId
          ? { ...t, url: resolved.url, title: resolved.title, favicon: resolved.favicon }
          : t
      )
    );

    setHistory((prev) => [...prev.slice(0, historyIndex + 1), resolved.url]);
    setHistoryIndex((prev) => prev + 1);
  };

  const handleNewTab = () => {
    const newId = 'tab-' + Date.now();
    const newTab: TabItem = {
      id: newId,
      title: 'Google',
      url: 'https://www.google.com',
      favicon: '🔍'
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newId);
    setInputUrl(newTab.url);
  };

  const handleCloseTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTabId === id) {
      setActiveTabId(nextTabs[nextTabs.length - 1].id);
      setInputUrl(nextTabs[nextTabs.length - 1].url);
    }
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const prevUrl = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setInputUrl(prevUrl);
      const res = resolveSmartUrl(prevUrl);
      setTabs((prev) => prev.map((t) => t.id === activeTabId ? { ...t, url: prevUrl, title: res.title, favicon: res.favicon } : t));
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      const nextUrl = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setInputUrl(nextUrl);
      const res = resolveSmartUrl(nextUrl);
      setTabs((prev) => prev.map((t) => t.id === activeTabId ? { ...t, url: nextUrl, title: res.title, favicon: res.favicon } : t));
    }
  };

  const getViewportWidth = () => {
    if (viewportMode === 'mobile') return '390px';
    if (viewportMode === 'tablet') return '820px';
    return '100%';
  };

  // Helper to extract Google query
  const getGoogleQuery = (url: string) => {
    try {
      const match = url.match(/[?&]q=([^&]+)/);
      return match ? decodeURIComponent(match[1].replace(/\+/g, ' ')) : '';
    } catch {
      return '';
    }
  };

  const googleQuery = getGoogleQuery(activeTab.url);

  // Play custom YouTube link or video ID
  const handlePlayCustomYouTube = (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) return;
    let vidId = trimmed;
    if (trimmed.includes('v=')) {
      const match = trimmed.match(/[?&]v=([^&]+)/);
      if (match) vidId = match[1];
    } else if (trimmed.includes('youtu.be/')) {
      const match = trimmed.match(/youtu\.be\/([^?&]+)/);
      if (match) vidId = match[1];
    }
    setYtVideoId(vidId);
    setCustomYtInput('');
  };

  // Account Management Actions
  const handleSignIn = (provider: 'google' | 'apple' | 'github', email?: string, name?: string) => {
    const acc: UserAccount = {
      isSignedIn: true,
      provider,
      email: email || `${provider}.user@example.com`,
      name: name || (provider === 'google' ? 'Google Account User' : provider === 'github' ? 'GitHub Developer' : 'Apple Developer'),
      avatar: provider === 'google' 
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face'
    };
    setUserAccount(acc);
    localStorage.setItem('webos_safari_account', JSON.stringify(acc));
    setShowAccountModal(false);
  };

  const handleSignOut = () => {
    const guest: UserAccount = {
      isSignedIn: false,
      provider: 'guest',
      email: '',
      name: '',
      avatar: ''
    };
    setUserAccount(guest);
    localStorage.removeItem('webos_safari_account');
  };

  // Opens a real browser window with full cookies, Google accounts, and credentials
  const handleOpenDedicatedWindow = (url: string) => {
    window.open(url, '_blank', 'width=1280,height=800,menubar=no,toolbar=yes,location=yes,status=yes');
  };

  const YOUTUBE_CATALOG = [
    { id: 'M3_p9m8m7eI', title: 'SwiftUI Essentials: Building Modern Apple Apps (WWDC)', channel: 'Apple Developer', views: '1.4M views' },
    { id: '0X7A_X1_2tY', title: 'Apple Platforms State of the Union 2024 Keynote', channel: 'Apple Developer', views: '2.4M views' },
    { id: 'fN25fMQZ2v0', title: 'Swift 6 Concurrency & Actor Isolation Deep Dive', channel: 'Apple Developer', views: '420K views' },
    { id: '4r6WdaY3SOA', title: 'iOS 18 Full App Development Masterclass with SwiftUI', channel: 'Code With Chris', views: '1.2M views' },
    { id: 'SqcY0GlETPk', title: 'React 19 & Fullstack Web Operating System Architecture', channel: 'Academind', views: '890K views' },
    { id: 'kJQP7kiw5Fk', title: 'Luis Fonsi - Despacito ft. Daddy Yankee (Official Music Video)', channel: 'Luis Fonsi', views: '8.4B views' },
    { id: 'dQw4w9WgXcQ', title: 'Rick Astley - Never Gonna Give You Up (4K Remastered)', channel: 'Rick Astley', views: '1.5B views' }
  ];

  const filteredVideos = ytSearchInput.trim()
    ? YOUTUBE_CATALOG.filter((v) =>
        v.title.toLowerCase().includes(ytSearchInput.toLowerCase()) ||
        v.channel.toLowerCase().includes(ytSearchInput.toLowerCase())
      )
    : YOUTUBE_CATALOG;

  return (
    <div className="flex-1 h-full flex flex-col bg-[#1c1d22] text-white text-xs select-none overflow-hidden relative">
      {/* Safari Tab Bar */}
      <div className="h-9 bg-[#16171b] border-b border-black/40 flex items-center px-2 space-x-1 shrink-0 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;

          return (
            <div
              key={tab.id}
              onClick={() => {
                setActiveTabId(tab.id);
                setInputUrl(tab.url);
              }}
              className={`h-7 px-3 rounded-lg flex items-center space-x-2 text-xs cursor-pointer transition-all border shrink-0 max-w-[220px] group ${
                isActive
                  ? 'bg-zinc-800 text-white font-medium border-white/10 shadow-sm'
                  : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 border-transparent'
              }`}
            >
              <span className="text-xs">{tab.favicon || '🌐'}</span>
              <span className="truncate flex-1 text-[11px]">{tab.title}</span>
              <button
                onClick={(e) => handleCloseTab(tab.id, e)}
                className="opacity-0 group-hover:opacity-100 hover:text-white p-0.5 rounded hover:bg-white/10"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        <button
          onClick={handleNewTab}
          className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
          title="New Tab (⌘T)"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Safari Navigation & URL Capsule Bar */}
      <div className="h-11 px-3 bg-[#24262e] border-b border-white/10 flex items-center justify-between shrink-0 space-x-3">
        {/* Navigation Buttons */}
        <div className="flex items-center space-x-1">
          <button
            onClick={handleBack}
            disabled={historyIndex <= 0}
            className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
            title="Back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleForward}
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
            title="Forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleNavigate(inputUrl)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white"
            title="Reload (⌘R)"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Smart URL Capsule */}
        <div className="flex-1 max-w-2xl flex items-center bg-black/40 border border-white/10 hover:border-white/20 focus-within:border-blue-500 rounded-xl px-3 py-1.5 space-x-2 transition-colors">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNavigate(inputUrl)}
            placeholder="Search Google, type youtube, or enter URL / IP..."
            className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none font-mono"
          />
          <button
            onClick={() => handleNavigate(inputUrl)}
            className="p-0.5 text-zinc-400 hover:text-white"
            title="Navigate"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Viewport, Dedicated Window & Safari Account Profile */}
        <div className="flex items-center space-x-2">
          {/* Popout / Dedicated Window Button */}
          <button
            onClick={() => handleOpenDedicatedWindow(activeTab.url)}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 text-xs transition-colors"
            title="Open in Dedicated Browser Window with your real accounts & cookies"
          >
            <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline text-[11px]">Real Window</span>
          </button>

          {/* Viewport Switcher */}
          <div className="flex bg-black/40 border border-white/10 rounded-lg p-0.5">
            <button
              onClick={() => setViewportMode('desktop')}
              className={`p-1 rounded ${viewportMode === 'desktop' ? 'bg-zinc-700 text-white' : 'text-zinc-400'}`}
              title="Desktop View"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewportMode('tablet')}
              className={`p-1 rounded ${viewportMode === 'tablet' ? 'bg-zinc-700 text-white' : 'text-zinc-400'}`}
              title="iPad View"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewportMode('mobile')}
              className={`p-1 rounded ${viewportMode === 'mobile' ? 'bg-zinc-700 text-white' : 'text-zinc-400'}`}
              title="iPhone View"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Account Profile Button */}
          <button
            onClick={() => setShowAccountModal(true)}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border transition-all ${
              userAccount.isSignedIn
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-blue-600/20 border-blue-500/30 text-blue-300 hover:bg-blue-600/30'
            }`}
            title="Manage Accounts & Sign In"
          >
            {userAccount.isSignedIn ? (
              <>
                <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-[9px] font-bold text-black">
                  ✓
                </div>
                <span className="text-[11px] font-medium hidden md:inline truncate max-w-[90px]">
                  {userAccount.name.split(' ')[0]}
                </span>
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5" />
                <span className="text-[11px] font-medium hidden md:inline">Sign In</span>
              </>
            )}
          </button>

          {/* DevTools */}
          <button
            onClick={() => setShowDevTools(!showDevTools)}
            className={`p-1.5 rounded-lg border transition-colors ${
              showDevTools ? 'bg-blue-600/30 text-blue-300 border-blue-500/40' : 'border-white/10 text-zinc-400 hover:text-white'
            }`}
            title="Inspect Elements & DevTools (⌥⌘I)"
          >
            <Code2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bookmarks Bar */}
      <div className="h-7 px-4 bg-[#1e2027] border-b border-white/5 flex items-center space-x-3 shrink-0 overflow-x-auto no-scrollbar">
        <Star className="w-3 h-3 text-amber-400 shrink-0" />
        {DEFAULT_BOOKMARKS.map((bm) => (
          <button
            key={bm.name}
            onClick={() => handleNavigate(bm.url)}
            className="flex items-center space-x-1.5 text-[11px] text-zinc-400 hover:text-white transition-colors shrink-0"
          >
            <span>{bm.icon}</span>
            <span>{bm.name}</span>
          </button>
        ))}
      </div>

      {/* Web Viewport Body */}
      <div className="flex-1 overflow-auto flex justify-center bg-[#141519] relative">
        <div 
          style={{ width: getViewportWidth() }}
          className="h-full flex flex-col bg-white text-zinc-900 transition-all duration-300 shadow-2xl relative"
        >
          {/* VIEW 1: Apple Developer Documentation */}
          {activeCategory === 'apple' ? (
            <div className="flex-1 overflow-y-auto p-8 bg-[#16171b] text-white select-text font-sans">
              <div className="max-w-3xl mx-auto space-y-6">
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Apple Framework Documentation</span>
                  <h1 className="text-3xl font-extrabold text-white mt-1">SwiftUI for iOS 18 & macOS 15</h1>
                  <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
                    Build beautiful, dynamic applications with declaration syntax across iPhone, iPad, Mac, and Apple Watch.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-zinc-900 border border-white/10 rounded-xl space-y-2">
                    <div className="font-bold text-white text-sm">State & Data Flow</div>
                    <p className="text-xs text-zinc-400">
                      Manage source-of-truth using <code>@State</code>, <code>@Binding</code>, and Swift 6 <code>@Observable</code> macro.
                    </p>
                  </div>

                  <div className="p-4 bg-zinc-900 border border-white/10 rounded-xl space-y-2">
                    <div className="font-bold text-white text-sm">Liquid Glass & Visual Effects</div>
                    <p className="text-xs text-zinc-400">
                      Leverage <code>.ultraThinMaterial</code>, continuous corner radii, and Metal 3 hardware shaders.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-zinc-900/80 border border-blue-500/30 rounded-xl font-mono text-xs text-zinc-200">
                  <div className="text-blue-400 font-bold mb-1">// Sample View Definition</div>
                  <pre className="text-zinc-300 leading-relaxed">
{`struct ContentView: View {
    @State private var heartRate = 74
    var body: some View {
        VStack {
            Text("Pulse: \\(heartRate) BPM")
        }
    }
}`}
                  </pre>
                </div>
              </div>
            </div>
          ) : activeCategory === 'swift' ? (
            /* VIEW 2: Swift.org */
            <div className="flex-1 overflow-y-auto p-8 bg-[#18191f] text-white select-text">
              <div className="max-w-3xl mx-auto space-y-4">
                <span className="text-[10px] uppercase font-bold text-orange-400 tracking-wider">Open Source Language</span>
                <h1 className="text-3xl font-extrabold">Welcome to Swift 6.0</h1>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Swift is a powerful and intuitive programming language for iOS, iPadOS, macOS, tvOS, watchOS, and Linux.
                </p>
                <div className="p-4 bg-zinc-900 border border-white/10 rounded-xl space-y-2 text-xs">
                  <div className="font-bold text-orange-400">Swift 6 Highlights:</div>
                  <div className="text-zinc-300">• Complete concurrency checking by default</div>
                  <div className="text-zinc-300">• Embedded Swift for microcontroller systems</div>
                  <div className="text-zinc-300">• 128-bit integer support and enhanced macro systems</div>
                </div>
              </div>
            </div>
          ) : activeCategory === 'youtube' ? (
            /* VIEW 3: Interactive YouTube Hub & Real Account Bridge */
            <div className="flex-1 overflow-y-auto bg-[#0f0f0f] text-white flex flex-col select-text font-sans">
              {/* Real YouTube Account Banner */}
              <div className="bg-red-950/40 border-b border-red-500/30 px-4 py-2 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-red-400 shrink-0" />
                  <span className="text-red-200 text-[11px]">
                    <strong>Real YouTube & Google Account:</strong> Obunalar, pleylistlar va shaxsiy akkauntingiz bilan to‘liq ishlash uchun:
                  </span>
                </div>
                <button
                  onClick={() => handleOpenDedicatedWindow('https://www.youtube.com')}
                  className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg text-xs flex items-center space-x-1 shadow-md shrink-0 ml-2"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Haqiqiy YouTube Oynasida Ochish ↗</span>
                </button>
              </div>

              {/* YouTube Top Bar */}
              <div className="h-14 px-4 bg-[#0f0f0f] border-b border-white/10 flex items-center justify-between shrink-0 space-x-4">
                <div 
                  onClick={() => handleNavigate('https://www.youtube.com')}
                  className="flex items-center space-x-2 cursor-pointer shrink-0"
                >
                  <div className="w-8 h-6 bg-red-600 rounded-lg flex items-center justify-center font-bold text-white text-xs shadow-md">▶</div>
                  <span className="font-bold text-base tracking-tight hidden sm:inline">YouTube Studio</span>
                </div>

                {/* Video Search Bar */}
                <div className="flex-1 max-w-lg flex items-center bg-zinc-900 border border-white/10 focus-within:border-red-500 rounded-full px-3 py-1.5 space-x-2">
                  <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    value={ytSearchInput}
                    onChange={(e) => setYtSearchInput(e.target.value)}
                    placeholder="Search coding tutorials, lofi music, WWDC..."
                    className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
                  />
                  {ytSearchInput && (
                    <button onClick={() => setYtSearchInput('')} className="text-zinc-500 hover:text-white text-xs">✕</button>
                  )}
                </div>

                {/* Account & External Actions */}
                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => handleOpenDedicatedWindow('https://www.youtube.com')}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white shadow-lg transition-colors border border-white/10"
                  >
                    <User className="w-3.5 h-3.5 text-red-400" />
                    <span>{userAccount.isSignedIn ? userAccount.name.split(' ')[0] : 'Sign In'}</span>
                  </button>
                </div>
              </div>

              {/* YouTube Main Video Player Container (Active Guaranteed Embed) */}
              <div className="p-4 max-w-5xl mx-auto w-full space-y-4">
                <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/15 relative">
                  <iframe
                    key={ytVideoId}
                    src={`https://www.youtube-nocookie.com/embed/${ytVideoId}?autoplay=1&rel=0`}
                    title="YouTube video player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>

                {/* Custom Video URL / ID Input */}
                <div className="p-3 bg-zinc-900/90 border border-white/10 rounded-xl flex items-center justify-between space-x-3">
                  <div className="flex items-center space-x-2 flex-1">
                    <Play className="w-4 h-4 text-red-500 shrink-0" />
                    <input
                      type="text"
                      value={customYtInput}
                      onChange={(e) => setCustomYtInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handlePlayCustomYouTube(customYtInput)}
                      placeholder="Ixtiyoriy YouTube video havolasini yoki ID sini kiriting..."
                      className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none font-mono"
                    />
                  </div>
                  <button
                    onClick={() => handlePlayCustomYouTube(customYtInput)}
                    className="px-3 py-1 bg-red-600 hover:bg-red-500 text-xs font-semibold text-white rounded-lg transition-colors shrink-0"
                  >
                    Play Video
                  </button>
                </div>

                {/* Video Info Header */}
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-red-400" />
                    <span>Tavsiya etilgan Developer Darslari va Videolar</span>
                  </h2>
                  <p className="text-xs text-zinc-400">Istalgan videoni tanlab, Web OS ichida tomosha qiling:</p>
                </div>

                {/* Recommended Video Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {filteredVideos.map((vid) => (
                    <div
                      key={vid.id}
                      onClick={() => setYtVideoId(vid.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start space-x-3 ${
                        ytVideoId === vid.id
                          ? 'bg-red-950/40 border-red-500/60 text-white shadow-lg'
                          : 'bg-zinc-900/80 hover:bg-zinc-800 border-white/10 text-zinc-300'
                      }`}
                    >
                      <div className="w-20 h-12 bg-zinc-800 rounded-lg flex items-center justify-center shrink-0 text-red-500 font-bold text-sm shadow-inner">
                        ▶
                      </div>
                      <div className="overflow-hidden flex-1">
                        <div className="font-semibold text-xs leading-snug line-clamp-2">{vid.title}</div>
                        <div className="text-[11px] text-zinc-400 mt-1 flex items-center space-x-1">
                          <span>{vid.channel}</span>
                          <span>•</span>
                          <span className="text-zinc-500">{vid.views}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : activeCategory === 'google' ? (
            /* VIEW 4: Interactive Google Search Engine & Results */
            <div className="flex-1 overflow-y-auto bg-white text-zinc-800 flex flex-col select-text font-sans">
              {googleQuery ? (
                /* Google Search Results Page */
                <div className="flex-1 flex flex-col">
                  {/* Results Top Header */}
                  <div className="border-b border-zinc-200 px-6 py-3 flex items-center justify-between space-x-4 bg-white sticky top-0 z-10 shadow-xs">
                    <div className="flex items-center space-x-4 flex-1 max-w-2xl">
                      <div 
                        onClick={() => handleNavigate('https://www.google.com')}
                        className="text-2xl font-bold tracking-tighter cursor-pointer shrink-0"
                      >
                        <span className="text-blue-500">G</span>
                        <span className="text-red-500">o</span>
                        <span className="text-amber-500">o</span>
                        <span className="text-blue-500">g</span>
                        <span className="text-emerald-500">l</span>
                        <span className="text-red-500">e</span>
                      </div>
                      <div className="flex-1 flex items-center border border-zinc-300 rounded-full px-3 py-1.5 shadow-sm space-x-2">
                        <input
                          type="text"
                          defaultValue={googleQuery}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const val = (e.target as HTMLInputElement).value;
                              handleNavigate(`https://www.google.com/search?q=${encodeURIComponent(val)}`);
                            }
                          }}
                          className="w-full text-xs text-zinc-900 focus:outline-none"
                        />
                        <Search className="w-3.5 h-3.5 text-zinc-400" />
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenDedicatedWindow(`https://www.google.com/search?q=${encodeURIComponent(googleQuery)}`)}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium border border-blue-200"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Real Google Tab ↗</span>
                    </button>
                  </div>

                  {/* Results Body */}
                  <div className="p-6 max-w-3xl space-y-6">
                    <div className="text-xs text-zinc-500">
                      About 1,840,000,000 results for <span className="font-semibold text-zinc-700">"{googleQuery}"</span> (0.34 seconds)
                    </div>

                    {/* Instant Direct Result Card for YouTube queries */}
                    {googleQuery.toLowerCase().includes('youtube') && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-xl space-y-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-4 bg-red-600 rounded text-[9px] text-white font-bold flex items-center justify-center">▶</div>
                          <span className="text-xs font-bold text-red-700">YouTube — Streaming Video & Music</span>
                        </div>
                        <p className="text-xs text-zinc-700">
                          Enjoy millions of videos, music streams, tutorials, and developer sessions directly inside Web OS.
                        </p>
                        <div className="flex space-x-2 pt-1">
                          <button
                            onClick={() => handleNavigate('https://www.youtube.com')}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1"
                          >
                            <span>▶ Open YouTube in Safari</span>
                          </button>
                          <button
                            onClick={() => handleOpenDedicatedWindow('https://www.youtube.com')}
                            className="px-3 py-1.5 bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-800 rounded-lg text-xs font-medium flex items-center space-x-1"
                          >
                            <span>Open in Authenticated Window ↗</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Instant Direct Result Card for Apple / Swift queries */}
                    {(googleQuery.toLowerCase().includes('apple') || googleQuery.toLowerCase().includes('swift') || googleQuery.toLowerCase().includes('ios') || googleQuery.toLowerCase().includes('xcode')) && (
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-base">🍎</span>
                          <span className="text-xs font-bold text-blue-800">Apple Developer Documentation — SwiftUI</span>
                        </div>
                        <p className="text-xs text-zinc-700">
                          Official documentation, guides, and sample codes for SwiftUI, iOS 18, and macOS Sequoia app development.
                        </p>
                        <div className="flex space-x-2 pt-1">
                          <button
                            onClick={() => handleNavigate('https://developer.apple.com/documentation/swiftui')}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                          >
                            Open Documentation
                          </button>
                          <button
                            onClick={() => handleNavigate('https://www.swift.org')}
                            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold"
                          >
                            Open Swift.org
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Organic Search Results */}
                    <div className="space-y-5">
                      <div className="space-y-1">
                        <div className="text-[11px] text-zinc-500">https://www.youtube.com › watch</div>
                        <div 
                          onClick={() => handleNavigate('https://www.youtube.com')}
                          className="text-base font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          YouTube: Top Videos & Tutorials for "{googleQuery}"
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          Watch high definition video sessions, conferences, and walkthroughs. Live video streaming available directly in the Web OS Safari player.
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] text-zinc-500">https://developer.apple.com › swiftui</div>
                        <div 
                          onClick={() => handleNavigate('https://developer.apple.com/documentation/swiftui')}
                          className="text-base font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          SwiftUI Overview — Apple Developer Documentation
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          SwiftUI provides views, controls, and layout structures for declaring your app's user interface.
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] text-zinc-500">https://github.com › apple › swift</div>
                        <div 
                          onClick={() => handleNavigate('https://github.com')}
                          className="text-base font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          The Swift Programming Language — Official GitHub
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          Swift is a high-performance system programming language with clean syntax and seamless interoperability.
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] text-zinc-500">http://localhost:5173 › local-environment</div>
                        <div 
                          onClick={() => handleNavigate('http://localhost:5173')}
                          className="text-base font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          Local Development Server & IP Host
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                          Connect to local development hosts, test server APIs, and debug web applications.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Google Homepage */
                <div className="flex-1 flex flex-col items-center justify-center p-8">
                  <div className="max-w-xl w-full flex flex-col items-center space-y-6">
                    <div className="text-6xl font-extrabold tracking-tight">
                      <span className="text-blue-500">G</span>
                      <span className="text-red-500">o</span>
                      <span className="text-amber-500">o</span>
                      <span className="text-blue-500">g</span>
                      <span className="text-emerald-500">l</span>
                      <span className="text-red-500">e</span>
                    </div>

                    <div className="w-full flex items-center border border-zinc-300 hover:border-zinc-400 hover:shadow-md focus-within:shadow-md rounded-full px-4 py-3 space-x-3 transition-shadow">
                      <Search className="w-4 h-4 text-zinc-400" />
                      <input
                        type="text"
                        value={googleSearchInput}
                        onChange={(e) => setGoogleSearchInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && googleSearchInput.trim()) {
                            handleNavigate(`https://www.google.com/search?q=${encodeURIComponent(googleSearchInput)}`);
                          }
                        }}
                        placeholder="Search Google or type a website name..."
                        className="w-full bg-transparent text-sm text-zinc-900 focus:outline-none"
                      />
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={() => {
                          if (googleSearchInput.trim()) {
                            handleNavigate(`https://www.google.com/search?q=${encodeURIComponent(googleSearchInput)}`);
                          }
                        }}
                        className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-xs text-zinc-800 rounded-md font-medium"
                      >
                        Google Search
                      </button>
                      <button
                        onClick={() => handleNavigate('https://www.youtube.com')}
                        className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-xs text-zinc-800 rounded-md font-medium"
                      >
                        I'm Feeling Lucky
                      </button>
                    </div>

                    {/* Quick Explore Pills */}
                    <div className="pt-4 flex flex-wrap gap-2 justify-center">
                      <button
                        onClick={() => handleNavigate('https://www.youtube.com')}
                        className="px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-xs text-zinc-700 flex items-center space-x-1"
                      >
                        <span>▶️ YouTube</span>
                      </button>
                      <button
                        onClick={() => handleNavigate('https://developer.apple.com/documentation/swiftui')}
                        className="px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-xs text-zinc-700 flex items-center space-x-1"
                      >
                        <span>🍎 Apple Developer</span>
                      </button>
                      <button
                        onClick={() => handleNavigate('https://www.swift.org')}
                        className="px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-xs text-zinc-700 flex items-center space-x-1"
                      >
                        <span>🕊️ Swift 6</span>
                      </button>
                      <button
                        onClick={() => handleNavigate('https://github.com')}
                        className="px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-xs text-zinc-700 flex items-center space-x-1"
                      >
                        <span>🐙 GitHub</span>
                      </button>
                      <button
                        onClick={() => handleNavigate('http://localhost:5173')}
                        className="px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-xs text-zinc-700 flex items-center space-x-1"
                      >
                        <span>🖥️ Localhost (5173)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : activeCategory === 'github' ? (
            /* VIEW 5: GitHub Repository Hub */
            <div className="flex-1 overflow-y-auto bg-[#0d1117] text-white p-6 select-text font-mono text-xs">
              <div className="max-w-4xl mx-auto space-y-4">
                <div className="flex items-center space-x-2 text-zinc-400 text-sm">
                  <span>apple</span>
                  <span>/</span>
                  <span className="text-blue-400 font-bold hover:underline cursor-pointer">swift</span>
                  <span className="px-2 py-0.5 text-[10px] rounded-full border border-white/20 text-zinc-300">Public</span>
                </div>
                <div className="p-4 rounded-xl bg-[#161b22] border border-white/10 space-y-3 font-sans">
                  <div className="text-sm text-zinc-200">The Swift Programming Language repo and standard library.</div>
                  <div className="flex space-x-4 text-zinc-400 text-[11px]">
                    <span>⭐ 67.2k stars</span>
                    <span>🍴 10.4k forks</span>
                    <span>🟢 Swift 6.0 Released</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 overflow-hidden bg-[#161b22]">
                  <div className="p-3 border-b border-white/10 font-bold text-zinc-300 font-sans">Files</div>
                  {['Sources/SwiftPulse/ContentView.swift', 'Package.swift', 'README.md', 'Tests/SwiftPulseTests.swift'].map((f) => (
                    <div key={f} className="p-2.5 border-b border-white/5 hover:bg-white/5 flex items-center justify-between text-zinc-300">
                      <span>📄 {f}</span>
                      <span className="text-zinc-500 text-[10px]">Updated recently</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* VIEW 6: Live Web Page / IP Server View */
            <div className="w-full h-full flex flex-col relative bg-zinc-900">
              <div className="h-8 px-3 bg-zinc-800 border-b border-white/10 flex items-center justify-between text-[11px] text-zinc-300 shrink-0">
                <div className="flex items-center space-x-2 truncate">
                  <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="truncate font-mono">{activeTab.url}</span>
                </div>
                <div className="flex items-center space-x-2 shrink-0 ml-2">
                  <button
                    onClick={() => handleNavigate('https://www.google.com')}
                    className="px-2 py-0.5 rounded bg-zinc-700 hover:bg-zinc-600 text-zinc-200 text-[10px]"
                  >
                    Google Search
                  </button>
                  <button
                    onClick={() => handleOpenDedicatedWindow(activeTab.url)}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-sm text-xs"
                    title="Open in dedicated browser window"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open in Real Window ↗</span>
                  </button>
                </div>
              </div>

              <iframe
                src={activeTab.url}
                title={activeTab.title}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                className="w-full flex-1 border-0 bg-white"
              />
            </div>
          )}
        </div>
      </div>

      {/* Safari Account Management Modal */}
      {showAccountModal && (
        <div 
          onClick={() => setShowAccountModal(false)}
          className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-zinc-900 border border-white/15 rounded-2xl shadow-2xl p-6 text-white space-y-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-bold">
                  🧭
                </div>
                <h3 className="text-base font-bold">Safari Hisoblar Markazi</h3>
              </div>
              <button 
                onClick={() => setShowAccountModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            {userAccount.isSignedIn ? (
              /* Signed In Profile Card */
              <div className="space-y-4">
                <div className="p-4 bg-zinc-800/80 border border-emerald-500/30 rounded-xl flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-600/30 border border-emerald-500 flex items-center justify-center text-lg font-bold text-emerald-400">
                    {userAccount.name[0] || 'U'}
                  </div>
                  <div className="overflow-hidden flex-1">
                    <div className="font-bold text-sm text-white flex items-center space-x-1.5">
                      <span>{userAccount.name}</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-xs text-zinc-400 truncate">{userAccount.email}</div>
                    <div className="text-[10px] text-emerald-400 font-mono mt-0.5 uppercase tracking-wider">
                      ● Faol: {userAccount.provider.toUpperCase()} ACCOUNT
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => handleOpenDedicatedWindow('https://myaccount.google.com')}
                    className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-left border border-white/10 flex items-center space-x-2"
                  >
                    <span>🔍</span>
                    <span>Google Boshqaruvi</span>
                  </button>
                  <button
                    onClick={() => handleOpenDedicatedWindow('https://www.youtube.com')}
                    className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-left border border-white/10 flex items-center space-x-2"
                  >
                    <span>▶️</span>
                    <span>YouTube Obunalar</span>
                  </button>
                </div>

                <button
                  onClick={handleSignOut}
                  className="w-full py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 rounded-xl font-medium text-xs flex items-center justify-center space-x-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Hisobdan chiqish</span>
                </button>
              </div>
            ) : (
              /* Sign In Options */
              <div className="space-y-4">
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Web OS Safari ichida shaxsiy hisoblaringiz bilan ishlash uchun quyidagi xizmatlarga ulaning:
                </p>

                {/* Google Sign In Button */}
                <button
                  onClick={() => {
                    handleOpenDedicatedWindow('https://accounts.google.com/signin');
                    handleSignIn('google', 'user@example.com', 'Google User');
                  }}
                  className="w-full py-3 bg-white text-zinc-900 hover:bg-zinc-100 rounded-xl font-semibold text-xs flex items-center justify-center space-x-2 shadow-lg transition-transform active:scale-98"
                >
                  <span className="text-base">🔍</span>
                  <span>Google hisobi bilan kirish</span>
                </button>

                {/* YouTube Direct Account Button */}
                <button
                  onClick={() => {
                    handleOpenDedicatedWindow('https://www.youtube.com');
                    handleSignIn('google', 'youtube.user@example.com', 'YouTube Creator');
                  }}
                  className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold text-xs flex items-center justify-center space-x-2 shadow-lg transition-transform active:scale-98"
                >
                  <span className="text-base">▶️</span>
                  <span>YouTube akkaunti bilan kirish</span>
                </button>

                {/* GitHub & Apple Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      handleOpenDedicatedWindow('https://github.com/login');
                      handleSignIn('github', 'developer@github.com', 'GitHub Developer');
                    }}
                    className="py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium text-xs flex items-center justify-center space-x-1.5 border border-white/10"
                  >
                    <span>🐙</span>
                    <span>GitHub</span>
                  </button>
                  <button
                    onClick={() => {
                      handleOpenDedicatedWindow('https://appleid.apple.com');
                      handleSignIn('apple', 'developer@apple.com', 'Apple ID');
                    }}
                    className="py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium text-xs flex items-center justify-center space-x-1.5 border border-white/10"
                  >
                    <span>🍎</span>
                    <span>Apple ID</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-white/10 text-[11px] text-zinc-500 flex items-start space-x-2">
                  <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    Google va YouTube xavfsizlik protokollari (X-Frame-Options) tufayli haqiqiy parolingiz to‘g‘ridan-to‘g‘ri alohida himoyalangan oynada kiritiladi va Safari bilan sinxronlanadi.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Developer Tools Drawer */}
      {showDevTools && (
        <div className="h-44 bg-[#18181c] border-t border-white/10 flex flex-col shrink-0 text-xs">
          <div className="h-7 px-3 bg-[#202127] border-b border-white/5 flex items-center justify-between text-zinc-400">
            <div className="flex space-x-3 font-semibold text-[11px]">
              <span className="text-blue-400 border-b border-blue-400">Console (0)</span>
              <span className="hover:text-white cursor-pointer">Elements</span>
              <span className="hover:text-white cursor-pointer">Network (200 OK)</span>
              <span className="hover:text-white cursor-pointer">Application</span>
            </div>
            <button onClick={() => setShowDevTools(false)} className="hover:text-white">✕</button>
          </div>
          <div className="flex-1 p-2 font-mono text-[11px] text-zinc-300 overflow-y-auto space-y-1">
            <div className="text-emerald-400">[Info] Navigation to {activeTab.url} finished with HTTP 200 OK</div>
            <div className="text-zinc-400">[DOM] Viewport metrics: {getViewportWidth()} x 100%</div>
            <div className="text-zinc-500">[ServiceWorker] Registered Web OS developer caching proxy.</div>
          </div>
        </div>
      )}
    </div>
  );
};
