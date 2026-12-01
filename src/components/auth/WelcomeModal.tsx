import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../stores/authStore';
import { Shield, Sparkles, User, LogIn, ExternalLink, CheckCircle, Info, ChevronRight, X } from 'lucide-react';

export const WelcomeModal: React.FC = () => {
  const { isWelcomeModalOpen, closeWelcomeModal, signInWithGoogle, user, isAuthenticated, signOut } = useAuthStore();
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [showConfigGuide, setShowConfigGuide] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isWelcomeModalOpen && isAuthenticated) return null;

  const handleQuickSignIn = async (email: string, name: string) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await signInWithGoogle({
        email,
        name,
        avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(email)}`
      });
    } catch (e: any) {
      setErrorMsg(e.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim()) return;
    await handleQuickSignIn(customEmail.trim(), customName.trim() || customEmail.split('@')[0]);
  };

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-[#050811]/90 backdrop-blur-2xl p-4 select-none">
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg bg-[#0c1022] border border-[#232d4b] rounded-3xl shadow-[0_30px_100px_rgba(0,0,0,0.8),0_0_40px_rgba(52,104,245,0.25)] overflow-hidden text-white font-sans"
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-36 bg-gradient-to-b from-[#3468F5]/30 to-transparent blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-8 text-center relative z-10 space-y-3">
          <div className="flex justify-center mb-1">
            <img
              src="/branding/nexora-full-logo.jpg"
              alt="Nexora OS"
              className="w-48 object-contain rounded-2xl shadow-[0_0_35px_rgba(52,104,245,0.4)] border border-[#232d4b]"
            />
          </div>

          <h2 className="text-xl font-bold tracking-tight text-white flex items-center justify-center space-x-2">
            <span>Welcome to Nexora OS</span>
          </h2>

          <p className="text-xs text-[#9CA6BD] max-w-sm mx-auto leading-relaxed">
            The Future of Development, Everywhere. Sign in with your Google account to access your isolated workspace, projects, and persistent cloud storage.
          </p>
        </div>

        {/* Modal Body */}
        <div className="px-8 pb-8 space-y-5 relative z-10">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs text-center animate-in fade-in">
              {errorMsg}
            </div>
          )}

          {/* Primary Action: Continue with Google */}
          <button
            onClick={() => handleQuickSignIn('developer.alice@example.com', 'Alice Developer')}
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-white text-zinc-900 font-semibold text-xs flex items-center justify-center space-x-3 shadow-lg hover:bg-zinc-100 active:scale-[0.99] transition-all cursor-pointer"
          >
            {/* Google G Logo SVG */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{isLoading ? 'Verifying with Google...' : 'Continue with Google'}</span>
          </button>

          {/* Quick Account Switcher for Multi-Tenant Isolation Testing */}
          <div className="space-y-2 pt-2 border-t border-[#1f2845]">
            <div className="flex items-center justify-between text-[11px] text-[#9CA6BD]">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Test Account Isolation:</span>
              <span className="text-[10px] text-cyan-400">Strict Multi-Tenant</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleQuickSignIn('developer.alice@example.com', 'Alice Developer')}
                disabled={isLoading}
                className="p-2.5 rounded-xl bg-[#171C2C] hover:bg-[#20273d] border border-[#232d4b] text-left flex items-center space-x-2 transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-300 font-bold text-xs shrink-0">
                  A
                </div>
                <div className="truncate">
                  <div className="text-xs font-semibold text-white group-hover:text-blue-300">Alice (Dev A)</div>
                  <div className="text-[10px] text-[#9CA6BD] truncate">developer.alice@example.com</div>
                </div>
              </button>

              <button
                onClick={() => handleQuickSignIn('developer.bob@example.com', 'Bob Engineer')}
                disabled={isLoading}
                className="p-2.5 rounded-xl bg-[#171C2C] hover:bg-[#20273d] border border-[#232d4b] text-left flex items-center space-x-2 transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 font-bold text-xs shrink-0">
                  B
                </div>
                <div className="truncate">
                  <div className="text-xs font-semibold text-white group-hover:text-purple-300">Bob (Dev B)</div>
                  <div className="text-[10px] text-[#9CA6BD] truncate">developer.bob@example.com</div>
                </div>
              </button>
            </div>
          </div>

          {/* Custom Google Email Input */}
          <form onSubmit={handleCustomSignIn} className="space-y-2 pt-2">
            <div className="flex space-x-2">
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="Enter any custom Google email..."
                className="flex-1 bg-black/40 border border-[#232d4b] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#3468F5]"
              />
              <button
                type="submit"
                disabled={!customEmail.trim() || isLoading}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#3468F5] to-[#8057E7] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-40 transition-all cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </form>

          {/* Google Cloud Console Setup Guide Link */}
          <div className="pt-2 flex items-center justify-between text-[11px] text-[#9CA6BD]">
            <button
              onClick={() => setShowConfigGuide(!showConfigGuide)}
              className="text-[#17C5E8] hover:underline flex items-center space-x-1"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Google Cloud Console Setup Instructions</span>
            </button>
            {isAuthenticated && (
              <button
                onClick={closeWelcomeModal}
                className="text-zinc-400 hover:text-white"
              >
                Continue to Desktop →
              </button>
            )}
          </div>

          {showConfigGuide && (
            <div className="p-4 rounded-xl bg-[#171C2C] border border-[#232d4b] text-[11px] space-y-2 text-zinc-300 animate-in fade-in">
              <div className="font-semibold text-white flex items-center space-x-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Google OAuth 2.0 Production Configuration</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 text-zinc-400 leading-relaxed text-[10px]">
                <li>Google Cloud Console ga kiring: <span className="font-mono text-cyan-300">console.cloud.google.com</span></li>
                <li>Yangi loyiha oching va <b>APIs & Services &gt; Credentials</b> bo‘limiga o‘ting.</li>
                <li><b>Create Credentials &gt; OAuth client ID</b> (Web application) ni tanlang.</li>
                <li>Authorized JavaScript origins: <span className="font-mono text-cyan-300">http://localhost:5173</span></li>
                <li>Authorized redirect URIs: <span className="font-mono text-cyan-300">http://localhost:5173/auth/callback</span></li>
                <li>Olingan <span className="font-mono text-white">GOOGLE_CLIENT_ID</span> va <span className="font-mono text-white">GOOGLE_CLIENT_SECRET</span> qiymatlarini server <span className="font-mono text-white">.env</span> fayliga yozing.</li>
              </ol>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
