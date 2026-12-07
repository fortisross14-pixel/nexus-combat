import {useEffect,useState} from 'react';
import {Download,Share,X} from 'lucide-react';
import './install-app.css';

interface PromptEvent extends Event {prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>;}
/* The browser hands out its install prompt once per page load; keep it for whichever button asks. */
let deferred:PromptEvent|null=null;
const listeners=new Set<()=>void>();
const notify=()=>listeners.forEach(l=>l());
if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e as PromptEvent;notify();});
 window.addEventListener('appinstalled',()=>{deferred=null;notify();});
}
const standalone=()=>typeof window!=='undefined'&&(matchMedia('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true);
const isIos=()=>typeof navigator!=='undefined'&&/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

/** Whether the game can be installed here, and how. */
export function useInstall(){
 const [,tick]=useState(0);
 useEffect(()=>{const l=()=>tick(n=>n+1);listeners.add(l);return()=>{listeners.delete(l);};},[]);
 const installed=standalone();
 const mode:'prompt'|'ios'|null=installed?null:deferred?'prompt':isIos()?'ios':null;
 const install=async()=>{if(!deferred)return;const e=deferred;await e.prompt();await e.userChoice.catch(()=>null);deferred=null;notify();};
 return {mode,install};
}

/** "Install app" button. Hidden when already installed or when the browser offers no way to install. */
export function InstallButton({variant='button'}:{variant?:'button'|'banner'}){
 const {mode,install}=useInstall();
 const [help,setHelp]=useState(false);
 if(!mode)return null;
 const onClick=()=>{if(mode==='prompt')install();else setHelp(true);};
 const button=<button className="bd-btn bd-btn-next ia-btn" onClick={onClick}><Download size={16}/>Install app</button>;
 return <>
  {variant==='banner'?<section className="ia-banner" aria-label="Install the game"><img src="./icons/icon-192.png" alt="" width={44} height={44}/><div><b>Play NEXUS as an app</b><span>Own icon on your home screen, full screen, works offline.</span></div>{button}</section>:button}
  {help&&<div className="ia-help" role="dialog" aria-modal="true" aria-label="Add to Home Screen" onClick={()=>setHelp(false)}>
   <div className="ia-help-card" onClick={e=>e.stopPropagation()}>
    <button className="nx-icon ia-close" onClick={()=>setHelp(false)} aria-label="Close"><X size={18}/></button>
    <b>Add NEXUS to your Home Screen</b>
    <ol><li>Tap <Share size={15} aria-label="Share"/> <strong>Share</strong> in Safari's toolbar.</li><li>Choose <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong>.</li></ol>
   </div>
  </div>}
 </>;
}
