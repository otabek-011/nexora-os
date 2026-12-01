import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Music, 
  Radio, 
  Heart, 
  Repeat, 
  Shuffle,
  Disc3
} from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  durationSec: number;
  genre: string;
  coverGradient: string;
}

const PLAYLIST: Track[] = [
  {
    id: 't-1',
    title: 'Midnight Swift Compiler (Lo-Fi)',
    artist: 'Cupertino Sound Collective',
    album: 'Apple Silicon Sessions Vol. 1',
    duration: '3:45',
    durationSec: 225,
    genre: 'Lo-Fi Chill',
    coverGradient: 'from-purple-600 via-indigo-600 to-blue-700'
  },
  {
    id: 't-2',
    title: 'Actor Isolation & Deep Focus',
    artist: 'MonoThread',
    album: 'Concurrency Dreams',
    duration: '4:12',
    durationSec: 252,
    genre: 'Ambient Synth',
    coverGradient: 'from-blue-600 via-sky-600 to-teal-500'
  },
  {
    id: 't-3',
    title: 'Liquid Glass Reflections',
    artist: 'Metal 3 Shaders',
    album: 'Sequoia Waves',
    duration: '3:20',
    durationSec: 200,
    genre: 'Downtempo',
    coverGradient: 'from-rose-500 via-pink-600 to-purple-600'
  },
  {
    id: 't-4',
    title: 'Night Shift Code Sprint',
    artist: 'Syntax Error',
    album: 'Zero Warnings',
    duration: '5:02',
    durationSec: 302,
    genre: 'Cyberpunk Lo-Fi',
    coverGradient: 'from-amber-500 via-orange-600 to-red-600'
  }
];

export const MusicApp: React.FC = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [progressSec, setProgressSec] = useState<number>(45);
  const [volume, setVolume] = useState<number>(80);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState<boolean>(true);

  const track = PLAYLIST[currentTrackIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setProgressSec((prev) => {
        if (prev >= track.durationSec) {
          setCurrentTrackIndex((i) => (i + 1) % PLAYLIST.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, track.durationSec]);

  const handleNext = () => {
    setCurrentTrackIndex((i) => (i + 1) % PLAYLIST.length);
    setProgressSec(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((i) => (i - 1 + PLAYLIST.length) % PLAYLIST.length);
    setProgressSec(0);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-[#16171d] text-white select-none overflow-hidden font-sans">
      {/* Main Track & Artwork View */}
      <div className="flex-1 p-6 flex flex-col items-center justify-center space-y-5">
        {/* Album Art with Ambient Glow */}
        <div className="relative group">
          <div className={`absolute -inset-4 rounded-3xl bg-gradient-to-r ${track.coverGradient} opacity-30 blur-2xl group-hover:opacity-50 transition-opacity`} />
          <div className={`w-44 h-44 rounded-2xl bg-gradient-to-tr ${track.coverGradient} shadow-2xl flex items-center justify-center relative z-10 border border-white/20`}>
            <Disc3 className={`w-20 h-20 text-white/80 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
          </div>
        </div>

        {/* Track Title & Artist */}
        <div className="text-center space-y-1">
          <h2 className="text-base font-bold text-white tracking-tight">{track.title}</h2>
          <p className="text-xs text-zinc-400">{track.artist} • <span className="text-zinc-500">{track.album}</span></p>
        </div>

        {/* Animated Sound Wave Bars */}
        <div className="flex items-center space-x-1 h-6">
          {[40, 75, 100, 60, 90, 45, 80, 95, 50, 70, 85, 40].map((h, i) => (
            <div
              key={i}
              style={{ height: isPlaying ? `${Math.max(20, (h + (i % 3) * 15) % 100)}%` : '15%' }}
              className="w-1 bg-gradient-to-t from-pink-500 to-rose-400 rounded-full transition-all duration-300"
            />
          ))}
        </div>
      </div>

      {/* Bottom Player Controls */}
      <div className="h-28 bg-[#1f2028] border-t border-black/40 px-6 py-4 flex flex-col justify-between shrink-0">
        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden cursor-pointer">
            <div
              style={{ width: `${(progressSec / track.durationSec) * 100}%` }}
              className="bg-pink-500 h-full rounded-full transition-all duration-300"
            />
          </div>
          <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
            <span>{formatTime(progressSec)}</span>
            <span>{track.duration}</span>
          </div>
        </div>

        {/* Control Buttons & Volume */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`p-1.5 rounded-lg hover:bg-white/10 ${isLiked ? 'text-pink-500' : 'text-zinc-500'}`}
          >
            <Heart className="w-4 h-4 fill-current" />
          </button>

          {/* Main Controls */}
          <div className="flex items-center space-x-4">
            <button onClick={handlePrev} className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white">
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-9 h-9 rounded-full bg-pink-600 hover:bg-pink-500 flex items-center justify-center text-white shadow-lg shadow-pink-600/30 transition-transform active:scale-95"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <button onClick={handleNext} className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white">
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Volume Slider */}
          <div className="flex items-center space-x-2">
            <button onClick={() => setIsMuted(!isMuted)} className="text-zinc-400 hover:text-white">
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(+e.target.value);
                setIsMuted(false);
              }}
              className="w-16 accent-pink-500 h-1 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
