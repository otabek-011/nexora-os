import React, { useState, useEffect } from 'react';
import { useVFSStore } from '../../../stores/vfsStore';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Search, 
  Folder, 
  Code, 
  Sparkles, 
  CheckSquare,
  Clock,
  Pin
} from 'lucide-react';

interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
  category: string;
}

const DEFAULT_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Swift 6 Concurrency Migration',
    content: `# Swift 6 Concurrency Checklist\n\n- [x] Enable strict concurrency checking in Build Settings\n- [x] Migrate Singleton NetworkClient to Swift 6 \`actor NetworkClient\`\n- [ ] Isolate UI view models with \`@MainActor\`\n- [ ] Use Sendable closures for background dispatch\n\n\`\`\`swift\nactor CoreSyncEngine {\n    private var cache: [String: Data] = [:]\n    func update(key: String, data: Data) {\n        cache[key] = data\n    }\n}\n\`\`\``,
    updatedAt: Date.now() - 3600000,
    category: 'Swift Snippets'
  },
  {
    id: 'note-2',
    title: 'iOS 18 Liquid Glass Design System',
    content: `# Liquid Glass Shader Specifications\n\nUtilize Metal 3 programmable fragments for continuous curvature and dynamic specular refractions.\n\n- Blur radius: 45px\n- Surface tint: ultraThinMaterial (dark)\n- Border highlight: rgba(255, 255, 255, 0.18)\n- Corner radius: 24px (continuous squircle)`,
    updatedAt: Date.now() - 7200000,
    category: 'Architecture'
  },
  {
    id: 'note-3',
    title: 'Xcode Cloud CI/CD Notes',
    content: `# Xcode Cloud Production Workflow\n\nTrigger builds automatically on:\n- \`git push origin main\`\n- Tag releases \`v*.*.*\`\n\nArtifact outputs:\n- \`SwiftPulse.ipa\` (App Store distribution)\n- dSYM symbolication bundles`,
    updatedAt: Date.now() - 14400000,
    category: 'Quick Notes'
  }
];

export const NotesApp: React.FC = () => {
  const [notes, setNotes] = useState<NoteItem[]>(DEFAULT_NOTES);
  const [selectedNoteId, setSelectedNoteId] = useState<string>('note-1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFolder, setSelectedFolder] = useState<string>('All');
  const { createFile, setFileContent } = useVFSStore();

  const activeNote = notes.find((n) => n.id === selectedNoteId) || notes[0];

  const handleUpdateContent = (text: string) => {
    const firstLine = text.split('\n')[0].replace(/^#*\s*/, '').trim() || 'Untitled Note';
    setNotes((prev) =>
      prev.map((n) =>
        n.id === selectedNoteId
          ? { ...n, title: firstLine, content: text, updatedAt: Date.now() }
          : n
      )
    );

    // Save to VFS
    const filePath = `/Developer/Notes/${activeNote.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.md`;
    createFile(filePath, text).catch(() => {
      setFileContent(filePath, text).catch(() => {});
    });
  };

  const handleCreateNote = () => {
    const newNote: NoteItem = {
      id: 'note-' + Date.now(),
      title: 'New Note',
      content: '# New Note\n\nType your developer thoughts here...',
      updatedAt: Date.now(),
      category: selectedFolder === 'All' ? 'Quick Notes' : selectedFolder
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
  };

  const handleDeleteNote = (id: string) => {
    if (notes.length <= 1) return;
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    setSelectedNoteId(next[0].id);
  };

  const filteredNotes = notes.filter((n) => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = selectedFolder === 'All' || n.category === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  return (
    <div className="flex-1 h-full flex bg-[#1e1e24] text-white text-xs select-none overflow-hidden font-sans">
      {/* 1. Folders Sidebar */}
      <div className="w-48 bg-[#18181d] border-r border-black/40 p-2.5 flex flex-col justify-between shrink-0">
        <div className="space-y-1">
          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider px-2 py-1">iCloud Notes</div>
          {['All', 'Quick Notes', 'Swift Snippets', 'Architecture'].map((f) => (
            <button
              key={f}
              onClick={() => setSelectedFolder(f)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center space-x-2 text-xs transition-colors ${
                selectedFolder === f
                  ? 'bg-amber-600/30 text-amber-300 font-medium border border-amber-500/30'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <Folder className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate">{f}</span>
            </button>
          ))}
        </div>

        <div className="p-2 bg-black/40 rounded-xl border border-white/5 text-[10px] text-zinc-500 space-y-1">
          <div className="flex items-center space-x-1 text-zinc-400 font-semibold">
            <Clock className="w-3 h-3 text-amber-400" />
            <span>Auto-synced</span>
          </div>
          <div>Saved locally to VFS /Developer/Notes</div>
        </div>
      </div>

      {/* 2. Notes List Sidebar */}
      <div className="w-56 bg-[#16171b] border-r border-white/5 flex flex-col shrink-0">
        {/* Search & Actions */}
        <div className="p-2 border-b border-white/5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-zinc-300">Notes ({filteredNotes.length})</span>
            <div className="flex space-x-1">
              <button
                onClick={handleCreateNote}
                className="p-1 rounded-lg hover:bg-white/10 text-amber-400 hover:text-amber-300"
                title="New Note (⌘N)"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDeleteNote(selectedNoteId)}
                className="p-1 rounded-lg hover:bg-white/10 text-zinc-500 hover:text-red-400"
                title="Delete Selected Note"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center bg-black/40 border border-white/10 rounded-lg px-2 py-1 space-x-1.5">
            <Search className="w-3 h-3 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Notes..."
              className="w-full bg-transparent text-[11px] text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Note Cards */}
        <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
          {filteredNotes.map((note) => {
            const isSelected = note.id === selectedNoteId;
            return (
              <div
                key={note.id}
                onClick={() => setSelectedNoteId(note.id)}
                className={`p-2.5 rounded-xl cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500/40 text-white shadow-sm'
                    : 'bg-zinc-900/40 hover:bg-zinc-800/60 border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold text-xs truncate text-white">{note.title}</div>
                <div className="text-[10px] text-zinc-500 line-clamp-2 mt-1 leading-snug">
                  {note.content.replace(/^#*\s*/, '')}
                </div>
                <div className="flex items-center justify-between text-[9px] text-zinc-500 mt-2">
                  <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  <span className="font-mono bg-white/5 px-1.5 py-0.5 rounded text-[8px]">{note.category}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Note Content Editor */}
      <div className="flex-1 h-full flex flex-col bg-[#141519] overflow-hidden">
        {/* Editor Toolbar */}
        <div className="h-10 px-4 bg-[#1a1b21] border-b border-white/5 flex items-center justify-between text-zinc-400 shrink-0">
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-white text-xs">{activeNote.title}</span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono">
            Last edited: {new Date(activeNote.updatedAt).toLocaleTimeString()}
          </span>
        </div>

        {/* Text Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          <textarea
            value={activeNote.content}
            onChange={(e) => handleUpdateContent(e.target.value)}
            className="w-full h-full bg-transparent text-zinc-200 text-sm leading-relaxed placeholder-zinc-600 focus:outline-none resize-none font-mono"
            placeholder="Write markdown notes..."
          />
        </div>
      </div>
    </div>
  );
};
