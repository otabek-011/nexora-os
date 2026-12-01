import React, { useState } from 'react';
import { useIdeStore } from '../../../stores/ideStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { 
  Folder, 
  FileCode, 
  ChevronRight, 
  ChevronDown, 
  FilePlus, 
  FolderPlus, 
  Search, 
  Play, 
  Check, 
  Plus, 
  Minus,
  Boxes,
  Cpu
} from 'lucide-react';
import { runJavaScript } from '../../../services/runner/jsRunner';
import { runPython } from '../../../services/runner/pyodideRunner';
import { runRemoteLanguage } from '../../../services/runner/remoteRunner';

export const Sidebar: React.FC = () => {
  const { 
    activeSidebarTab, 
    activeFilePath, 
    openFile, 
    gitStaged, 
    gitUnstaged, 
    stageFile, 
    unstageFile, 
    commitChanges,
    addTerminalOutput,
    addOutputLog,
    toggleBottom
  } = useIdeStore();

  const { nodes, createFile, createDirectory, getFileContent } = useVFSStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [collapsedDirs, setCollapsedDirs] = useState<Record<string, boolean>>({});

  const toggleDir = (path: string) => {
    setCollapsedDirs((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const handleCreateFile = async () => {
    const name = prompt('File name (e.g. script.ts or main.rs):', 'script.ts');
    if (!name) return;
    const parent = activeFilePath ? activeFilePath.substring(0, activeFilePath.lastIndexOf('/')) : '/Developer/Projects';
    const fullPath = `${parent}/${name}`;
    await createFile(fullPath, '// New file created in Code Studio\n');
    openFile(fullPath);
  };

  const handleRunActiveFile = async () => {
    if (!activeFilePath) return;
    const content = getFileContent(activeFilePath) || '';
    const ext = activeFilePath.split('.').pop()?.toLowerCase();

    toggleBottom(true);
    addTerminalOutput(`$ run ${activeFilePath.split('/').pop()}`);

    if (ext === 'js' || ext === 'ts' || ext === 'jsx' || ext === 'tsx') {
      addOutputLog(`Executing ${activeFilePath} in isolated JavaScript/TypeScript sandbox...`);
      const result = await runJavaScript(content);
      result.logs.forEach((log) => addTerminalOutput(log));
      if (result.error) addTerminalOutput(`Error: ${result.error}`);
      addTerminalOutput(`[Process completed in ${result.executionTimeMs}ms]`);
    } else if (ext === 'py') {
      addOutputLog(`Executing ${activeFilePath} with Pyodide WebAssembly runtime...`);
      const result = await runPython(content);
      result.logs.forEach((log) => addTerminalOutput(log));
      if (result.error) addTerminalOutput(`Python Error: ${result.error}`);
      addTerminalOutput(`[Process completed in ${result.executionTimeMs}ms]`);
    } else if (['c', 'cpp', 'rs', 'go', 'java', 'swift'].includes(ext || '')) {
      const langMap: any = { c: 'c', cpp: 'cpp', rs: 'rust', go: 'go', java: 'java', swift: 'swift' };
      const lang = langMap[ext || 'c'];
      addOutputLog(`Dispatching ${activeFilePath} to remote execution engine (${lang})...`);
      const result = await runRemoteLanguage({ language: lang, code: content });
      result.logs.forEach((log) => addTerminalOutput(log));
      addTerminalOutput(`[Process finished in ${result.executionTimeMs}ms]`);
    } else {
      addTerminalOutput(`No execution engine configured for extension .${ext}`);
    }
  };

  // Search Results
  const searchResults = searchQuery.trim()
    ? Object.values(nodes).filter(
        (n) => n.type === 'file' && n.content && n.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const renderExplorerTree = (parentPath: string, depth = 0) => {
    const children = Object.values(nodes).filter((n) => {
      const parent = n.path.substring(0, n.path.lastIndexOf('/')) || '/';
      return parent === parentPath;
    }).sort((a, b) => {
      if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return children.map((node) => {
      const isDir = node.type === 'directory';
      const isCollapsed = !!collapsedDirs[node.path];
      const isActive = activeFilePath === node.path;

      return (
        <div key={node.path}>
          <div
            onClick={() => {
              if (isDir) toggleDir(node.path);
              else openFile(node.path);
            }}
            style={{ paddingLeft: `${depth * 12 + 10}px` }}
            className={`flex items-center space-x-1.5 py-1 px-2 cursor-pointer text-xs select-none transition-colors group ${
              isActive
                ? 'bg-blue-600/20 text-white font-medium border-l-2 border-blue-500'
                : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
            }`}
          >
            {isDir ? (
              <span className="text-zinc-500">
                {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </span>
            ) : (
              <span className="w-3.5" />
            )}

            {isDir ? (
              <Folder className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            ) : (
              <FileCode className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            )}

            <span className="truncate flex-1">{node.name}</span>
          </div>

          {isDir && !isCollapsed && renderExplorerTree(node.path, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div className="w-60 h-full bg-[#1e1e1e] border-r border-[#2b2b2b] flex flex-col shrink-0 text-xs text-zinc-300">
      {/* Tab: Explorer */}
      {activeSidebarTab === 'explorer' && (
        <>
          <div className="p-2 border-b border-[#2b2b2b] flex items-center justify-between text-zinc-400 font-semibold uppercase text-[10px] tracking-wider">
            <span>Explorer</span>
            <div className="flex space-x-1">
              <button onClick={handleCreateFile} title="New File" className="hover:text-white p-0.5">
                <FilePlus className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => createDirectory('/Developer/Projects/NewFolder')} title="New Folder" className="hover:text-white p-0.5">
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto py-1">
            {renderExplorerTree('/Developer')}
          </div>
        </>
      )}

      {/* Tab: Search */}
      {activeSidebarTab === 'search' && (
        <div className="flex-1 flex flex-col p-2 space-y-3">
          <div className="text-[10px] font-semibold uppercase text-zinc-400">Search Workspace</div>
          <div className="flex items-center bg-black/40 border border-white/10 rounded px-2 py-1">
            <Search className="w-3.5 h-3.5 text-zinc-500 mr-1.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in files..."
              className="bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none w-full"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1">
            {searchResults.map((file) => (
              <div
                key={file.path}
                onClick={() => openFile(file.path)}
                className="p-2 rounded bg-zinc-800/40 hover:bg-zinc-800 cursor-pointer"
              >
                <div className="font-medium text-white">{file.name}</div>
                <div className="text-[10px] text-zinc-500 truncate">{file.path}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Git Source Control */}
      {activeSidebarTab === 'git' && (
        <div className="flex-1 flex flex-col p-2 space-y-3">
          <div className="text-[10px] font-semibold uppercase text-zinc-400">Source Control</div>
          
          {/* Commit Message Box */}
          <div className="space-y-1.5">
            <textarea
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Commit message (Enter to commit)"
              rows={2}
              className="w-full bg-black/40 border border-white/10 rounded p-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none resize-none"
            />
            <button
              onClick={() => {
                if (commitMessage.trim()) {
                  commitChanges(commitMessage);
                  setCommitMessage('');
                }
              }}
              disabled={gitStaged.length === 0}
              className={`w-full py-1 rounded text-xs font-semibold flex items-center justify-center space-x-1 ${
                gitStaged.length > 0 ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-3 h-3" />
              <span>Commit ({gitStaged.length})</span>
            </button>
          </div>

          {/* Staged Changes */}
          <div className="space-y-1">
            <div className="text-[10px] uppercase font-semibold text-zinc-500 flex justify-between">
              <span>Staged Changes</span>
              <span>{gitStaged.length}</span>
            </div>
            {gitStaged.map((path) => (
              <div key={path} className="flex items-center justify-between py-1 px-1.5 rounded hover:bg-white/5">
                <span className="truncate text-white font-mono">{path.split('/').pop()}</span>
                <button onClick={() => unstageFile(path)} className="text-zinc-500 hover:text-white" title="Unstage">
                  <Minus className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Changes (Unstaged) */}
          <div className="space-y-1">
            <div className="text-[10px] uppercase font-semibold text-zinc-500 flex justify-between">
              <span>Changes</span>
              <span>{gitUnstaged.length}</span>
            </div>
            {gitUnstaged.map((path) => (
              <div key={path} className="flex items-center justify-between py-1 px-1.5 rounded hover:bg-white/5">
                <span className="truncate text-amber-400 font-mono">{path.split('/').pop()}</span>
                <button onClick={() => stageFile(path)} className="text-zinc-500 hover:text-white" title="Stage">
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Run and Debug */}
      {activeSidebarTab === 'debug' && (
        <div className="flex-1 flex flex-col p-3 space-y-3">
          <div className="text-[10px] font-semibold uppercase text-zinc-400">Run and Debug</div>
          <button
            onClick={handleRunActiveFile}
            className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center justify-center space-x-2 shadow-lg transition-transform active:scale-98"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Run Active File</span>
          </button>

          <div className="p-2.5 bg-black/40 border border-white/5 rounded-lg space-y-1.5 text-[11px]">
            <div className="font-semibold text-zinc-300">Configured Runtimes:</div>
            <div className="text-zinc-400">• JavaScript / TypeScript (V8 Sandbox)</div>
            <div className="text-zinc-400">• Python 3.11 (Pyodide WebAssembly)</div>
            <div className="text-zinc-400">• Swift / C / Rust (Remote Host Runner)</div>
          </div>
        </div>
      )}

      {/* Tab: Extensions */}
      {activeSidebarTab === 'extensions' && (
        <div className="flex-1 flex flex-col p-3 space-y-2">
          <div className="text-[10px] font-semibold uppercase text-zinc-400">Installed Extensions</div>
          {[
            { name: 'Swift Language Server', author: 'Apple SourceKit-LSP', version: 'v6.0.1' },
            { name: 'Python WebAssembly Engine', author: 'Pyodide Foundation', version: 'v0.26.4' },
            { name: 'Tailwind CSS IntelliSense', author: 'Tailwind Labs', version: 'v0.9.8' },
            { name: 'GitLens — Git Supercharged', author: 'GitKraken', version: 'v14.0' }
          ].map((ext) => (
            <div key={ext.name} className="p-2 bg-zinc-800/40 rounded border border-white/5">
              <div className="font-semibold text-white">{ext.name}</div>
              <div className="text-[10px] text-zinc-500">{ext.author} • {ext.version}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
