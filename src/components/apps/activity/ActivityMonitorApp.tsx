import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  HardDrive, 
  Wifi, 
  XOctagon, 
  Search, 
  RotateCw,
  Sliders,
  CheckCircle2
} from 'lucide-react';

interface ProcessItem {
  pid: number;
  name: string;
  user: string;
  cpu: number;
  memory: number; // in MB
  threads: number;
  status: 'Running' | 'Idle' | 'Sleeping';
}

const INITIAL_PROCESSES: ProcessItem[] = [
  { pid: 1042, name: 'xcodebuild & swiftc', user: 'developer', cpu: 14.8, memory: 520, threads: 16, status: 'Running' },
  { pid: 1088, name: 'sourcekit-lsp daemon', user: 'developer', cpu: 3.2, memory: 190, threads: 8, status: 'Running' },
  { pid: 2100, name: 'com.apple.CoreSimulator', user: 'developer', cpu: 7.4, memory: 610, threads: 12, status: 'Running' },
  { pid: 3140, name: 'Pyodide WebAssembly Engine', user: 'developer', cpu: 1.5, memory: 145, threads: 4, status: 'Idle' },
  { pid: 4210, name: 'Safari WebKit Networking', user: 'developer', cpu: 4.1, memory: 280, threads: 10, status: 'Running' },
  { pid: 501, name: 'Web OS Quartz WindowServer', user: 'root', cpu: 2.9, memory: 110, threads: 6, status: 'Running' },
  { pid: 8820, name: 'IndexedDB Virtual Storage', user: 'developer', cpu: 0.8, memory: 85, threads: 2, status: 'Idle' }
];

