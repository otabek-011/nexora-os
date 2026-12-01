import React, { useState } from 'react';
import { useIdeStore } from '../../../stores/ideStore';
import { IdeBottomPanelTab } from '../../../types/ide';
import { Terminal as TerminalIcon, AlertCircle, FileText, Bug, X, Trash2 } from 'lucide-react';
import { runJavaScript } from '../../../services/runner/jsRunner';
import { runPython } from '../../../services/runner/pyodideRunner';

export const BottomPanel: React.FC = () => {
  const { 
    activeBottomTab, 
    setActiveBottomTab, 
    toggleBottom, 
    terminalHistory, 
    addTerminalOutput, 
    clearTerminal,
    outputLogs,
    problems
  } = useIdeStore();

  const [inputVal, setInputVal] = useState('');

  const handleCommand = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const cmd = inputVal.trim();
      addTerminalOutput(`developer@MacBook-Pro ~ % ${cmd}`);
      setInputVal('');

      if (!cmd) return;

      const parts = cmd.split(' ');
      const main = parts[0];

      if (main === 'clear') {
        clearTerminal();
      } else if (main === 'help') {
        addTerminalOutput('Available commands:');
        addTerminalOutput('  swift <file.swift>    - Compile & run Swift via remote host');
        addTerminalOutput('  python -c "<code>"    - Run Python via WebAssembly Pyodide');
        addTerminalOutput('  node -e "<code>"      - Run JS in isolated sandbox');
        addTerminalOutput('  git status            - Show modified files');
        addTerminalOutput('  clear                 - Clear console');
      } else if (main === 'git' && parts[1] === 'status') {
        addTerminalOutput('On branch main');
        addTerminalOutput('Your branch is up to date with origin/main.');
      } else if (main === 'python' && parts[1] === '-c') {
        const code = parts.slice(2).join(' ').replace(/^["']/, '').replace(/["']$/, '');
        const res = await runPython(code);
        res.logs.forEach((l) => addTerminalOutput(l));
      } else if (main === 'node' && parts[1] === '-e') {
        const code = parts.slice(2).join(' ').replace(/^["']/, '').replace(/["']$/, '');
        const res = await runJavaScript(code);
        res.logs.forEach((l) => addTerminalOutput(l));
      } else {
        addTerminalOutput(`zsh: command executed: ${cmd}`);
      }
    }
  };

  return (
    <div className="h-52 bg-[#181818] border-t border-[#2b2b2b] flex flex-col shrink-0 text-xs">
      {/* Panel Tabs Bar */}
      <div className="h-8 px-2 bg-[#1f1f1f] border-b border-[#2b2b2b] flex items-center justify-between text-zinc-400 select-none">
        <div className="flex space-x-1 font-medium">
          <button
            onClick={() => setActiveBottomTab('terminal')}
            className={`px-3 py-1 flex items-center space-x-1.5 transition-colors ${
              activeBottomTab === 'terminal' ? 'text-white border-b-2 border-blue-500' : 'hover:text-zinc-200'
            }`}
          >
            <TerminalIcon className="w-3.5 h-3.5" />
            <span>Terminal</span>
          </button>

          <button
            onClick={() => setActiveBottomTab('output')}
            className={`px-3 py-1 flex items-center space-x-1.5 transition-colors ${
              activeBottomTab === 'output' ? 'text-white border-b-2 border-blue-500' : 'hover:text-zinc-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Output</span>
          </button>

          <button
            onClick={() => setActiveBottomTab('problems')}
            className={`px-3 py-1 flex items-center space-x-1.5 transition-colors ${
              activeBottomTab === 'problems' ? 'text-white border-b-2 border-blue-500' : 'hover:text-zinc-200'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Problems ({problems.length})</span>
          </button>

          <button
            onClick={() => setActiveBottomTab('debug')}
            className={`px-3 py-1 flex items-center space-x-1.5 transition-colors ${
              activeBottomTab === 'debug' ? 'text-white border-b-2 border-blue-500' : 'hover:text-zinc-200'
            }`}
          >
            <Bug className="w-3.5 h-3.5" />
            <span>Debug Console</span>
          </button>
        </div>

        <div className="flex items-center space-x-1">
          <button onClick={clearTerminal} className="p-1 hover:text-white" title="Clear">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => toggleBottom(false)} className="p-1 hover:text-white" title="Close Panel">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tab: Terminal */}
      {activeBottomTab === 'terminal' && (
        <div className="flex-1 p-2 font-mono text-[11px] overflow-y-auto bg-black/60 text-zinc-300 flex flex-col justify-between">
          <div className="space-y-0.5">
            {terminalHistory.map((line, idx) => (
              <div key={idx} className="leading-tight">{line}</div>
            ))}
          </div>

          <div className="flex items-center mt-1">
            <span className="text-emerald-400 mr-2 shrink-0">developer@MacBook-Pro ~ %</span>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleCommand}
              className="flex-1 bg-transparent text-white focus:outline-none"
              autoFocus
            />
          </div>
        </div>
      )}

      {/* Tab: Output */}
      {activeBottomTab === 'output' && (
        <div className="flex-1 p-2 font-mono text-[11px] overflow-y-auto bg-black/60 text-zinc-300 space-y-1">
          {outputLogs.map((log, idx) => (
            <div key={idx}>{log}</div>
          ))}
        </div>
      )}

      {/* Tab: Problems */}
      {activeBottomTab === 'problems' && (
        <div className="flex-1 p-2 overflow-y-auto bg-black/60 text-zinc-300 space-y-1">
          {problems.map((prob) => (
            <div key={prob.id} className="flex items-start space-x-2 p-1 rounded hover:bg-white/5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-white">{prob.message}</span>
                <div className="text-[10px] text-zinc-500 font-mono">
                  {prob.filePath} [{prob.line}, {prob.column}] • {prob.source}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Debug Console */}
      {activeBottomTab === 'debug' && (
        <div className="flex-1 p-2 font-mono text-[11px] overflow-y-auto bg-black/60 text-zinc-400">
          Debugger attached. Ready for breakpoint inspection.
        </div>
      )}
    </div>
  );
};
