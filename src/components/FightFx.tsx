import {useEffect,useRef,type CSSProperties,type RefObject} from 'react';
import {BODY_REGIONS,HURT_WORDS,REGION_WORDS,splatPath,type BodyRegion,type DamageMap,type Momentum,type Stain} from './fightFx';
import './fight-fx.css';

const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Front-facing silhouette, 100 × 200. Arms and legs are drawn as pairs. */
const SHAPES:Record<BodyRegion,string[]>={
 head:['M50 4C57.5 4 62 10 62 18C62 26.5 57 32 50 32C43 32 38 26.5 38 18C38 10 42.5 4 50 4Z','M45 31H55V37H45Z'],
 body:['M32 37Q50 32 68 37L71 60Q68 78 66 99H34Q32 78 29 60Z'],
 arms:['M30 38Q22 40 20.5 52L17 78Q15 92 15.5 105H22Q23 92 25 80L30.5 58Z','M70 38Q78 40 79.5 52L83 78Q85 92 84.5 105H78Q77 92 75 80L69.5 58Z'],
 legs:['M34 101H49L48 140Q47 165 45.5 193H36.5Q36 165 35 140Z','M66 101H51L52 140Q53 165 54.5 193H63.5Q64 165 65 140Z']
};

/** Damage map in the style of a fight-game HUD: each region lights yellow, amber, red, then flashes when it ends the fight. */
export function BodyMap({map,name,side}:{map:DamageMap;name:string;side:'a'|'b'}){
 const worst=map.worst,lvl=map.level[worst];
 const summary=BODY_REGIONS.map(r=>`${REGION_WORDS[r]} ${HURT_WORDS[map.level[r]].toLowerCase()}`).join(', ');
 return <figure className={`fx-body fx-body-${side}`} aria-label={`${name} damage map: ${summary}`} role="img">
  <svg viewBox="0 0 100 200" aria-hidden="true">
   {BODY_REGIONS.map(r=><g key={r} className={`fx-region fx-lv${map.level[r]}`}>{SHAPES[r].map((d,i)=><path key={i} d={d}/>)}</g>)}
  </svg>
  <figcaption><b className={`fx-lv-text fx-lv${lvl}`}>{lvl===0?'Fresh':`${REGION_WORDS[worst]} · ${HURT_WORDS[lvl].toLowerCase()}`}</b></figcaption>
 </figure>;
}

/**
 * Cuts, swelling and blood drawn over a portrait, in the portrait's own 360 × 400 frame.
 * It worsens in steps with damage taken; the seed mirrors it so no two faces bleed the same way.
 */
export function Wounds({damage,seed,finished}:{damage:number;seed:number;finished?:boolean}){
 const tier=finished?4:damage>=78?4:damage>=58?3:damage>=36?2:damage>=16?1:0;
 if(tier===0)return null;
 const flip=seed%2===1;
 return <svg className="fx-wounds" viewBox="0 0 360 400" preserveAspectRatio="none" aria-hidden="true" style={flip?{transform:'scaleX(-1)'}:undefined}>
  <defs>
   <radialGradient id="fxBruise"><stop offset="0" stopColor="#4a1d5a" stopOpacity=".75"/><stop offset=".6" stopColor="#5b1f3d" stopOpacity=".4"/><stop offset="1" stopColor="#5b1f3d" stopOpacity="0"/></radialGradient>
   <radialGradient id="fxRed"><stop offset="0" stopColor="#d2262b" stopOpacity=".55"/><stop offset="1" stopColor="#d2262b" stopOpacity="0"/></radialGradient>
   <linearGradient id="fxDrip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b3121a"/><stop offset="1" stopColor="#6d060b"/></linearGradient>
  </defs>
  {/* Face anchors on the 360 × 400 card: eyes (142,184) and (218,184), brows y≈160, nostrils y≈230, mouth y≈256, chin y≈300. */}
  {/* Tier 1: reddened cheek and the first swelling under an eye. */}
  <ellipse cx="232" cy="218" rx="30" ry="18" fill="url(#fxRed)"/>
  <ellipse cx="218" cy="202" rx="22" ry="9" fill="url(#fxBruise)" opacity=".7"/>
  {tier>=2&&<>
   {/* Tier 2: a black eye and a cut over the brow that runs down the cheek. */}
   <ellipse cx="142" cy="186" rx="32" ry="22" fill="url(#fxBruise)"/>
   <path d="M200 164l28-8 2 5-27 9z" fill="#7a0a10"/>
   <path d="M213 166c2 14 3 26 1 40c-1 8 6 9 7 1c2-14-1-28-3-41z" fill="url(#fxDrip)" opacity=".9"/>
  </>}
  {tier>=3&&<>
   {/* Tier 3: the nose bleeds, a second cut opens, blood spatters. */}
   <path d="M171 232c-2 12-4 22-3 34c1 7 7 7 7 0c0-12-1-22-1-34z" fill="url(#fxDrip)"/>
   <path d="M189 232c1 10 2 18 2 28c0 6 6 6 6 0c0-10-2-18-4-28z" fill="url(#fxDrip)" opacity=".85"/>
   <path d="M110 214l24 4-1 5-24-4z" fill="#7a0a10"/>
   <circle cx="124" cy="238" r="3.5" fill="#9c0f16"/><circle cx="244" cy="250" r="3" fill="#9c0f16"/><circle cx="132" cy="254" r="2.2" fill="#9c0f16"/>
   <ellipse cx="218" cy="186" rx="30" ry="20" fill="url(#fxBruise)" opacity=".85"/>
  </>}
  {tier>=4&&<>
   {/* Tier 4: a face covered in blood and an eye swelling shut. */}
   <path d="M162 262c-10 14-14 30-8 46c3 8 11 5 10-3c-2-14 3-26 9-38z" fill="url(#fxDrip)" opacity=".9"/>
   <path d="M222 192c8 24 12 48 8 78c-1 8 8 9 9 1c4-28-2-54-12-80z" fill="url(#fxDrip)" opacity=".9"/>
   <ellipse cx="142" cy="184" rx="27" ry="11" fill="#3a1028" opacity=".85"/>
   <ellipse cx="180" cy="220" rx="110" ry="130" fill="url(#fxRed)" opacity=".7"/>
  </>}
 </svg>;
}

