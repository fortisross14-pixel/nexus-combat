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
 // Browsers without a one-click prompt still get the button, with steps for their own menu.
 const mode:'prompt'|'ios'|'manual'|null=installed?null:deferred?'prompt':isIos()?'ios':'manual';
 const install=async()=>{if(!deferred)return;const e=deferred;await e.prompt();await e.userChoice.catch(()=>null);deferred=null;notify();};
 return {mode,install};
}

const ua=()=>typeof navigator==='undefined'?'':navigator.userAgent;
/** Steps for browsers that give no install prompt to the page. */
function manualSteps():[string,string[]]{
 const u=ua();
 if(/android/i.test(u))return ['Install NEXUS on this phone',['Open the browser menu (⋮ at the top right).','Choose Install app or Add to Home screen.','Confirm with Install or Add.']];
 if(/firefox/i.test(u))return ['Install NEXUS',['Firefox on computers cannot install web apps.','Open this page in Chrome or Edge and use the Install app button, or bookmark it.']];
 if(/safari/i.test(u)&&!/chrome|edg/i.test(u))return ['Add NEXUS to your Dock',['In the menu bar, choose File.','Choose Add to Dock.','Click Add.']];
 return ['Install NEXUS',['Click the install icon at the right end of the address bar,','or open the browser menu (⋮) and choose Cast, save and share → Install page as app (Edge: Apps → Install this site as an app).','Confirm with Install.']];
}
/** "Install app" button. Hidden only once the game runs as an installed app. */
export function InstallButton({variant='button'}:{variant?:'button'|'banner'|'rail'}){
 const {mode,install}=useInstall();
 const [help,setHelp]=useState(false);
 if(!mode)return null;
 const onClick=()=>{if(mode==='prompt')install();else setHelp(true);};
 const button=<button className={`bd-btn bd-btn-next ia-btn ${variant==='rail'?'ia-rail':''}`} onClick={onClick}><Download size={16}/>Install app</button>;
 const [title,steps]=mode==='manual'?manualSteps():['Add NEXUS to your Home Screen',[]];
 return <>
  {variant==='banner'?<section className="ia-banner" aria-label="Install the game"><img src="./icons/icon-192.png" alt="" width={44} height={44}/><div><b>Play NEXUS as an app</b><span>Own icon on your home screen, full screen, works offline.</span></div>{button}</section>:button}
  {help&&<div className="ia-help" role="dialog" aria-modal="true" aria-label={title} onClick={()=>setHelp(false)}>
   <div className="ia-help-card" onClick={e=>e.stopPropagation()}>
    <button className="nx-icon ia-close" onClick={()=>setHelp(false)} aria-label="Close"><X size={18}/></button>
    <b>{title}</b>
    {mode==='ios'?<ol><li>Tap <Share size={15} aria-label="Share"/> <strong>Share</strong> in Safari's toolbar.</li><li>Choose <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong>.</li></ol>:<ol>{steps.map(x=><li key={x}>{x}</li>)}</ol>}
   </div>
  </div>}
 </>;
}
