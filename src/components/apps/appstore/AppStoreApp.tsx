import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Sparkles, 
  Hammer, 
  Code2, 
  Layers, 
  Terminal, 
  Check, 
  Download, 
  Star,
  ExternalLink
} from 'lucide-react';

interface ExtensionItem {
  id: string;
  name: string;
  category: string;
  rating: number;
  description: string;
  iconBg: string;
  installed: boolean;
  version: string;
}

const EXTENSIONS: ExtensionItem[] = [
  {
    id: 'swift-toolchain',
    name: 'Swift 6.0 Official Toolchain',
    category: 'Developer Tools',
    rating: 4.9,
    description: 'Complete Swift compiler, concurrency model, and package manager support for Web OS.',
    iconBg: 'from-orange-500 to-red-600',
    installed: true,
    version: '6.0.2'
  },
  {
    id: 'sourcekit-lsp',
    name: 'SourceKit-LSP Language Server',
    category: 'Developer Tools',
    rating: 4.8,
    description: 'IntelliSense, jump-to-definition, hover diagnostics, and autocomplete for Swift and C++.',
    iconBg: 'from-blue-600 to-indigo-600',
    installed: true,
    version: '1.2.0'
  },
  {
    id: 'pyodide-wasm',
    name: 'Pyodide Python 3.12 WebAssembly',
    category: 'Languages & Runtimes',
    rating: 4.7,
    description: 'Run Python scripts, NumPy, and scientific data computing directly inside your browser.',
    iconBg: 'from-yellow-500 to-blue-600',
    installed: true,
    version: '0.26.2'
  },
  {
    id: 'sf-symbols',
    name: 'Apple SF Symbols 6 Library',
    category: 'Design & Graphics',
    rating: 5.0,
    description: 'Over 6,000 vector iconography glyphs with rendering modes and animation presets.',
    iconBg: 'from-sky-400 to-blue-600',
    installed: false,
    version: '6.0.0'
  },
  {
    id: 'metal-shaders',
    name: 'Metal 3 Shading Language Pack',
    category: 'Graphics & GPU',
    rating: 4.9,
    description: 'MSL shader syntax highlighting, Metal pipeline templates, and live GLSL/MSL transpiler.',
    iconBg: 'from-purple-600 to-pink-600',
    installed: false,
    version: '3.1.0'
  },
  {
    id: 'tailwind-intellisense',
    name: 'Tailwind CSS IntelliSense',
    category: 'Web Development',
    rating: 4.8,
    description: 'Advanced utility class autocomplete, linting, and color previews in Code Studio.',
    iconBg: 'from-teal-400 to-sky-500',
    installed: true,
    version: '0.11.0'
  }
];

export const AppStoreApp: React.FC = () => {
  const [items, setItems] = useState<ExtensionItem[]>(EXTENSIONS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleInstallToggle = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, installed: !item.installed } : item
      )
    );
  };

  const filteredItems = items.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex-1 h-full flex bg-[#16171b] text-white select-none overflow-hidden font-sans">
      {/* Sidebar Categories */}
      <div className="w-52 bg-[#1b1c22] border-r border-black/40 p-3 flex flex-col justify-between shrink-0">
        <div className="space-y-1">
          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider px-2 py-1">App Store</div>
          {['All', 'Developer Tools', 'Languages & Runtimes', 'Design & Graphics', 'Web Development'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-[11px] text-zinc-400 space-y-1">
          <div className="flex items-center space-x-1.5 text-white font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Developer Verified</span>
          </div>
          <div className="text-[10px] text-zinc-500">All tools are pre-tested for web and sandbox isolation.</div>
        </div>
      </div>

      {/* Main Catalog View */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Search Bar */}
        <div className="h-12 px-6 bg-[#1a1b21] border-b border-white/5 flex items-center justify-between shrink-0">
          <h2 className="text-sm font-bold text-white">Extensions & Packages ({filteredItems.length})</h2>
          <div className="flex items-center bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 space-x-2 w-64">
            <Search className="w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search App Store..."
              className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Extensions Cards Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-4 bg-zinc-900/60 hover:bg-zinc-900/90 border border-white/10 rounded-2xl flex flex-col justify-between space-y-3 shadow-lg transition-all"
            >
              <div className="flex items-start space-x-3.5">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${item.iconBg} flex items-center justify-center text-white shrink-0 shadow-md`}>
                  <Hammer className="w-6 h-6" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs text-white truncate">{item.name}</h3>
                    <span className="text-[10px] text-zinc-500 font-mono">v{item.version}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-[11px] text-amber-400 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{item.rating}</span>
                    <span className="text-zinc-500">• {item.category}</span>
                  </div>
                  <p className="text-zinc-400 text-[11px] mt-1.5 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Install / Open Button */}
              <div className="flex justify-end pt-1">
                <button
                  onClick={() => handleInstallToggle(item.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                    item.installed
                      ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30'
                  }`}
                >
                  {item.installed ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Installed</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3 h-3" />
                      <span>Get</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
