import React from 'react';
import { useIdeStore } from '../../../stores/ideStore';
import { ActivityBar } from './ActivityBar';
import { Sidebar } from './Sidebar';
import { MonacoCodeEditor } from './MonacoCodeEditor';
import { BottomPanel } from './BottomPanel';
import { GitBranch, AlertCircle, Check, Bell } from 'lucide-react';

export const CodeStudioApp: React.FC = () => {
  const { isSidebarOpen, isBottomOpen, activeFilePath, problems } = useIdeStore();

  const ext = activeFilePath ? activeFilePath.split('.').pop()?.toUpperCase() : 'TXT';

  return (
    <div className="flex-1 h-full flex flex-col bg-[#1e1e1e] overflow-hidden select-none">
      {/* Main Work Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Leftmost Activity Bar */}
        <ActivityBar />

        {/* Collapsible Sidebar */}
        {isSidebarOpen && <Sidebar />}

        {/* Editor & Bottom Panel Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <MonacoCodeEditor />
          </div>

          {/* Integrated Bottom Panel */}
          {isBottomOpen && <BottomPanel />}
        </div>
      </div>

      {/* VS Code Status Bar */}
      <div className="h-6 px-3 bg-[#007acc] text-white flex items-center justify-between text-[11px] select-none shrink-0 font-sans">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 hover:bg-black/20 px-1 py-0.5 rounded cursor-pointer">
            <GitBranch className="w-3 h-3" />
            <span>main*</span>
          </div>

          <div className="flex items-center space-x-1 hover:bg-black/20 px-1 py-0.5 rounded cursor-pointer">
            <AlertCircle className="w-3 h-3" />
            <span>{problems.length} errors</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <span className="hover:bg-black/20 px-1 py-0.5 rounded cursor-pointer">UTF-8</span>
          <span className="hover:bg-black/20 px-1 py-0.5 rounded cursor-pointer">Spaces: 2</span>
          <span className="hover:bg-black/20 px-1 py-0.5 rounded cursor-pointer font-semibold">{ext}</span>
          <Bell className="w-3 h-3 hover:bg-black/20 p-0.5 rounded cursor-pointer" />
        </div>
      </div>
    </div>
  );
};
