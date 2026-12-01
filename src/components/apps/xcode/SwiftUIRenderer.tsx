import React from 'react';
import { SwiftUIElement, SwiftUIModifier } from '../../../services/swiftui/swiftUIParser';
import { 
  Flame, 
  Heart, 
  Play, 
  Pause, 
  Activity, 
  Sparkles, 
  Bolt, 
  Star, 
  CheckCircle2, 
  ShieldCheck, 
  Settings, 
  Folder, 
  Compass, 
  Smartphone,
  ChevronRight,
  Info
} from 'lucide-react';

interface SwiftUIRendererProps {
  element: SwiftUIElement | null;
  stateVars?: Record<string, any>;
  onStateChange?: (varName: string, value: any) => void;
  isDark?: boolean;
}

/**
 * Maps Apple SF Symbol names (e.g. "flame.fill", "pause.fill") to Lucide Icons.
 */
function renderSFSymbol(name: string, className = 'w-4 h-4') {
  const cleanName = name.toLowerCase().replace(/\.fill$/, '').replace(/\./g, '-');
  switch (cleanName) {
    case 'flame': return <Flame className={className} />;
    case 'heart': return <Heart className={className} />;
    case 'play': return <Play className={className} />;
    case 'pause': return <Pause className={className} />;
    case 'activity': return <Activity className={className} />;
    case 'bolt': return <Bolt className={className} />;
    case 'star': return <Star className={className} />;
    case 'checkmark-circle':
    case 'checkmark': return <CheckCircle2 className={className} />;
    case 'shield': return <ShieldCheck className={className} />;
    case 'gear':
    case 'gearshape': return <Settings className={className} />;
    default: return <Sparkles className={className} />;
  }
}

/**
 * Computes Tailwind CSS classes from SwiftUI chained modifiers.
 */
function applyModifiers(modifiers: SwiftUIModifier[], isDark = true): string {
  const classes: string[] = [];

  for (const mod of modifiers) {
    const { name, rawArgs } = mod;

    if (name === 'bold') {
      classes.push('font-bold');
    } else if (name === 'italic') {
      classes.push('italic');
    } else if (name === 'font') {
      if (rawArgs.includes('largeTitle')) classes.push('text-3xl font-extrabold tracking-tight');
      else if (rawArgs.includes('title3')) classes.push('text-lg font-bold');
      else if (rawArgs.includes('title2')) classes.push('text-xl font-bold');
      else if (rawArgs.includes('title')) classes.push('text-2xl font-bold tracking-tight');
      else if (rawArgs.includes('headline')) classes.push('text-sm font-semibold');
      else if (rawArgs.includes('subheadline')) classes.push('text-xs font-medium');
      else if (rawArgs.includes('caption')) classes.push('text-[10px] text-zinc-400');
      else if (rawArgs.includes('body')) classes.push('text-xs');
      if (rawArgs.includes('bold')) classes.push('font-bold');
    } else if (name === 'foregroundColor' || name === 'foregroundStyle') {
      if (rawArgs.includes('orange')) classes.push('text-orange-500');
      else if (rawArgs.includes('blue')) classes.push('text-blue-500');
      else if (rawArgs.includes('red')) classes.push('text-red-500');
      else if (rawArgs.includes('green')) classes.push('text-emerald-500');
      else if (rawArgs.includes('white')) classes.push('text-white');
      else if (rawArgs.includes('secondary')) classes.push('text-zinc-400');
      else if (rawArgs.includes('primary')) classes.push(isDark ? 'text-white' : 'text-zinc-900');
    } else if (name === 'padding') {
      if (rawArgs.includes('horizontal')) classes.push('px-4');
      else if (rawArgs.includes('vertical')) classes.push('py-2');
      else classes.push('p-3');
    } else if (name === 'background') {
      if (rawArgs.includes('red')) classes.push('bg-red-500');
      else if (rawArgs.includes('green')) classes.push('bg-emerald-500');
      else if (rawArgs.includes('blue')) classes.push('bg-blue-600');
      else if (rawArgs.includes('secondarySystemBackground')) classes.push(isDark ? 'bg-zinc-900/90' : 'bg-zinc-200');
      else classes.push(isDark ? 'bg-zinc-900/80' : 'bg-white shadow-sm');
    } else if (name === 'cornerRadius') {
      classes.push('rounded-2xl');
    } else if (name === 'frame') {
      if (rawArgs.includes('maxWidth: .infinity')) classes.push('w-full');
      if (rawArgs.includes('height: 50')) classes.push('h-12');
      else if (rawArgs.includes('height: 200')) classes.push('min-h-[160px]');
    } else if (name === 'shadow') {
      classes.push('shadow-lg');
    }
  }

  return classes.join(' ');
}

