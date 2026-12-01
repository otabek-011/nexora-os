import React, { useRef, useEffect } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { useProjectStore } from '../../../stores/projectStore';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { useBuildHostStore } from '../../../stores/buildHostStore';
import { configureSwiftLanguage } from '../../../services/lsp/monacoSwiftConfig';
import { X, ChevronRight, Save, History, Activity, Sparkles } from 'lucide-react';

export const XcodeEditor: React.FC = () => {
  const {
    activeProject,
    activeFilePath,
    openTabs,
    openTab,
    closeTab,
    updateFileContent,
    saveStatus,
    setHistoryDrawerOpen,
    isHistoryDrawerOpen,
    setActivityDrawerOpen,
    isActivityDrawerOpen,
    manualSave
  } = useProjectStore();

  const { selectedDiagnostic } = useBuildHostStore();
  const { getFileContent, setFileContent } = useVFSStore();
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);

  // Active file content from activeProject
  const activeFile = activeProject?.files?.find((f) => f.file_path === activeFilePath);
  const vfsContent = activeFilePath ? getFileContent(activeFilePath) || '' : '';
  const fileContent = activeFile ? activeFile.content : vfsContent;

  const handleEditorWillMount = (monaco: Monaco) => {
    monacoRef.current = monaco;
    configureSwiftLanguage(monaco);
  };

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  // Jump to compiler diagnostic line and apply inline Monaco marker (Task 4)
  useEffect(() => {
    if (selectedDiagnostic && editorRef.current && monacoRef.current) {
      const editor = editorRef.current;
      const monaco = monacoRef.current;
      const model = editor.getModel();

      if (model) {
        editor.revealPositionInCenter({
          lineNumber: selectedDiagnostic.line,
          column: selectedDiagnostic.col
        });
        editor.setPosition({
          lineNumber: selectedDiagnostic.line,
          column: selectedDiagnostic.col
        });
        editor.focus();

        monaco.editor.setModelMarkers(model, 'xcodebuild', [
          {
            startLineNumber: selectedDiagnostic.line,
            startColumn: selectedDiagnostic.col,
            endLineNumber: selectedDiagnostic.line,
            endColumn: selectedDiagnostic.col + 8,
            message: selectedDiagnostic.message,
            severity: selectedDiagnostic.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning
          }
        ]);
      }
    }
  }, [selectedDiagnostic]);

  const handleChange = (value: string | undefined) => {
    if (activeFilePath && value !== undefined) {
      updateFileContent(activeFilePath, value);
      setFileContent(activeFilePath, value); // Sync with VFS
    }
  };

  const getLanguage = (path: string) => {
    if (path.endsWith('.swift')) return 'swift';
    if (path.endsWith('.ts') || path.endsWith('.tsx')) return 'typescript';
    if (path.endsWith('.js') || path.endsWith('.jsx')) return 'javascript';
    if (path.endsWith('.py')) return 'python';
    if (path.endsWith('.json')) return 'json';
    if (path.endsWith('.md')) return 'markdown';
    return 'plaintext';
  };

  const fileName = activeFilePath ? activeFilePath.split('/').pop() : 'No file open';
  const pathParts = activeFilePath ? activeFilePath.split('/').filter(Boolean) : [];

  return (
    <div className="flex-1 h-full flex flex-col bg-[#1e2029] overflow-hidden font-sans">
      {/* Editor Tabs Bar */}
      <div className="h-8 bg-[#181a21] border-b border-[#2a2e3d] flex items-center justify-between px-1 shrink-0">
        <div className="flex items-center overflow-x-auto no-scrollbar space-x-0.5">
          {openTabs.map((tabPath) => {
            const name = tabPath.split('/').pop();
            const isActive = tabPath === activeFilePath;

            return (
              <div
                key={tabPath}
                onClick={() => openTab(tabPath)}
                className={`h-7 px-3 flex items-center space-x-2 text-xs border-r border-[#2a2e3d] cursor-pointer select-none transition-colors group shrink-0 rounded-t ${
                  isActive
                    ? 'bg-[#1e2029] text-white font-medium border-t-2 border-t-blue-500'
                    : 'text-zinc-400 hover:bg-[#1f222b] hover:text-zinc-200'
                }`}
              >
                <div className="w-3.5 h-3.5 rounded bg-orange-500 flex items-center justify-center text-[7px] font-bold text-white shrink-0">
                  S
                </div>
                <span className="truncate max-w-[140px] text-[11px]">{name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tabPath);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-white p-0.5 rounded hover:bg-white/10"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Save Status & Drawer Toggles */}
        <div className="flex items-center space-x-1.5 px-2">
          {/* Save Status Indicator */}
          <div className="flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 border border-white/5">
            {saveStatus === 'saving' ? (
              <span className="text-blue-400 flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full border border-blue-400 border-t-transparent animate-spin" />
                <span>Saving...</span>
              </span>
            ) : saveStatus === 'offline' ? (
              <span className="text-amber-400">Offline (Saved Locally)</span>
            ) : saveStatus === 'syncing' ? (
              <span className="text-cyan-400 animate-pulse">Syncing...</span>
            ) : (
              <span className="text-emerald-400">✓ Saved (PostgreSQL)</span>
            )}
          </div>

          <button
            onClick={() => setHistoryDrawerOpen(!isHistoryDrawerOpen)}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center space-x-1 transition-colors ${
              isHistoryDrawerOpen ? 'bg-cyan-600 text-white' : 'bg-white/5 hover:bg-white/10 text-zinc-300'
            }`}
            title="File Revision History"
          >
            <History className="w-3 h-3" />
            <span>History</span>
          </button>

          <button
            onClick={() => setActivityDrawerOpen(!isActivityDrawerOpen)}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center space-x-1 transition-colors ${
              isActivityDrawerOpen ? 'bg-purple-600 text-white' : 'bg-white/5 hover:bg-white/10 text-zinc-300'
            }`}
            title="Project Activity Log"
          >
            <Activity className="w-3 h-3" />
            <span>Activity</span>
          </button>
        </div>
      </div>

      {/* Xcode Breadcrumb Bar */}
      <div className="h-6 px-3 bg-[#1e2029] border-b border-[#2a2e3d] flex items-center text-[11px] text-zinc-400 space-x-1 shrink-0 overflow-x-auto font-mono">
        <span className="text-zinc-500">{activeProject?.name || 'Project'}</span>
        {pathParts.map((part, index) => (
          <React.Fragment key={index}>
            <ChevronRight className="w-3 h-3 text-zinc-600 shrink-0" />
            <span className={index === pathParts.length - 1 ? 'text-zinc-200 font-semibold' : 'text-zinc-500'}>
              {part}
            </span>
          </React.Fragment>
        ))}
        {fileName?.endsWith('.swift') && (
          <>
            <ChevronRight className="w-3 h-3 text-zinc-600 shrink-0" />
            <span className="text-blue-400">ContentView: View</span>
          </>
        )}
      </div>

      {/* Monaco Code Editor */}
      <div className="flex-1 overflow-hidden relative">
        {activeFilePath ? (
          <Editor
            height="100%"
            language={getLanguage(activeFilePath)}
            value={fileContent}
            beforeMount={handleEditorWillMount}
            onMount={handleEditorDidMount}
            onChange={handleChange}
            theme="vs-dark"
            options={{
              fontSize: 13,
              fontFamily: "'JetBrains Mono', 'Fira Code', 'SF Mono', Menlo, Monaco, Consolas, monospace",
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
              lineNumbers: 'on',
              folding: true,
              renderLineHighlight: 'all',
              bracketPairColorization: { enabled: true }
            }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-2">
            <p>No file selected</p>
            <p className="text-xs">Choose a file from the Project Navigator on the left</p>
          </div>
        )}
      </div>
    </div>
  );
};
