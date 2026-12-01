import { version } from '../../../package.json';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BootScreenProps {
  onComplete: () => void;
}

export const BootScreen: React.FC<BootScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing Nexora Kernel...');
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Stage 1: Kernel init
    const t1 = setTimeout(() => {
      setProgress(28);
      setStatusText('Mounting Virtual File System (VFS)...');
    }, 400);

    // Stage 2: Toolchains & Engines
    const t2 = setTimeout(() => {
      setProgress(64);
      setStatusText('Starting Nexora X Studio & AI Subsystems...');
    }, 850);

    // Stage 3: Window Manager & Desktop
    const t3 = setTimeout(() => {
      setProgress(95);
      setStatusText('Preparing Nexora Workspace Environment...');
    }, 1300);

    // Stage 4: Finish
    const t4 = setTimeout(() => {
      setProgress(100);
      setStatusText('Ready');
      setIsFinished(true);
    }, 1650);

    // Stage 5: Fadeout & onComplete
    const t5 = setTimeout(() => {
      onComplete();
    }, 2100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[999999] bg-[#080D1B] flex flex-col items-center justify-center select-none overflow-hidden"
        >
          {/* Ambient Sapphire & Violet Glow Aura */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-[#3468F5]/25 via-[#8057E7]/20 to-transparent blur-3xl pointer-events-none animate-pulse" />

          {/* Central Nexora Brand Logo */}
          <div className="relative z-10 flex flex-col items-center space-y-6">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="relative"
            >
              <img
                src="/branding/nexora-full-logo.jpg"
                alt="Nexora OS"
                className="w-56 md:w-64 object-contain rounded-2xl shadow-[0_0_50px_rgba(52,104,245,0.35)] border border-[#232d4b]/60"
              />
            </motion.div>

            {/* Slogan */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-center space-y-1"
            >
              <h2 className="text-sm font-semibold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-indigo-200 to-purple-300">
                The Future of Development, Everywhere.
              </h2>
            </motion.div>

            {/* Glowing Minimalist Progress Bar */}
            <div className="w-56 md:w-64 space-y-2 pt-4">
              <div className="w-full h-1.5 bg-[#171C2C] rounded-full overflow-hidden border border-white/5 relative">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#3468F5] via-[#17C5E8] to-[#8057E7] shadow-[0_0_12px_rgba(23,197,232,0.8)]"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: 'easeOut', duration: 0.3 }}
                />
              </div>

              {/* Status Message */}
              <div className="flex items-center justify-between text-[10px] text-[#9CA6BD] font-mono px-1">
                <span>{statusText}</span>
                <span>{progress}%</span>
              </div>
            </div>
          </div>

          {/* Bottom Version */}
          <div className="absolute bottom-6 text-[11px] text-[#9CA6BD]/60 font-mono tracking-widest uppercase">
            Nexora OS {version} • Unified Cloud Toolchain
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
