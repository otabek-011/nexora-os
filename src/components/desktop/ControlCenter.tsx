import React, { useState } from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useBuildHostStore } from '../../stores/buildHostStore';
import { 
  Wifi, 
  Bluetooth, 
  Sun, 
  Volume2, 
  Moon, 
  Server, 
  CheckCircle, 
  XCircle,
  Radio
} from 'lucide-react';

export const ControlCenter: React.FC = () => {
  const { isControlCenterOpen, toggleControlCenter, openWindow } = useWindowStore();
  const { host, initHostConnection } = useBuildHostStore();

  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true);
  const [airdropEnabled, setAirdropEnabled] = useState(true);
  const [brightness, setBrightness] = useState(90);
  const [volume, setVolume] = useState(75);

  if (!isControlCenterOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[99998] bg-transparent"
      onClick={() => toggleControlCenter(false)}
    >
      <div 
        className="fixed top-9 right-3 w-80 bg-zinc-900/90 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl p-3 text-white text-xs select-none animate-in fade-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Grid (Connectivity) */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          {/* Network Controls */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 space-y-2">
            <button 
              onClick={() => setWifiEnabled(!wifiEnabled)}
              className="flex items-center space-x-2.5 w-full hover:opacity-80 transition-opacity"
            >
              <div className={`p-1.5 rounded-full ${wifiEnabled ? 'bg-blue-600 text-white' : 'bg-zinc-700 text-zinc-400'}`}>
                <Wifi className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-[11px]">Wi-Fi</div>
                <div className="text-[10px] text-white/50">{wifiEnabled ? 'Developer-5G' : 'Off'}</div>
              </div>
            </button>

            <button 
              onClick={() => setBluetoothEnabled(!bluetoothEnabled)}
              className="flex items-center space-x-2.5 w-full hover:opacity-80 transition-opacity"
            >
              <div className={`p-1.5 rounded-full ${bluetoothEnabled ? 'bg-blue-600 text-white' : 'bg-zinc-700 text-zinc-400'}`}>
                <Bluetooth className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-[11px]">Bluetooth</div>
                <div className="text-[10px] text-white/50">{bluetoothEnabled ? 'AirPods Pro' : 'Off'}</div>
              </div>
            </button>

            <button 
              onClick={() => setAirdropEnabled(!airdropEnabled)}
              className="flex items-center space-x-2.5 w-full hover:opacity-80 transition-opacity"
            >
              <div className={`p-1.5 rounded-full ${airdropEnabled ? 'bg-blue-600 text-white' : 'bg-zinc-700 text-zinc-400'}`}>
                <Radio className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-[11px]">AirDrop</div>
                <div className="text-[10px] text-white/50">{airdropEnabled ? 'Contacts Only' : 'Off'}</div>
              </div>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex flex-col space-y-2">
            <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center space-x-2.5 flex-1">
              <div className="p-1.5 rounded-full bg-indigo-600 text-white">
                <Moon className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="font-semibold text-[11px]">Dark Mode</div>
                <div className="text-[10px] text-white/50">Always On</div>
              </div>
            </div>

            {/* Mac Build Host Card */}
            <div className={`border rounded-xl p-2.5 flex flex-col justify-between flex-1 ${
              host.status === 'connected' 
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200' 
                : 'bg-zinc-800/50 border-white/10'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[11px]">Mac Build Host</span>
                {host.status === 'connected' ? (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-zinc-500" />
                )}
              </div>
              <div className="text-[10px] opacity-70 truncate mt-1">
                {host.status === 'connected' ? host.name : 'Disconnected'}
              </div>
              <div className="mt-2 flex space-x-1">
                <button
                  type="button"
                  onClick={() => void initHostConnection()}
                  disabled={host.status === 'connecting'}
                  className="w-full rounded bg-blue-600 px-2 py-1 text-center text-[10px] font-medium hover:bg-blue-500 disabled:opacity-60"
                >
                  {host.status === 'connecting' ? 'Checking...' : 'Refresh status'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-3">
          {/* Display */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-medium">
              <span>Display</span>
              <span className="text-white/50">{brightness}%</span>
            </div>
            <div className="flex items-center space-x-2">
              <Sun className="w-4 h-4 text-white/60" />
              <input 
                type="range" 
                min="20" 
                max="100" 
                value={brightness} 
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>

          {/* Sound */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-medium">
              <span>Sound</span>
              <span className="text-white/50">{volume}%</span>
            </div>
            <div className="flex items-center space-x-2">
              <Volume2 className="w-4 h-4 text-white/60" />
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={volume} 
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
