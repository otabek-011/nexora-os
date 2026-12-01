import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useWindowStore } from '../../stores/windowStore';
import { AppId } from '../../types/os';
import { 
  Folder, 
  Hammer, 
  Code2, 
  Smartphone, 
  Sparkles, 
  Terminal, 
  Compass, 
  Settings,
  FileText,
  Activity,
  Calculator,
  Music,
  ShoppingBag
} from 'lucide-react';

interface DockItem {
  id: AppId;
  name: string;
  iconBg: string;
  icon: React.ReactNode;
}

const DOCK_ITEMS: DockItem[] = [
  {
    id: 'finder',
    name: 'Nexora Files',
    iconBg: 'from-blue-600 via-indigo-600 to-sky-500',
    icon: <Folder className="w-5 h-5 text-white fill-white/20" />
  },
  {
    id: 'xcode',
    name: 'Nexora X Studio',
    iconBg: 'from-blue-600 via-indigo-700 to-violet-600 shadow-[0_0_12px_rgba(52,104,245,0.4)]',
    icon: <Hammer className="w-5 h-5 text-white" />
  },
  {
    id: 'codestudio',
    name: 'Nexora Studio',
    iconBg: 'from-sky-600 via-blue-700 to-cyan-500 shadow-[0_0_12px_rgba(23,197,232,0.4)]',
    icon: <Code2 className="w-5 h-5 text-white" />
  },
  {
    id: 'simulator',
    name: 'Nexora Simulator',
    iconBg: 'from-zinc-800 via-slate-800 to-slate-900 border border-white/20',
    icon: <Smartphone className="w-5 h-5 text-cyan-400" />
  },
  {
    id: 'safari',
    name: 'Nexora Browser',
    iconBg: 'from-blue-500 via-sky-500 to-cyan-600 shadow-[0_0_12px_rgba(23,197,232,0.4)]',
    icon: <Compass className="w-5 h-5 text-white" />
  },
  {
    id: 'ai',
    name: 'Nexora AI',
    iconBg: 'from-purple-600 via-violet-600 to-pink-500 shadow-[0_0_12px_rgba(128,87,231,0.5)]',
    icon: <Sparkles className="w-5 h-5 text-white" />
  },
  {
    id: 'terminal',
    name: 'Nexora Terminal',
    iconBg: 'from-black to-slate-950 border border-cyan-500/30',
    icon: <Terminal className="w-5 h-5 text-cyan-400" />
  },
  {
    id: 'notes',
    name: 'Nexora Notes',
    iconBg: 'from-amber-500 via-amber-600 to-yellow-600',
    icon: <FileText className="w-5 h-5 text-white" />
  },
  {
    id: 'activity',
    name: 'Nexora Activity Monitor',
    iconBg: 'from-emerald-500 via-teal-600 to-cyan-700',
    icon: <Activity className="w-5 h-5 text-white" />
  },
  {
    id: 'calculator',
    name: 'Nexora Calculator',
    iconBg: 'from-zinc-700 via-zinc-800 to-zinc-900',
    icon: <Calculator className="w-5 h-5 text-orange-400" />
  },
  {
    id: 'music',
    name: 'Nexora Music',
    iconBg: 'from-rose-500 via-pink-600 to-purple-600',
    icon: <Music className="w-5 h-5 text-white" />
  },
  {
    id: 'appstore',
    name: 'Nexora Store',
    iconBg: 'from-blue-600 via-indigo-600 to-violet-700',
    icon: <ShoppingBag className="w-5 h-5 text-white" />
  },
  {
    id: 'settings',
    name: 'Nexora Settings',
    iconBg: 'from-slate-800 via-slate-900 to-[#171C2C] border border-[#3468F5]/30',
    icon: <img src="/branding/nexora-icon-32.png" className="w-5 h-5 rounded-md object-contain" alt="Nexora Settings" />
  }
];

interface DockIconProps {
  item: DockItem;
  mouseX: any;
  isRunning: boolean;
  onOpen: () => void;
}