/** Tug-of-war bar for the last stretch of fighting, with a plain-words verdict. */
export function MomentumBar({m,nameA,nameB}:{m:Momentum;nameA:string;nameB:string}){
 const pct=Math.round(Math.abs(m.value)*50);
 return <div className={`fx-momentum fx-tone-${m.tone} ${m.leader?`fx-lead-${m.leader}`:''}`} role="meter" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(m.value*100)} aria-label={`Momentum: ${m.label}`}>
  <span className="fx-mo-name fx-mo-a">{nameA}</span>
  <span className="fx-mo-track"><i className="fx-mo-fill" style={m.value>=0?{right:'50%',width:`${pct}%`}:{left:'50%',width:`${pct}%`}}/><i className="fx-mo-mid"/></span>
  <span className="fx-mo-name fx-mo-b">{nameB}</span>
  <b className="fx-mo-label">{m.label}</b>
 </div>;
}

/** Blood on the canvas floor, building up over the fight. */
export function CanvasStains({stains}:{stains:Stain[]}){
 return <svg className="fx-stains" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
  {stains.map(s=>{const p=splatPath(s.seed,s.r,s.x,s.y);return <g key={s.id} className={s.fresh?'fx-stain is-fresh':'fx-stain'}><path d={p.d}/>{p.drops.map((d,i)=><ellipse key={i} cx={d.x} cy={d.y} rx={d.r*1.3} ry={d.r*.7}/>)}</g>;})}
 </svg>;
}

/** A burst of blood and light where a blow lands. Mounted once per landed blow, so the animation plays once. */
export function HitBurst({x,heavy,seed,impact}:{x:string;heavy:boolean;seed:number;impact:boolean}){
 const n=impact?14:heavy?9:5;
 return <span className={`fx-burst ${heavy?'is-heavy':''} ${impact?'is-impact':''}`} style={{left:x}} aria-hidden="true">
  <i className="fx-flash"/>
  {Array.from({length:n},(_,i)=>{const ang=(i/n)*360+(seed%37);const dist=(impact?70:heavy?48:30)+((seed>>i)%5)*6;return <i key={i} className="fx-drop" style={{'--a':`${ang}deg`,'--d':`${dist}px`,'--s':`${(impact?7:heavy?5:4)-(i%3)}px`} as CSSProperties}/>;})}
 </span>;
}

/** Shakes an element when `trigger` changes. Strength 1 light jab · 2 power shot · 3 knockdown. */
export function useShake(ref:RefObject<HTMLElement|SVGElement|null>,trigger:string|null,strength:number,dir:1|-1){
 const last=useRef<string|null>(trigger);
 useEffect(()=>{
  if(!trigger||trigger===last.current){last.current=trigger;return;}
  last.current=trigger;
  const el=ref.current;if(!el||reduced()||typeof el.animate!=='function')return;
  const px=strength>=3?16:strength===2?9:4,rot=strength>=3?5:strength===2?2.5:1;
  el.animate([
   {transform:'translate(0,0) rotate(0)',filter:'none'},
   {transform:`translate(${dir*px}px,${-px/3}px) rotate(${dir*rot}deg)`,filter:'brightness(1.8) sepia(1) saturate(6) hue-rotate(-30deg)'},
   {transform:`translate(${-dir*px*.6}px,${px/4}px) rotate(${-dir*rot*.6}deg)`,filter:'brightness(1.2) sepia(.6) saturate(4) hue-rotate(-30deg)'},
   {transform:`translate(${dir*px*.3}px,0) rotate(${dir*rot*.3}deg)`,filter:'none'},
   {transform:'translate(0,0) rotate(0)',filter:'none'}
  ],{duration:strength>=3?560:strength===2?380:240,easing:'ease-out'});
 },[trigger,strength,dir,ref]);
}

