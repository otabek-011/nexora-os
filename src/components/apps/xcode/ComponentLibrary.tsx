import React, { useState } from 'react';
import { useVFSStore } from '../../../stores/vfsStore';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { 
  Plus, 
  Search, 
  Layers, 
  Square, 
  Type, 
  ToggleLeft, 
  Sliders, 
  Compass, 
  Image as ImageIcon,
  Check
} from 'lucide-react';

interface ComponentItem {
  name: string;
  category: 'Layout' | 'Controls' | 'Display' | 'Navigation';
  description: string;
  snippet: string;
  icon: React.ReactNode;
}

const SWIFTUI_LIBRARY: ComponentItem[] = [
  {
    name: 'VStack',
    category: 'Layout',
    description: 'A view that arranges its subviews in a vertical line.',
    snippet: `VStack(spacing: 16) {\n    Text("Item 1")\n    Text("Item 2")\n}`,
    icon: <Layers className="w-4 h-4 text-blue-400" />
  },
  {
    name: 'HStack',
    category: 'Layout',
    description: 'A view that arranges its subviews in a horizontal line.',
    snippet: `HStack(spacing: 12) {\n    Image(systemName: "star.fill")\n    Text("Featured")\n}`,
    icon: <Layers className="w-4 h-4 text-sky-400" />
  },
  {
    name: 'ZStack',
    category: 'Layout',
    description: 'A view that overlays its subviews, aligning them in both axes.',
    snippet: `ZStack {\n    RoundedRectangle(cornerRadius: 16)\n        .fill(.ultraThinMaterial)\n    Text("Card Content")\n}`,
    icon: <Layers className="w-4 h-4 text-indigo-400" />
  },
  {
    name: 'Button',
    category: 'Controls',
    description: 'A control that initiates an action.',
    snippet: `Button(action: {\n    // action\n}) {\n    Text("Action Button")\n        .font(.headline)\n        .foregroundColor(.white)\n        .padding()\n        .background(Color.blue)\n        .cornerRadius(12)\n}`,
    icon: <Square className="w-4 h-4 text-emerald-400" />
  },
  {
    name: 'Toggle',
    category: 'Controls',
    description: 'A control that toggles between on and off states.',
    snippet: `@State private var isEnabled = true\n// In body:\nToggle("Enable Notifications", isOn: $isEnabled)`,
    icon: <ToggleLeft className="w-4 h-4 text-emerald-400" />
  },
  {
    name: 'Slider',
    category: 'Controls',
    description: 'A control for selecting a value from a bounded linear range.',
    snippet: `@State private var volume: Double = 50\n// In body:\nSlider(value: $volume, in: 0...100)`,
    icon: <Sliders className="w-4 h-4 text-amber-400" />
  },
  {
    name: 'NavigationStack',
    category: 'Navigation',
    description: 'A view that displays a root view and enables you to present additional views over the root.',
    snippet: `NavigationStack {\n    List {\n        Text("Destination Item")\n    }\n    .navigationTitle("Main Library")\n}`,
    icon: <Compass className="w-4 h-4 text-purple-400" />
  },
  {
    name: 'AsyncImage',
    category: 'Display',
    description: 'A view that asynchronously loads and displays an image.',
    snippet: `AsyncImage(url: URL(string: "https://example.com/icon.png")) {\n    image in image.resizable()\n} placeholder: {\n    ProgressView()\n}\n.frame(width: 60, height: 60)`,
    icon: <ImageIcon className="w-4 h-4 text-pink-400" />
  }
];

export const ComponentLibrary: React.FC = () => {
  const { toggleLibrary, activeFilePath } = useXcodeStore();
  const { getFileContent, setFileContent } = useVFSStore();
  const [search, setSearch] = useState('');
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const filtered = SWIFTUI_LIBRARY.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleInsertSnippet = async (item: ComponentItem) => {
    if (!activeFilePath) return;
    const current = getFileContent(activeFilePath) || '';
    const insertion = `\n    // Inserted: ${item.name}\n    ${item.snippet.replace(/\n/g, '\n    ')}\n`;
    const updated = current + insertion;
    await setFileContent(activeFilePath, updated);
    setCopiedName(item.name);
    setTimeout(() => setCopiedName(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-[99995] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => toggleLibrary(false)}>
      <div 
        className="w-[520px] max-h-[580px] bg-zinc-900/95 border border-white/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-xs text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Plus className="w-4 h-4 text-blue-400" />
            <span className="font-semibold text-sm">SwiftUI Views & Modifiers Library</span>
          </div>
          <button 
            onClick={() => toggleLibrary(false)}
            className="text-zinc-400 hover:text-white px-2 py-0.5 rounded hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-white/10">
          <div className="flex items-center bg-zinc-800/80 border border-white/10 rounded-lg px-3 py-1.5">
            <Search className="w-3.5 h-3.5 text-zinc-400 mr-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SwiftUI components, modifiers, controls..."
              className="w-full bg-transparent text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.map((item) => (
            <div
              key={item.name}
              className="p-3 bg-zinc-800/40 hover:bg-zinc-800/80 border border-white/5 hover:border-blue-500/30 rounded-xl transition-all flex items-start justify-between group"
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-zinc-800 border border-white/10 group-hover:bg-zinc-700">
                  {item.icon}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-white text-sm">{item.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-zinc-400 font-mono">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-zinc-400 text-[11px] mt-0.5">{item.description}</p>
                  <pre className="mt-2 p-2 rounded bg-black/40 text-[10px] font-mono text-zinc-300 overflow-x-auto border border-white/5">
                    {item.snippet}
                  </pre>
                </div>
              </div>

              <button
                onClick={() => handleInsertSnippet(item)}
                className="shrink-0 ml-3 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-[11px] flex items-center space-x-1 transition-colors"
              >
                {copiedName === item.name ? (
                  <>
                    <Check className="w-3 h-3 text-white" />
                    <span>Inserted!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
                    <span>Insert</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