const DockIcon: React.FC<DockIconProps> = ({ item, mouseX, isRunning, onOpen }) => {
  const iconRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isBouncing, setIsBouncing] = useState(false);

  // Distance from cursor to icon center
  const distance = useTransform(mouseX, (val: number) => {
    if (typeof val !== 'number' || !Number.isFinite(val) || val < -500) {
      return 1000;
    }
    const bounds = iconRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width === 0) return 1000;
    return val - bounds.x - bounds.width / 2;
  });

  // Authentic macOS Fish-Eye Magnification curve
  const widthSync = useTransform(distance, [-110, 0, 110], [42, 60, 42]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 220, damping: 15 });

  const handleClick = () => {
    setIsBouncing(true);
    setTimeout(() => setIsBouncing(false), 800);
    onOpen();
  };

  return (
    <div 
      ref={iconRef}
      className="relative flex flex-col items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Tooltip */}
      {isHovered && (
        <div className="absolute -top-10 bg-zinc-800/90 backdrop-blur-md text-white text-[10px] font-medium px-2 py-1 rounded-md shadow-lg border border-white/10 pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 z-50">
          {item.name}
        </div>
      )}

      {/* Magnifying Animated Icon */}
      <motion.button
        style={{ width, height: width }}
        animate={isBouncing ? { y: [0, -18, 0, -8, 0] } : { y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        onClick={handleClick}
        className="rounded-xl flex items-center justify-center cursor-pointer shadow-lg active:brightness-90 transition-transform origin-bottom"
      >
        <div className={`w-full h-full rounded-xl bg-gradient-to-br ${item.iconBg} flex items-center justify-center shadow-inner p-1.5`}>
          {item.icon}
        </div>
      </motion.button>

      {/* Running Indicator Dot */}
      <div className="h-1 flex items-center justify-center mt-1">
        {isRunning && (
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(23,197,232,1)] animate-pulse" />
        )}
      </div>
    </div>
  );
};

export const Dock: React.FC = () => {
  const { windows, openWindow } = useWindowStore();
  const mouseX = useMotionValue(-10000);

  const [isHoveringDockArea, setIsHoveringDockArea] = useState(false);

  // Check if any non-minimized window is currently on screen
  const isAnyWindowOpen = windows.some((w) => !w.isMinimized);

  // Auto-hide when windows are active unless cursor moves to the bottom edge
  const shouldShowDock = !isAnyWindowOpen || isHoveringDockArea;

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Reveal dock when cursor reaches bottom 18px of the screen
      if (e.clientY >= window.innerHeight - 18) {
        setIsHoveringDockArea(true);
      } else if (e.clientY < window.innerHeight - 60) {
        // Hide dock & reset fish-eye magnification immediately when cursor moves up
        setIsHoveringDockArea(false);
        mouseX.set(-10000);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX]);

  const handleMouseLeaveDock = () => {
    setIsHoveringDockArea(false);
    mouseX.set(-10000);
  };

  const isAppRunning = (appId: AppId) => {
    return windows.some((w) => w.appId === appId);
  };

  return (
    <>
      {/* Invisible Hover Trigger Edge at very bottom */}
      <div
        onMouseEnter={() => setIsHoveringDockArea(true)}
        className="fixed bottom-0 left-0 right-0 h-3 z-[9988] pointer-events-auto"
      />

      {/* Animated Auto-Hiding Dock with clean transform isolation */}
      <motion.div 
        onMouseEnter={() => setIsHoveringDockArea(true)}
        onMouseLeave={handleMouseLeaveDock}
        onMouseMove={(e) => mouseX.set(e.pageX)}
        animate={{
          y: shouldShowDock ? 0 : 120,
          opacity: shouldShowDock ? 1 : 0
        }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        style={{
          left: '50%',
          x: '-50%',
          pointerEvents: shouldShowDock ? 'auto' : 'none'
        }}
        className="fixed bottom-2.5 z-[9990] flex items-end"
      >
        <div 
          onMouseLeave={handleMouseLeaveDock}
          className="flex items-end space-x-2 px-3 py-1.5 bg-[#0a0e1e]/85 backdrop-blur-3xl border border-[#232d4b] rounded-2xl shadow-[0_20px_50px_rgba(8,13,27,0.9),0_0_20px_rgba(52,104,245,0.15)]"
        >
          {DOCK_ITEMS.map((item) => (
            <DockIcon
              key={item.id}
              item={item}
              mouseX={mouseX}
              isRunning={isAppRunning(item.id)}
              onOpen={() => openWindow(item.id)}
            />
          ))}
        </div>
      </motion.div>
    </>
  );
};
