import './components/brand-logos.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import {App} from './App';
import './style.css';
import './premium.css';
import './watch-showcase.css';
import './arena.css';
import './pages.css';
import './broadcast.css';
// The retired style previews stored a choice; clear it.
try{localStorage.removeItem('nexus-theme');}catch{/* storage blocked */}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);

// Offline support and installability. Only in the built game: the dev server serves files that change on every edit.
if(import.meta.env.PROD&&'serviceWorker' in navigator)window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{});});
