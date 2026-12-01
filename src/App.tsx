import React from 'react';
import { Desktop } from './components/desktop/Desktop';

export const App: React.FC = () => {
  return (
    <div className="w-full h-full select-none">
      <Desktop />
    </div>
  );
};

export default App;
