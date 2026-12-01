import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';

// Configure Monaco to use locally installed package for instant zero-latency loading
loader.config({ monaco });

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
