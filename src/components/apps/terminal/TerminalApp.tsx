import React, { useState, useRef, useEffect } from 'react';
import { useVFSStore } from '../../../stores/vfsStore';
import { useWindowStore } from '../../../stores/windowStore';
import { useAIStore } from '../../../stores/aiStore';
import { runPython } from '../../../services/runner/pyodideRunner';
import { runJavaScript } from '../../../services/runner/jsRunner';

export const TerminalApp: React.FC = () => {
  const { nodes, getFileContent, createFile, createDirectory, deleteNode } = useVFSStore();
  const { openWindow } = useWindowStore();
  const { sendMessage } = useAIStore();

  const [currentPath, setCurrentPath] = useState('/Developer/Projects/SwiftPulse');
  const [history, setHistory] = useState<string[]>([
    'Last login: ' + new Date().toLocaleString() + ' on ttys000',
    'macOS Developer Edition [Version 15.1 Sequoia, Darwin 24.1.0]',
    'Type "help" to see available commands.',
    ''
  ]);
  const [inputVal, setInputVal] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const cmd = inputVal.trim();
      const promptLine = `developer@MacBook-Pro ${currentPath.split('/').pop() || '/'} % ${inputVal}`;
      setHistory((prev) => [...prev, promptLine]);
      setInputVal('');

      if (!cmd) return;

      const args = cmd.split(' ').filter(Boolean);
      const command = args[0];

      switch (command) {
        case 'clear':
          setHistory([]);
          break;

        case 'help':
          setHistory((prev) => [
            ...prev,
            'Available Terminal Commands:',
            '  ls [-la]              List directory contents',
            '  cd <dir>              Change directory',
            '  pwd                   Print working directory',
            '  cat <file>            Print file content',
            '  touch <file>          Create a new file',
            '  mkdir <dir>           Create a new directory',
            '  rm <path>             Remove file or directory',
            '  python -c "<code>"    Run Python code via WebAssembly (Pyodide)',
            '  node -e "<code>"      Run JavaScript code in sandbox',
            '  swift build           Trigger build on remote Mac host',
            '  open -a <app>         Open app (Xcode, CodeStudio, Simulator, AI)',
            '  ai "<prompt>"         Ask AI Developer Assistant directly',
            '  uname -a              Print system info',
            '  whoami                Current user identity',
            '  clear                 Clear terminal'
          ]);
          break;

        case 'pwd':
          setHistory((prev) => [...prev, currentPath]);
          break;

        case 'whoami':
          setHistory((prev) => [...prev, 'developer']);
          break;

        case 'uname':
          setHistory((prev) => [
            ...prev,
            'Darwin MacBook-Pro.local 24.1.0 Darwin Kernel Version 24.1.0: Apple Silicon arm64'
          ]);
          break;

        case 'ls': {
          const children = Object.values(nodes).filter((n) => {
            const parent = n.path.substring(0, n.path.lastIndexOf('/')) || '/';
            return parent === currentPath;
          });
          if (children.length === 0) {
            setHistory((prev) => [...prev, '(directory is empty)']);
          } else {
            const output = children
              .map((c) => (c.type === 'directory' ? `${c.name}/` : c.name))
              .join('   ');
            setHistory((prev) => [...prev, output]);
          }
          break;
        }

        case 'cd': {
          const target = args[1];
          if (!target || target === '~') {
            setCurrentPath('/Users/developer');
          } else if (target === '..') {
            const parent = currentPath.substring(0, currentPath.lastIndexOf('/')) || '/';
            setCurrentPath(parent);
          } else if (target.startsWith('/')) {
            if (nodes[target] && nodes[target].type === 'directory') {
              setCurrentPath(target);
            } else {
              setHistory((prev) => [...prev, `cd: no such file or directory: ${target}`]);
            }
          } else {
            const resolved = currentPath === '/' ? `/${target}` : `${currentPath}/${target}`;
            if (nodes[resolved] && nodes[resolved].type === 'directory') {
              setCurrentPath(resolved);
            } else {
              setHistory((prev) => [...prev, `cd: no such file or directory: ${target}`]);
            }
          }
          break;
        }

        case 'cat': {
          const target = args[1];
          if (!target) {
            setHistory((prev) => [...prev, 'cat: missing filename']);
            break;
          }
          const full = target.startsWith('/') ? target : `${currentPath}/${target}`;
          const content = getFileContent(full);
          if (content !== undefined) {
            setHistory((prev) => [...prev, content]);
          } else {
            setHistory((prev) => [...prev, `cat: ${target}: No such file`]);
          }
          break;
        }

        case 'touch': {
          const name = args[1];
          if (!name) {
            setHistory((prev) => [...prev, 'touch: missing file operand']);
            break;
          }
          const full = name.startsWith('/') ? name : `${currentPath}/${name}`;
          await createFile(full, '');
          setHistory((prev) => [...prev, `Created file: ${name}`]);
          break;
        }

        case 'mkdir': {
          const name = args[1];
          if (!name) {
            setHistory((prev) => [...prev, 'mkdir: missing directory name']);
            break;
          }
          const full = name.startsWith('/') ? name : `${currentPath}/${name}`;
          await createDirectory(full);
          setHistory((prev) => [...prev, `Created directory: ${name}`]);
          break;
        }

        case 'rm': {
          const name = args[1];
          if (!name) {
            setHistory((prev) => [...prev, 'rm: missing target']);
            break;
          }
          const full = name.startsWith('/') ? name : `${currentPath}/${name}`;
          await deleteNode(full);
          setHistory((prev) => [...prev, `Removed: ${name}`]);
          break;
        }

        case 'open': {
          if (args[1] === '-a') {
            const app = args[2]?.toLowerCase();
            if (app === 'xcode') openWindow('xcode');
            else if (app === 'codestudio') openWindow('codestudio');
            else if (app === 'simulator') openWindow('simulator');
            else if (app === 'ai') openWindow('ai');
            else if (app === 'settings') openWindow('settings');
            else setHistory((prev) => [...prev, `open: application not found: ${args[2]}`]);
          } else {
            setHistory((prev) => [...prev, 'Usage: open -a <Xcode|CodeStudio|Simulator|AI>']);
          }
          break;
        }

        case 'python': {
          if (args[1] === '-c') {
            const code = args.slice(2).join(' ').replace(/^["']/, '').replace(/["']$/, '');
            setHistory((prev) => [...prev, '[Pyodide WebAssembly executing...]']);
            const res = await runPython(code);
            setHistory((prev) => [...prev, ...res.logs]);
          } else {
            setHistory((prev) => [...prev, 'Usage: python -c "<code>" or open analysis.py in Code Studio']);
          }
          break;
        }

        case 'node': {
          if (args[1] === '-e') {
            const code = args.slice(2).join(' ').replace(/^["']/, '').replace(/["']$/, '');
            const res = await runJavaScript(code);
            setHistory((prev) => [...prev, ...res.logs]);
          } else {
            setHistory((prev) => [...prev, 'Usage: node -e "<code>"']);
          }
          break;
        }

        case 'ai': {
          const query = args.slice(1).join(' ').replace(/^["']/, '').replace(/["']$/, '');
          setHistory((prev) => [...prev, `[AI Assistant Thinking...]`]);
          openWindow('ai');
          await sendMessage(query);
          setHistory((prev) => [...prev, 'AI replied in AI Developer Assistant window.']);
          break;
        }

        default:
          setHistory((prev) => [...prev, `zsh: command not found: ${command}`]);
          break;
      }
    }
  };

  return (
    <div className="flex-1 h-full bg-[#121214] text-zinc-200 font-mono text-xs p-3 flex flex-col justify-between overflow-y-auto select-text">
      <div className="space-y-1">
        {history.map((line, idx) => (
          <div key={idx} className="whitespace-pre-wrap leading-relaxed">
            {line}
          </div>
        ))}

        <div className="flex items-center space-x-2 pt-1">
          <span className="text-emerald-400 font-bold shrink-0">
            developer@MacBook-Pro {currentPath.split('/').pop() || '/'} %
          </span>
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleCommand}
            className="flex-1 bg-transparent text-white focus:outline-none"
            autoFocus
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