export const ActivityMonitorApp: React.FC = () => {
  const [processes, setProcesses] = useState<ProcessItem[]>(INITIAL_PROCESSES);
  const [activeTab, setActiveTab] = useState<'cpu' | 'memory' | 'disk' | 'network'>('cpu');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPid, setSelectedPid] = useState<number | null>(1042);
  const [cpuHistory, setCpuHistory] = useState<number[]>([15, 22, 18, 35, 42, 28, 20, 31, 26, 38, 29, 24]);

  // Periodic simulated live telemetry updates
  useEffect(() => {
    const timer = setInterval(() => {
      setProcesses((prev) =>
        prev.map((p) => ({
          ...p,
          cpu: Math.max(0.2, +(p.cpu + (Math.random() * 2 - 1)).toFixed(1)),
          memory: Math.max(50, Math.round(p.memory + (Math.random() * 4 - 2)))
        }))
      );

      setCpuHistory((prev) => [...prev.slice(1), Math.floor(18 + Math.random() * 30)]);
    }, 2500);

    return () => clearInterval(timer);
  }, []);

  const handleEndProcess = (pid: number) => {
    setProcesses((prev) => prev.filter((p) => p.pid !== pid));
    if (selectedPid === pid) setSelectedPid(null);
  };

  const totalCpu = +(processes.reduce((acc, p) => acc + p.cpu, 0)).toFixed(1);
  const totalMemory = (processes.reduce((acc, p) => acc + p.memory, 0) / 1024).toFixed(2);

  const filteredProcesses = processes.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.pid.toString().includes(searchQuery)
  );

  return (
    <div className="flex-1 h-full flex flex-col bg-[#16171b] text-white text-xs select-none overflow-hidden font-sans">
      {/* 1. Top Mode Selector Bar */}
      <div className="h-10 px-3 bg-[#1e2026] border-b border-black/40 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-1 bg-black/40 p-0.5 rounded-lg border border-white/10">
          <button
            onClick={() => setActiveTab('cpu')}
            className={`px-3 py-1 rounded-md flex items-center space-x-1.5 transition-colors ${
              activeTab === 'cpu' ? 'bg-blue-600 text-white font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>CPU</span>
          </button>
          <button
            onClick={() => setActiveTab('memory')}
            className={`px-3 py-1 rounded-md flex items-center space-x-1.5 transition-colors ${
              activeTab === 'memory' ? 'bg-blue-600 text-white font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Memory</span>
          </button>
          <button
            onClick={() => setActiveTab('disk')}
            className={`px-3 py-1 rounded-md flex items-center space-x-1.5 transition-colors ${
              activeTab === 'disk' ? 'bg-blue-600 text-white font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Disk VFS</span>
          </button>
          <button
            onClick={() => setActiveTab('network')}
            className={`px-3 py-1 rounded-md flex items-center space-x-1.5 transition-colors ${
              activeTab === 'network' ? 'bg-blue-600 text-white font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Network</span>
          </button>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center space-x-2">
          {selectedPid && (
            <button
              onClick={() => handleEndProcess(selectedPid)}
              className="px-2.5 py-1 rounded-lg bg-red-600/30 hover:bg-red-600 text-red-200 border border-red-500/40 flex items-center space-x-1 font-medium transition-colors"
              title="Force Quit Selected Process"
            >
              <XOctagon className="w-3.5 h-3.5" />
              <span>Quit Process</span>
            </button>
          )}

          <div className="flex items-center bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 space-x-1.5">
            <Search className="w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter processes..."
              className="w-32 bg-transparent text-[11px] text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Processes Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse font-mono text-[11px]">
          <thead className="bg-[#1c1d22] text-zinc-400 sticky top-0 border-b border-white/10 font-sans text-[10px] uppercase font-semibold">
            <tr>
              <th className="py-2 px-3">Process Name</th>
              <th className="py-2 px-3">% CPU</th>
              <th className="py-2 px-3">Memory (MB)</th>
              <th className="py-2 px-3">PID</th>
              <th className="py-2 px-3">User</th>
              <th className="py-2 px-3">Threads</th>
              <th className="py-2 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredProcesses.map((p) => {
              const isSelected = p.pid === selectedPid;
              return (
                <tr
                  key={p.pid}
                  onClick={() => setSelectedPid(p.pid)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white font-medium'
                      : 'hover:bg-white/5 text-zinc-300'
                  }`}
                >
                  <td className="py-1.5 px-3 flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="truncate">{p.name}</span>
                  </td>
                  <td className="py-1.5 px-3">{p.cpu}%</td>
                  <td className="py-1.5 px-3">{p.memory} MB</td>
                  <td className="py-1.5 px-3 text-zinc-400">{p.pid}</td>
                  <td className="py-1.5 px-3 text-zinc-400">{p.user}</td>
                  <td className="py-1.5 px-3 text-zinc-400">{p.threads}</td>
                  <td className="py-1.5 px-3">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/50 text-emerald-300 border border-emerald-500/30">
                      {p.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 3. Bottom Telemetry Graphs Bar */}
      <div className="h-28 bg-[#18191f] border-t border-black/50 p-3 grid grid-cols-3 gap-4 shrink-0 font-sans">
        {/* CPU Load Chart */}
        <div className="bg-black/40 rounded-xl p-2.5 border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400 font-semibold">CPU Usage</span>
            <span className="text-blue-400 font-mono font-bold">{totalCpu}%</span>
          </div>
          <div className="h-10 flex items-end space-x-1 pt-1">
            {cpuHistory.map((val, idx) => (
              <div
                key={idx}
                style={{ height: `${val * 1.5}%` }}
                className="flex-1 bg-gradient-to-t from-blue-600 to-sky-400 rounded-t-sm"
              />
            ))}
          </div>
          <div className="text-[9px] text-zinc-500">Apple Silicon M-Series Core Simulation</div>
        </div>

        {/* Memory Pressure */}
        <div className="bg-black/40 rounded-xl p-2.5 border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400 font-semibold">Memory Pressure</span>
            <span className="text-emerald-400 font-mono font-bold">{totalMemory} GB / 16 GB</span>
          </div>
          <div className="w-full bg-zinc-800 rounded-full h-2.5 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-amber-500 h-full w-[24%]" />
          </div>
          <div className="flex justify-between text-[9px] text-zinc-500">
            <span>App Memory: {totalMemory} GB</span>
            <span>Cached: 4.8 GB</span>
          </div>
        </div>

        {/* Virtual File System Storage */}
        <div className="bg-black/40 rounded-xl p-2.5 border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400 font-semibold">VFS Storage (IndexedDB)</span>
            <span className="text-purple-400 font-mono font-bold">14.2 MB / Persistent</span>
          </div>
          <div className="w-full bg-zinc-800 rounded-full h-2.5 overflow-hidden">
            <div className="bg-purple-600 h-full w-[12%]" />
          </div>
          <div className="text-[9px] text-zinc-500">Local Browser SQLite & Object Store</div>
        </div>
      </div>
    </div>
  );
};
