import React, { useState } from 'react';
import { Delete, Binary, Hash } from 'lucide-react';

export const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState<string>('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState<boolean>(false);
  const [mode, setMode] = useState<'standard' | 'programmer'>('standard');

  const handleDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const handleDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPrevValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const handleToggleSign = () => {
    const val = parseFloat(display);
    setDisplay((val * -1).toString());
  };

  const handlePercent = () => {
    const val = parseFloat(display);
    setDisplay((val / 100).toString());
  };

  const performOperation = (nextOp: string) => {
    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operation) {
      const currentVal = prevValue;
      let result = 0;
      switch (operation) {
        case '+': result = currentVal + inputValue; break;
        case '-': result = currentVal - inputValue; break;
        case '×': result = currentVal * inputValue; break;
        case '÷': result = inputValue !== 0 ? currentVal / inputValue : 0; break;
        default: result = inputValue;
      }
      setPrevValue(result);
      setDisplay(result.toString());
    }

    setWaitingForOperand(true);
    setOperation(nextOp === '=' ? null : nextOp);
  };

  const currentNum = parseInt(display, 10) || 0;

  return (
    <div className="flex-1 h-full flex flex-col bg-[#1c1c1e] text-white select-none overflow-hidden p-3 font-sans">
      {/* Mode Selector */}
      <div className="flex items-center justify-between pb-2 border-b border-white/5">
        <span className="text-[10px] text-zinc-400 uppercase font-semibold">Calculator</span>
        <button
          onClick={() => setMode(mode === 'standard' ? 'programmer' : 'standard')}
          className="text-[10px] text-blue-400 hover:text-blue-300 font-mono flex items-center space-x-1"
        >
          <Binary className="w-3 h-3" />
          <span>{mode === 'standard' ? 'Programmer' : 'Standard'}</span>
        </button>
      </div>

      {/* Programmer Radix Readouts */}
      {mode === 'programmer' && (
        <div className="py-2 space-y-1 font-mono text-[10px] text-zinc-400 border-b border-white/5">
          <div className="flex justify-between">
            <span className="text-zinc-500">HEX</span>
            <span className="text-amber-400 font-bold">{currentNum.toString(16).toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">DEC</span>
            <span className="text-white font-bold">{currentNum.toString(10)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">BIN</span>
            <span className="text-emerald-400 font-bold">{currentNum.toString(2).padStart(8, '0')}</span>
          </div>
        </div>
      )}

      {/* Main Display */}
      <div className="flex-1 flex items-end justify-end p-3 text-4xl font-light font-mono tracking-tight text-white overflow-hidden">
        <span className="truncate">{display}</span>
      </div>

      {/* Keypad Grid */}
      <div className="grid grid-cols-4 gap-2 pt-2">
        {/* Row 1 */}
        <button onClick={handleClear} className="h-11 rounded-full bg-zinc-700 hover:bg-zinc-600 text-white font-medium text-sm transition-colors">AC</button>
        <button onClick={handleToggleSign} className="h-11 rounded-full bg-zinc-700 hover:bg-zinc-600 text-white font-medium text-sm transition-colors">±</button>
        <button onClick={handlePercent} className="h-11 rounded-full bg-zinc-700 hover:bg-zinc-600 text-white font-medium text-sm transition-colors">%</button>
        <button onClick={() => performOperation('÷')} className={`h-11 rounded-full font-medium text-lg transition-colors ${operation === '÷' ? 'bg-white text-orange-500' : 'bg-orange-500 hover:bg-orange-400 text-white'}`}>÷</button>

        {/* Row 2 */}
        <button onClick={() => handleDigit('7')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">7</button>
        <button onClick={() => handleDigit('8')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">8</button>
        <button onClick={() => handleDigit('9')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">9</button>
        <button onClick={() => performOperation('×')} className={`h-11 rounded-full font-medium text-lg transition-colors ${operation === '×' ? 'bg-white text-orange-500' : 'bg-orange-500 hover:bg-orange-400 text-white'}`}>×</button>

        {/* Row 3 */}
        <button onClick={() => handleDigit('4')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">4</button>
        <button onClick={() => handleDigit('5')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">5</button>
        <button onClick={() => handleDigit('6')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">6</button>
        <button onClick={() => performOperation('-')} className={`h-11 rounded-full font-medium text-lg transition-colors ${operation === '-' ? 'bg-white text-orange-500' : 'bg-orange-500 hover:bg-orange-400 text-white'}`}>−</button>

        {/* Row 4 */}
        <button onClick={() => handleDigit('1')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">1</button>
        <button onClick={() => handleDigit('2')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">2</button>
        <button onClick={() => handleDigit('3')} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">3</button>
        <button onClick={() => performOperation('+')} className={`h-11 rounded-full font-medium text-lg transition-colors ${operation === '+' ? 'bg-white text-orange-500' : 'bg-orange-500 hover:bg-orange-400 text-white'}`}>+</button>

        {/* Row 5 */}
        <button onClick={() => handleDigit('0')} className="col-span-2 h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm px-6 text-left transition-colors">0</button>
        <button onClick={handleDecimal} className="h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-sm transition-colors">.</button>
        <button onClick={() => performOperation('=')} className="h-11 rounded-full bg-orange-500 hover:bg-orange-400 text-white font-medium text-lg transition-colors">=</button>
      </div>
    </div>
  );
};
