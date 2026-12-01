import React, { useState } from 'react';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { Sliders, Eye, Palette, Layout, Type, Shield, Layers } from 'lucide-react';

export const InspectorPanel: React.FC = () => {
  const { selectedViewElement, setSelectedViewElement } = useXcodeStore();

  const [activeInspectorTab, setActiveInspectorTab] = useState<'attributes' | 'hierarchy'>('attributes');
  const [padding, setPadding] = useState(16);
  const [cornerRadius, setCornerRadius] = useState(20);
  const [textColor, setTextColor] = useState('#007AFF');
  const [opacity, setOpacity] = useState(100);
  const [fontWeight, setFontWeight] = useState('bold');

  return (
    <div className="w-64 h-full bg-[#1e2029] border-l border-[#2a2e3d] flex flex-col shrink-0 text-xs">
      {/* Inspector Tabs */}
      <div className="h-9 px-2 bg-[#1a1c24] border-b border-[#2a2e3d] flex items-center justify-between text-zinc-400">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveInspectorTab('attributes')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              activeInspectorTab === 'attributes' ? 'bg-zinc-800 text-white' : 'hover:text-zinc-200'
            }`}
          >
            Attributes
          </button>
          <button
            onClick={() => setActiveInspectorTab('hierarchy')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              activeInspectorTab === 'hierarchy' ? 'bg-zinc-800 text-white' : 'hover:text-zinc-200'
            }`}
          >
            Hierarchy
          </button>
        </div>
        <Sliders className="w-3.5 h-3.5 text-zinc-500" />
      </div>

      {activeInspectorTab === 'attributes' ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Selected Component Header */}
          <div className="p-2.5 bg-zinc-800/60 border border-white/5 rounded-lg">
            <div className="text-[10px] uppercase font-semibold text-zinc-500 tracking-wider">SwiftUI View</div>
            <div className="font-semibold text-white mt-0.5">{selectedViewElement || 'ContentView'}</div>
            <div className="text-[10px] text-blue-400 font-mono mt-0.5">struct ContentView: View</div>
          </div>

          {/* Layout Modifiers */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-zinc-400 flex items-center space-x-1.5">
              <Layout className="w-3.5 h-3.5 text-blue-400" />
              <span>Layout & Padding</span>
            </span>

            <div className="space-y-1.5 bg-black/20 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">.padding()</span>
                <span className="font-mono text-white">{padding}pt</span>
              </div>
              <input
                type="range"
                min="0"
                max="48"
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value))}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />

              <div className="flex justify-between items-center text-[11px] pt-1">
                <span className="text-zinc-400">.cornerRadius()</span>
                <span className="font-mono text-white">{cornerRadius}pt</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={cornerRadius}
                onChange={(e) => setCornerRadius(Number(e.target.value))}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>

          {/* Typography */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-zinc-400 flex items-center space-x-1.5">
              <Type className="w-3.5 h-3.5 text-orange-400" />
              <span>Typography & Styling</span>
            </span>

            <div className="space-y-2 bg-black/20 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Weight</span>
                <select
                  value={fontWeight}
                  onChange={(e) => setFontWeight(e.target.value)}
                  className="bg-zinc-800 border border-white/10 rounded px-2 py-0.5 text-xs text-white focus:outline-none"
                >
                  <option value="regular">Regular</option>
                  <option value="medium">Medium</option>
                  <option value="semibold">Semibold</option>
                  <option value="bold">Bold</option>
                  <option value="heavy">Heavy</option>
                </select>
              </div>

              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Tint Color</span>
                <div className="flex items-center space-x-1.5">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-5 h-5 rounded cursor-pointer border border-white/20 bg-transparent"
                  />
                  <span className="font-mono text-[10px] text-zinc-300">{textColor}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Opacity & Visual Effects */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-zinc-400 flex items-center space-x-1.5">
              <Palette className="w-3.5 h-3.5 text-purple-400" />
              <span>Appearance & Material</span>
            </span>

            <div className="space-y-1.5 bg-black/20 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">.opacity()</span>
                <span className="font-mono text-white">{opacity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="text-[10px] text-zinc-500 mt-1">Material: .regularMaterial</div>
            </div>
          </div>
        </div>
      ) : (
        /* View Hierarchy */
        <div className="flex-1 overflow-y-auto p-2 font-mono text-[11px] space-y-1">
          <div className="px-2 py-1 text-zinc-500 font-semibold uppercase text-[10px]">View Tree</div>
          
          <div 
            onClick={() => setSelectedViewElement('NavigationStack')}
            className={`px-2 py-1.5 rounded cursor-pointer flex items-center space-x-1.5 ${
              selectedViewElement === 'NavigationStack' ? 'bg-blue-600/30 text-white' : 'text-zinc-400 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3 h-3 text-blue-400" />
            <span>NavigationStack</span>
          </div>

          <div 
            onClick={() => setSelectedViewElement('ScrollView')}
            className={`px-2 py-1.5 ml-3 rounded cursor-pointer flex items-center space-x-1.5 ${
              selectedViewElement === 'ScrollView' ? 'bg-blue-600/30 text-white' : 'text-zinc-400 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3 h-3 text-sky-400" />
            <span>ScrollView</span>
          </div>

          <div 
            onClick={() => setSelectedViewElement('VStack')}
            className={`px-2 py-1.5 ml-6 rounded cursor-pointer flex items-center space-x-1.5 ${
              selectedViewElement === 'VStack' ? 'bg-blue-600/30 text-white' : 'text-zinc-400 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3 h-3 text-emerald-400" />
            <span>VStack(spacing: 20)</span>
          </div>

          <div 
            onClick={() => setSelectedViewElement('ActivityRingsCard')}
            className={`px-2 py-1.5 ml-9 rounded cursor-pointer flex items-center space-x-1.5 ${
              selectedViewElement === 'ActivityRingsCard' ? 'bg-blue-600/30 text-white' : 'text-zinc-300 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3 h-3 text-orange-400" />
            <span>ActivityRingsCard</span>
          </div>

          <div 
            onClick={() => setSelectedViewElement('WeeklyInsights')}
            className={`px-2 py-1.5 ml-9 rounded cursor-pointer flex items-center space-x-1.5 ${
              selectedViewElement === 'WeeklyInsights' ? 'bg-blue-600/30 text-white' : 'text-zinc-300 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3 h-3 text-purple-400" />
            <span>WeeklyInsightsCard</span>
          </div>
        </div>
      )}
    </div>
  );
};
