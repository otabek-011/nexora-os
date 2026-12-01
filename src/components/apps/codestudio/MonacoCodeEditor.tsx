import React, { useRef } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { useIdeStore } from '../../../stores/ideStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { configureSwiftLanguage } from '../../../services/lsp/monacoSwiftConfig';
import { X, FileCode } from 'lucide-react';

export const MonacoCodeEditor: React.FC = () => {
  const { activeFilePath, openTabs, openFile, closeTab } = useIdeStore();
  const { getFileContent, setFileContent } = useVFSStore();
  const editorRef = useRef<any>(null);

  const fileContent = activeFilePath ? getFileContent(activeFilePath) || '' : '';

  const handleEditorWillMount = (monaco: Monaco) => {
    configureSwiftLanguage(monaco);
  };

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  const handleChange = (val: string | undefined) => {
    if (activeFilePath && val !== undefined) {
      setFileContent(activeFilePath, val);
    }
  };

  const detectLanguage = (path: string): string => {
    const ext = path.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'ts':
      case 'tsx':
        return 'typescript';
      case 'js':
      case 'jsx':
        return 'javascript';
      case 'py':
        return 'python';
      case 'swift':
        return 'swift';
      case 'c':
      case 'h':
        return 'c';
      case 'cpp':
      case 'hpp':
        return 'cpp';
      case 'rs':
        return 'rust';
      case 'go':
        return 'go';
      case 'java':
        return 'java';
      case 'html':
        return 'html';
      case 'css':
        return 'css';
      case 'json':
        return 'json';
      case 'sql':
        return 'sql';
      case 'md':
        return 'markdown';
      default:
        return 'plaintext';
    }
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-[#1e1e1e] overflow-hidden">
      {/* Editor Tabs Bar */}
      <div className="h-9 bg-[#252526] border-b border-[#1e1e1e] flex items-center overflow-x-auto no-scrollbar shrink-0">
        {openTabs.map((tabPath) => {
          const name = tabPath.split('/').pop();
          const isActive = tabPath === activeFilePath;

          return (
            <div
              key={tabPath}
              onClick={() => openFile(tabPath)}
              className={`h-full px-3 flex items-center space-x-2 text-xs border-r border-[#1e1e1e] cursor-pointer select-none transition-colors group shrink-0 ${
                isActive
                  ? 'bg-[#1e1e1e] text-white font-medium border-t-2 border-t-blue-500'
                  : 'text-zinc-400 hover:bg-[#2a2d2e] hover:text-zinc-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-blue-400" />
              <span className="truncate max-w-[140px]">{name}</span>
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

      {/* Editor Main */}
      <div className="flex-1 overflow-hidden relative">
        {activeFilePath ? (
          <Editor
            height="100%"
            theme="vs-dark"
            language={detectLanguage(activeFilePath)}
            value={fileContent}
            onChange={handleChange}
            beforeMount={handleEditorWillMount}
            onMount={handleEditorDidMount}
            options={{
              fontSize: 13,
              fontFamily: 'Menlo, Monaco, Consolas, "Courier New", monospace',
              tabSize: 2,
              minimap: { enabled: true },
              automaticLayout: true,
              scrollBeyondLastLine: false,
              bracketPairColorization: { enabled: true }
            }}
          />
        ) : (
          <div className="flex-1 h-full flex items-center justify-center text-zinc-500 text-xs">
            <span>Select a file from the Explorer to edit</span>
          </div>
        )}
      </div>
    </div>
  );
};