export const SwiftUIRenderer: React.FC<SwiftUIRendererProps> = ({
  element,
  stateVars = {},
  onStateChange,
  isDark = true
}) => {
  if (!element) return null;

  const modifierClasses = applyModifiers(element.modifiers, isDark);

  switch (element.type) {
    case 'Text': {
      return (
        <span className={`inline-block ${modifierClasses}`}>
          {element.props.text}
        </span>
      );
    }

    case 'Label': {
      return (
        <div className={`flex items-center space-x-1.5 ${modifierClasses}`}>
          {element.props.systemImage && renderSFSymbol(element.props.systemImage, 'w-4 h-4 fill-current')}
          <span>{element.props.text}</span>
        </div>
      );
    }

    case 'Image': {
      return (
        <div className={`inline-flex items-center justify-center ${modifierClasses}`}>
          {element.props.systemImage && renderSFSymbol(element.props.systemImage, 'w-4 h-4 fill-current')}
        </div>
      );
    }

    case 'Spacer': {
      return <div className="flex-1 min-w-[4px] min-h-[4px]" />;
    }

    case 'Divider': {
      return <div className="h-px bg-white/10 w-full my-2" />;
    }

    case 'MetricPill': {
      const { title, value, unit, color } = element.props;
      let colorClass = 'text-blue-400';
      if (color === 'red') colorClass = 'text-red-500';
      else if (color === 'orange') colorClass = 'text-orange-400';
      else if (color === 'green') colorClass = 'text-emerald-400';

      return (
        <div className={`p-2.5 rounded-xl text-center ${isDark ? 'bg-zinc-800/80' : 'bg-zinc-100'} ${modifierClasses}`}>
          <div className="text-[10px] text-zinc-400">{title}</div>
          <div className={`text-base font-bold ${colorClass}`}>{value}</div>
          <div className="text-[9px] text-zinc-500">{unit}</div>
        </div>
      );
    }

    case 'RoundedRectangle': {
      return (
        <div className={`w-full rounded-3xl ${isDark ? 'bg-zinc-900/90' : 'bg-zinc-200'} ${modifierClasses}`} />
      );
    }

    case 'VStack': {
      const spacing = element.props.spacing ?? 12;
      const align = element.props.alignment === 'leading' ? 'items-start' : element.props.alignment === 'trailing' ? 'items-end' : 'items-center';

      return (
        <div 
          style={{ gap: `${spacing}px` }}
          className={`flex flex-col w-full ${align} ${modifierClasses}`}
        >
          {element.children?.map((child) => (
            <SwiftUIRenderer
              key={child.id}
              element={child}
              stateVars={stateVars}
              onStateChange={onStateChange}
              isDark={isDark}
            />
          ))}
        </div>
      );
    }

    case 'HStack': {
      const spacing = element.props.spacing ?? 12;
      return (
        <div 
          style={{ gap: `${spacing}px` }}
          className={`flex flex-row items-center w-full justify-between ${modifierClasses}`}
        >
          {element.children?.map((child) => (
            <SwiftUIRenderer
              key={child.id}
              element={child}
              stateVars={stateVars}
              onStateChange={onStateChange}
              isDark={isDark}
            />
          ))}
        </div>
      );
    }

    case 'ZStack': {
      return (
        <div className={`relative w-full flex items-center justify-center ${modifierClasses}`}>
          {element.children?.map((child) => (
            <div key={child.id} className="w-full">
              <SwiftUIRenderer
                element={child}
                stateVars={stateVars}
                onStateChange={onStateChange}
                isDark={isDark}
              />
            </div>
          ))}
        </div>
      );
    }

    case 'Button': {
      return (
        <button
          onClick={() => {
            // Trigger interactive reaction
            if (onStateChange) {
              const currentTracking = stateVars['isTracking'] !== false;
              onStateChange('isTracking', !currentTracking);
              onStateChange('heartRate', (stateVars['heartRate'] || 74) + 8);
              onStateChange('dailySteps', (stateVars['dailySteps'] || 8420) + 35);
            }
          }}
          className={`flex items-center justify-center cursor-pointer transition-transform active:scale-95 select-none ${modifierClasses}`}
        >
          {element.children?.map((child) => (
            <SwiftUIRenderer
              key={child.id}
              element={child}
              stateVars={stateVars}
              onStateChange={onStateChange}
              isDark={isDark}
            />
          ))}
        </button>
      );
    }

    case 'NavigationStack':
    case 'ScrollView':
    case 'List':
    case 'Group': {
      return (
        <div className={`w-full flex-1 flex flex-col overflow-y-auto ${modifierClasses}`}>
          {element.children?.map((child) => (
            <SwiftUIRenderer
              key={child.id}
              element={child}
              stateVars={stateVars}
              onStateChange={onStateChange}
              isDark={isDark}
            />
          ))}
        </div>
      );
    }

    default: {
      return (
        <div className={`p-2 border border-dashed border-amber-500/40 rounded-lg text-amber-300 text-[10px] ${modifierClasses}`}>
          <span>SwiftUI Custom: &lt;{element.type}&gt;</span>
        </div>
      );
    }
  }
};
