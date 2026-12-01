import React, { useState } from 'react';
import { useAIStore } from '../../../stores/aiStore';
import { useVFSStore } from '../../../stores/vfsStore';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { 
  Sparkles, 
  Send, 
  Cpu, 
  Trash2, 
  Key, 
  Check, 
  Layers, 
  FileCode, 
  FileDiff,
  Bot
} from 'lucide-react';
import { DiffPreviewModal } from './DiffPreviewModal';

export const AIAssistantApp: React.FC = () => {
  const { 
    messages, 
    sendMessage, 
    isThinking, 
    provider, 
    setProvider, 
    model, 
    setModel,
    apiKey,
    setApiKeys,
    clearMessages,
    activeContextProject
  } = useAIStore();

  const { activeFilePath } = useXcodeStore();
  const { getFileContent } = useVFSStore();

  const [prompt, setPrompt] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);

  const handleSend = async () => {
    if (!prompt.trim() || isThinking) return;
    const currentPrompt = prompt;
    setPrompt('');

    const fileContent = activeFilePath ? getFileContent(activeFilePath) : undefined;
    await sendMessage(currentPrompt, {
      filePath: activeFilePath,
      fileContent
    });
  };

  const handleQuickPrompt = (text: string) => {
    setPrompt(text);
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-[#14151a] text-white text-xs select-none overflow-hidden relative">
      {/* Top Header Bar */}
      <div className="h-10 px-4 bg-[#1b1d24] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sm">Nexora AI</span>
          <span className="text-[10px] text-zinc-400 font-mono bg-white/5 px-2 py-0.5 rounded">
            Project: {activeContextProject.split('/').pop()}
          </span>
        </div>

        {/* Model & Key Controls */}
        <div className="flex items-center space-x-2">
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as any)}
            className="bg-zinc-800 border border-white/10 rounded px-2 py-1 text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="openai">OpenAI (GPT-4o)</option>
            <option value="gemini">Google Gemini 1.5</option>
            <option value="anthropic">Anthropic Claude 3.5</option>
            <option value="local">Local Intelligent Engine</option>
          </select>

          <button
            onClick={() => setShowKeyModal(true)}
            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
            title="Configure API Keys"
          >
            <Key className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={clearMessages}
            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white"
            title="Clear Chat History"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed text-xs shadow-md ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-zinc-800/80 border border-white/10 text-zinc-200 rounded-tl-none'
              }`}
            >
              <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

              {/* Diff Proposal Badge if available */}
              {msg.diffProposal && (
                <div className="mt-3 p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileDiff className="w-4 h-4 text-purple-400" />
                    <div>
                      <div className="font-semibold text-white">Suggested File Changes Ready</div>
                      <div className="text-[10px] text-zinc-400 font-mono">{msg.diffProposal.filePath}</div>
                    </div>
                  </div>

                  {msg.diffProposal.status === 'accepted' ? (
                    <span className="text-emerald-400 font-semibold text-[11px] flex items-center space-x-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied to VFS</span>
                    </span>
                  ) : (
                    <span className="text-purple-300 font-semibold text-[11px]">Diff Preview Active</span>
                  )}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-xs shrink-0">
                ME
              </div>
            )}
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center space-x-2 text-zinc-400 text-xs py-2">
            <div className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
            <span>Nexora AI is analyzing codebase & generating Swift code...</span>
          </div>
        )}
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-4 py-2 border-t border-white/5 flex items-center space-x-2 overflow-x-auto no-scrollbar shrink-0">
        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold shrink-0">Try:</span>
        {[
          'Add a Weekly Workout Chart to ContentView.swift',
          'Explain the actor pattern in NetworkClient.swift',
          'Generate a SwiftUI Liquid Glass Card',
          'Diagnose Xcode compiler warnings'
        ].map((q) => (
          <button
            key={q}
            onClick={() => handleQuickPrompt(q)}
            className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white text-[11px] whitespace-nowrap transition-colors border border-white/5 shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-[#1b1d24] border-t border-white/10 flex items-center space-x-2 shrink-0">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Ask Nexora AI about ${activeFilePath ? activeFilePath.split('/').pop() : 'your project'}...`}
          className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50"
        />

        <button
          onClick={handleSend}
          disabled={!prompt.trim() || isThinking}
          className={`p-2.5 rounded-xl font-semibold transition-all ${
            prompt.trim() && !isThinking
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Diff Preview Modal if user approval requested */}
      <DiffPreviewModal />

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-96 bg-zinc-900 border border-white/20 rounded-2xl p-5 shadow-2xl space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center space-x-2">
              <Key className="w-4 h-4 text-purple-400" />
              <span>Configure AI Provider Credentials</span>
            </h3>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Keys are stored securely in local environment and never exposed in production bundles.
            </p>

            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400 font-semibold uppercase">API Key</label>
              <input
                type="password"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none font-mono"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="py-1.5 px-3 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setApiKeys({ openai: tempKey });
                  setShowKeyModal(false);
                }}
                className="py-1.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold"
              >
                Save Credentials
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
