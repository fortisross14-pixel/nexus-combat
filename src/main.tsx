import './components/brand-logos.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import {App} from './App';
import './style.css';
import './premium.css';
import './watch-showcase.css';
import './arena.css';
import './pages.css';
import './themes.css';

// Colour direction preview: open the game with ?theme=broadcast, ?theme=glass or ?theme=arcade (?theme=default to reset).
try{const q=new URLSearchParams(location.search).get('theme');if(q)localStorage.setItem('nexus-theme',q==='default'?'':q);const t=localStorage.getItem('nexus-theme');if(t)document.documentElement.dataset.theme=t;}catch{/* storage blocked */}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);

// Offline support and installability. Only in the built game: the dev server serves files that change on every edit.
if(import.meta.env.PROD&&'serviceWorker' in navigator)window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{});});
