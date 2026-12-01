import React from 'react';
import { useIdeStore } from '../../../stores/ideStore';
import { IdeSidebarTab } from '../../../types/ide';
import { 
  Files, 
  Search, 
  GitBranch, 
  Play, 
  Boxes, 
  Settings 
} from 'lucide-react';

interface ActivityItem {
  id: IdeSidebarTab;
  title: string;
  icon: React.ReactNode;
}

const TOP_ITEMS: ActivityItem[] = [
  { id: 'explorer', title: 'Explorer (⌘⇧E)', icon: <Files className="w-5 h-5" /> },
  { id: 'search', title: 'Search (⌘⇧F)', icon: <Search className="w-5 h-5" /> },
  { id: 'git', title: 'Source Control (⌃⇧G)', icon: <GitBranch className="w-5 h-5" /> },
  { id: 'debug', title: 'Run and Debug (⌘⇧D)', icon: <Play className="w-5 h-5" /> },
  { id: 'extensions', title: 'Extensions (⌘⇧X)', icon: <Boxes className="w-5 h-5" /> }
];

export const ActivityBar: React.FC = () => {
  const { activeSidebarTab, setActiveSidebarTab, isSidebarOpen, gitUnstaged } = useIdeStore();

  return (
    <div className="w-12 h-full bg-[#181818] border-r border-[#2b2b2b] flex flex-col justify-between items-center py-2 shrink-0 select-none z-10">
      {/* Top Icons */}
      <div className="flex flex-col items-center space-y-3 w-full">
        {TOP_ITEMS.map((item) => {
          const isActive = activeSidebarTab === item.id && isSidebarOpen;

          return (
            <button
              key={item.id}
              onClick={() => setActiveSidebarTab(item.id)}
              className={`w-full py-2 flex items-center justify-center relative group transition-colors ${
                isActive ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title={item.title}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500" />
              )}
              {item.icon}

              {/* Git Badge if changes */}
              {item.id === 'git' && gitUnstaged.length > 0 && (
                <div className="absolute top-1 right-2 w-3.5 h-3.5 rounded-full bg-blue-600 text-[9px] text-white flex items-center justify-center font-bold">
                  {gitUnstaged.length}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Settings Icon */}
      <div className="flex flex-col items-center w-full">
        <button
          onClick={() => setActiveSidebarTab('settings')}
          className={`w-full py-2 flex items-center justify-center transition-colors ${
            activeSidebarTab === 'settings' && isSidebarOpen ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          }`}
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