export type MomentKind='knockdown'|'rocked';
/** Mid-fight callout over the stage: a knockdown or a fighter badly hurt. */
export function MomentCallout({kind,by,victim}:{kind:MomentKind;by:string;victim:string}){
 return <div className={`fx-moment fx-moment-${kind}`} role="status">
  <strong>{kind==='knockdown'?'Down!':'Rocked!'}</strong>
  <span>{kind==='knockdown'?`${by} drops ${victim}`:`${victim} is badly hurt`}</span>
 </div>;
}

const SUB_FULL:Record<string,[string,string]>={rnc:['Rear-naked choke','neck'],'body-triangle-choke':['Body-triangle choke','neck'],'arm-triangle':['Arm-triangle choke','neck'],triangle:['Triangle choke','neck'],guillotine:['Guillotine','neck'],
 armbar:['Armbar','elbow'],kimura:['Kimura','shoulder'],americana:['Americana','shoulder'],omoplata:['Omoplata','shoulder'],'heel-hook':['Heel hook','knee']};
export const subFullName=(k:string)=>SUB_FULL[k.replace(/-(att|esc)$/,'')]??[k.replace(/-(att|esc)$/,'').replace(/-/g,' '),'joint'];
/** A submission attempt: the hold's name, then a tug-of-war between ESCAPE and TAP that settles one way. */
export function SubmissionLock({move,attacker,defender,closeness,tapped,side}:{move:string;attacker:string;defender:string;closeness:number;tapped:boolean;side:0|1}){
 const [name,target]=subFullName(move);const choke=target==='neck';
 const c=Math.max(.12,Math.min(tapped?1:.94,closeness));
 const call=tapped?'Tap!':c>.6?'So close!':c>.35?'Escapes!':'Easy escape';
 return <div className={`fx-sub ${tapped?'is-tap':'is-escape'} fx-sub-${side===0?'a':'b'}`} style={{'--c':c} as CSSProperties} role="status">
  <span className="fx-sub-eyebrow">{choke?'Choke':'Joint lock'} · submission attempt</span>
  <strong className="fx-sub-name">{name}</strong>
  <span className="fx-sub-who">{attacker} attacks {defender}’s {target}</span>
  <div className="fx-sub-meter" aria-hidden="true"><span className="fx-sub-end is-esc">Escape</span><span className="fx-sub-track"><i className="fx-sub-fill"/><b className="fx-sub-grip"/></span><span className="fx-sub-end is-tap">Tap</span></div>
  <em className="fx-sub-call">{call}</em>
 </div>;
}

export type FinishKind='KO'|'TKO'|'SUB'|'DEC'|'DRAW';
/** The finishing moment: full-screen and loud for a stoppage, quieter for the judges. Click or wait to clear it. */
export function FinishCinematic({kind,winner,loser,detail,newChampion,onDone}:{kind:FinishKind;winner:string;loser:string;detail:string;newChampion?:string|null;onDone:()=>void}){
 useEffect(()=>{const t=window.setTimeout(onDone,kind==='DEC'||kind==='DRAW'?2600:3600);return()=>window.clearTimeout(t);},[kind,onDone]);
 const words=kind==='KO'?'K.O.':kind==='TKO'?'T.K.O.':kind==='SUB'?'Tap out':kind==='DRAW'?'Draw':'Decision';
 const line=kind==='KO'?`${winner} knocks out ${loser}`:kind==='TKO'?`${winner} stops ${loser}`:kind==='SUB'?`${loser} taps to ${winner}`:kind==='DRAW'?'The judges cannot split them':`${winner} wins on the cards`;
 const stain=kind==='KO'||kind==='TKO'?splatPath(911,30,100,50,true):null;
 return <div className={`fx-finish fx-finish-${kind.toLowerCase()}`} onClick={onDone} role="alert">
  <i className="fx-finish-flash" aria-hidden="true"/>
  {stain&&<svg className="fx-finish-splat" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d={stain.d}/>{stain.drops.map((d,i)=><ellipse key={i} cx={d.x} cy={d.y} rx={d.r*1.2} ry={d.r*.8}/>)}</svg>}
  {kind==='SUB'&&<span className="fx-taps" aria-hidden="true"><i/><i/><i/></span>}
  <div className="fx-finish-copy">
   <strong data-text={words}>{words}</strong>
   <span>{line}</span>
   <small>{detail}</small>
   {newChampion&&<em>New champion · {newChampion}</em>}
  </div>
  <span className="fx-finish-skip">Click to continue</span>
 </div>;
}
