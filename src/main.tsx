import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import App from './App';
import './styles.css';
import './upgrade.css';
import './assistant.css';
import './readability.css';
import './paper.css';
import './luxury.css';
import './features.css';
import { applyAppearance, cachedAppearance } from './lib/appearance';

applyAppearance(cachedAppearance());
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
