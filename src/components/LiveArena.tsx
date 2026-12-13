import './nexus-refinements.css';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {useDialog} from './useDialog';
import {rankText} from './ui';
import {Flag} from './Flag';
import {ArrowRight,ChevronRight,Clock3,Crown,FastForward,Mic,Pause,Play,SkipForward,Trophy,Volume2,X,Zap} from 'lucide-react';
import {Avatar} from './Avatar';
import type {BeltId,CrownReign,Fight,World} from '../engine/types';
import {STAT} from '../engine/combat';
import {actionLabel,actionSentence} from './actionText';
import {BELT_NAMES,BELT_SHORT,CONTINENTAL_BELTS,beltState,isBrandBelt,isTopBelt,TITLE_MONTHS} from '../engine/belts';
import {MONTHS} from '../engine/competition';
import {reignDuration} from '../engine/legacy';
import {EventLogo,identityFor,identityStyle} from './EventIdentity';
import './pass2.css';
import './live-board.css';
import {BoardNum,Lamp,Meter} from './board';
import {brandStyle} from './Bout';
import {BodyMap,CanvasStains,FinishCinematic,HitBurst,MomentCallout,SubmissionLock,MomentumBar,useShake,Wounds,type FinishKind,type MomentKind} from './FightFx';
import {damageMaps,flattenBeats,HEAVY,hashText,isHit,loserSide,momentumAt,stainsAt,winnerSide} from './fightFx';
import {colorLine} from './colorCommentary';
import {fightStakes,isMarquee,postFightPress,rivalryOf} from '../engine/voice';
import {PostFightPress} from './Press';
import {crowdFor,venueOf} from '../engine/crowd';

/** Lineage of every belt: the World Crown (with interim titles) and the four continental belts. */
export function CrownLineage({world,onFighter}:{world:World;onFighter:(id:string)=>void}){
 const [belt,setBelt]=useState<BeltId>('NOVA');
 const athlete=(id:string)=>world.fighters.find(f=>f.id===id);
 const c=beltState(world,belt);
 const rows=(list:CrownReign[],label:string)=>list.slice().reverse().map((reign,i)=>{const f=athlete(reign.fighterId);if(!f)return null;const isCurrent=!reign.endYear;const days=reignDuration(world,reign);return <button onClick={()=>onFighter(f.id)} key={`${label}-${reign.startFightId}-${i}`} className={`reign-row ${isCurrent?'reign-current':''}`}><div className="reign-avatar"><Avatar fighter={f} size={48}/></div><div><strong>{f.name} {isCurrent&&<span className="reign-current-label">{label}</span>}</strong><small><Flag code={f.flag}/> · {reign.startYear} – {isCurrent?'Present':reign.endYear} · {reign.defenses} defense{reign.defenses===1?'':'s'}{reign.via==='split'?' · carried over at the brand split':reign.via?' · elevated from interim':''}</small></div><div className="reign-days"><b>{days}</b><small>DAYS</small></div><ChevronRight size={15}/></button>;});
 return <section className="panel crown-panel"><div className="section-heading"><div><div className="eyebrow">CHAMPIONSHIP ARCHIVE</div><h2>{BELT_NAMES[belt]} lineage</h2></div><Crown size={20}/></div>
  <div className="belt-tabs">{(['NOVA','ONYX',...CONTINENTAL_BELTS,...(world.crown.reigns.length?['WORLD']:[])] as BeltId[]).map(b=><button key={b} className={b===belt?'active':''} onClick={()=>setBelt(b)}>{BELT_SHORT[b]}</button>)}</div>
  {c.reigns.length===0?<div className="chronicle-empty">{isBrandBelt(belt)?`The ${belt} World Title is vacant. It is contested on ${TITLE_MONTHS[belt].map(m=>MONTHS[m]).join(', ')} title nights.`:'This belt is vacant. Continental titles are contested on the third weekly card of February, May, August and November.'}</div>:
  <div className="reign-ledger">{rows(c.reigns,'CHAMPION')}</div>}
  {(c.interimReigns?.length||0)>0&&<><div className="belt-subhead">INTERIM TITLE HISTORY</div><div className="reign-ledger">{rows(c.interimReigns!,'INTERIM')}</div></>}
 </section>;
}
const sumLines=(lines:(number[]|undefined)[])=>lines.reduce<number[]>((acc,l)=>{if(l)l.forEach((v,i)=>{acc[i]=(acc[i]||0)+v;});return acc;},[]);
const mmss=(sec:number)=>`${Math.floor(sec/60)}:${String(Math.round(sec%60)).padStart(2,'0')}`;
/** Real seconds a floating caption stays on screen. Playback runs at 12 simulated seconds per real second at 1×. */
const BUBBLE_LIFE=1.7;
function hash(text:string){let h=7;for(const ch of text)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h);}
export function boutBanner(fight:Fight){
 const belt=fight.belt?BELT_SHORT[fight.belt]:'World Crown';
 if(fight.kind==='pinnacle')return 'THE PINNACLE · NOVA v ONYX UNIFIER';
 if(fight.kind==='contract')return 'TITLE-SHOT CONTRACT';
 if(fight.tournamentId?.startsWith('tag-'))return 'DOUBLES CROWN · COUNTRY TIE';
 if(fight.tournamentId?.startsWith('supremacy-'))return 'CONTINENTAL SUPREMACY';
 if(fight.kind==='eliminator')return 'TITLE ELIMINATOR';
 if(fight.kind==='interim')return `INTERIM ${belt.toUpperCase()}`;
 if(fight.kind==='unification')return `${belt.toUpperCase()} · UNIFICATION`;
 if(fight.titleFight)return `${belt.toUpperCase()} · CHAMPIONSHIP`;
 return fight.tournamentId?`${fight.eventName} · ${fight.tournamentStage}`:'FEATURED MAIN EVENT';
}
/** Minute-by-minute replay: timeline comes exclusively from stored Fight/RoundReport.
 * Playback never re-simulates or alters the combat result. */
export function LiveFight({fight,world,onComplete}:{fight:Fight;world:World;onComplete:()=>void}){
 const dialogRef=useDialog<HTMLElement>(onComplete);
 const a=world.fighters.find(f=>f.id===fight.fighterA)!,b=world.fighters.find(f=>f.id===fight.fighterB)!;
 const liveIdent=identityFor(fight.eventName,!!fight.belt&&!isTopBelt(fight.belt));
 const stopped=['KO','TKO','SUB'].includes(fight.method);
 const finishParts=fight.finishTime.split(':').map(Number);
 const lastRoundSeconds=stopped?Math.max(1,Math.min(300,(finishParts[0]||0)*60+(finishParts[1]||0))):300;
 const lengths=fight.rounds.map((_,i)=>i===fight.rounds.length-1?lastRoundSeconds:300);
 const total=lengths.reduce((sum,n)=>sum+n,0);
 const [elapsed,setElapsed]=useState(0);const [playing,setPlaying]=useState(true);const [speed,setSpeed]=useState<1|2|4>(1);
 const holdUntil=useRef(0);
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>{if(Date.now()<holdUntil.current)return;setElapsed(t=>Math.min(total,t+2.4*speed));},200);return()=>window.clearInterval(timer)},[playing,speed,total]);
 useEffect(()=>{if(elapsed>=total&&playing)setPlaying(false)},[elapsed,total,playing]);
 const finished=elapsed>=total;
 let round=0,roundStart=0;
 for(let i=0;i<lengths.length;i++){if(elapsed>=roundStart+lengths[i]&&i<lengths.length-1){roundStart+=lengths[i];round=i+1;}else break;}
 const local=Math.min(lengths[round],Math.max(0,elapsed-roundStart));
 const roundData=fight.rounds[round];const fraction=local/lengths[round];
 const minute=Math.min(5,Math.floor(local/60)+1);
 const remaining=Math.max(0,300-local);const clock=`${Math.floor(remaining/60)}:${String(Math.floor(remaining%60)).padStart(2,'0')}`;
 const completed=fight.rounds.slice(0,round);
 const scoreA=completed.reduce((n,r)=>n+r.scoreA,0),scoreB=completed.reduce((n,r)=>n+r.scoreB,0);
 const safeNotes=roundData.notes.filter(n=>!(/taps out|finishes the fight|referee|out cold|locks it in/i.test(n)));
 const visibleNotes=finished?roundData.notes:safeNotes.slice(0,Math.min(safeNotes.length,Math.max(1,Math.floor(local/60)+1)));
 const timeline=roundData.timeline||[];
 const exchange=timeline.filter(item=>item.elapsed<=local).at(-1);
 const allActs=timeline.flatMap(beat=>beat.acts);
 const shownActs=finished?allActs:allActs.filter(x=>x.t<=local);
 const latestAction=shownActs.at(-1);
 const liveBeat=timeline.find(beat=>beat.elapsed>=local)||exchange;
 const playA=world.fighters.find(f=>f.id===liveBeat?.activeA)??a,playB=world.fighters.find(f=>f.id===liveBeat?.activeB)??b;
 const shownNote=finished?(fight.headline||'Final decision confirmed'):latestAction?actionSentence(latestAction,playA.name,playB.name):visibleNotes.at(-1)||'Both fighters circle, measure distance and look for the opening.';
 const currentPosition=liveBeat?liveBeat.position.toUpperCase():/submission|ground|top control|position|tap out/i.test(shownNote)?'GROUND':/clinch|throw|boundary/i.test(shownNote)?'CLINCH':'STAND-UP';
 const previousRound=round>0?fight.rounds[round-1]:null;
 const stamina=(end:number,start:number)=>Math.round(start+(end-start)*fraction);
 const energyA=exchange?.staminaA??stamina(roundData.staminaA,previousRound?Math.min(100,previousRound.staminaA+11):100);
 const energyB=exchange?.staminaB??stamina(roundData.staminaB,previousRound?Math.min(100,previousRound.staminaB+11):100);
 // Running fight statistics: completed rounds plus the current round so far.
 const partial=(line:number[]|undefined)=>line?line.map(v=>Math.round(v*fraction)):undefined;
 const nowA=finished?roundData.a:exchange?exchange.sa:(timeline.length?undefined:partial(roundData.a));
 const nowB=finished?roundData.b:exchange?exchange.sb:(timeline.length?undefined:partial(roundData.b));
 const totA=sumLines([...completed.map(r=>r.a),nowA]),totB=sumLines([...completed.map(r=>r.b),nowB]);
 const v=(line:number[],i:number)=>Math.round(line[i]||0);
 const strikesA=v(totA,STAT.SIGL),strikesB=v(totB,STAT.SIGL);
 const prevBeat=previousRound?.timeline?.at(-1);
 const damageA=finished?(timeline.at(-1)?.damageA??0):exchange?.damageA??Math.round((prevBeat?.damageA??0)*.92);
 const damageB=finished?(timeline.at(-1)?.damageB??0):exchange?.damageB??Math.round((prevBeat?.damageB??0)*.92);
 // ── Fight visualisation, all read from the stored record ──
 const beats=useMemo(()=>flattenBeats(fight,lengths),[fight]);
 const now=finished?total:roundStart+local;
 const [mapA,mapB]=damageMaps(beats,now,finished,fight);
 const stains=stainsAt(beats,now,finished);
 const won=winnerSide(fight),lost=loserSide(fight);
 const tick=2.4*speed;
 const recent=(x:{t:number})=>local-x.t<=tick*2;
 const lastHitOn=(victim:0|1)=>{const h=shownActs.filter(x=>x.by!==victim&&isHit(x)).at(-1);return h&&!finished&&recent(h)?h:undefined;};
 const hitA=lastHitOn(0),hitB=lastHitOn(1);
 const strength=(x?:{k:string;c:string})=>!x?0:x.c==='impact'||x.c==='finish'?3:HEAVY.has(x.k)?2:1;
 const portraitA=useRef<HTMLSpanElement>(null),portraitB=useRef<HTMLSpanElement>(null),athA=useRef<HTMLDivElement>(null),athB=useRef<HTMLDivElement>(null);
 const hitKey=(x?:{t:number;k:string})=>x?`${round}-${x.t}-${x.k}`:null;
 useShake(portraitA,hitKey(hitA),strength(hitA),-1);useShake(portraitB,hitKey(hitB),strength(hitB),1);
 useShake(athA,hitKey(hitA),strength(hitA),-1);useShake(athB,hitKey(hitB),strength(hitB),1);
 const bursts=finished?[]:shownActs.filter(x=>isHit(x)&&local-x.t<=.45*12*speed);
 // Knockdowns and rocked fighters: a callout, a quake, and a short hold on the clock.
 const impact=shownActs.filter(x=>x.c==='impact').at(-1);
 const [moment,setMoment]=useState<{kind:MomentKind;by:0|1;key:string}|null>(null);
 const impactKey=impact?`${round}-${impact.t}-${impact.k}-${impact.by}`:null;
 useEffect(()=>{
  if(!impact||!impactKey||finished||!playing||!recent(impact))return;
  setMoment({kind:impact.k==='knockdown'?'knockdown':'rocked',by:impact.by,key:impactKey});
  holdUntil.current=Date.now()+(impact.k==='knockdown'?1500:900);
  const el=dialogRef.current;
  if(el&&typeof el.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{transform:'none'},{transform:'translate(-10px,4px)'},{transform:'translate(9px,-3px)'},{transform:'translate(-6px,2px)'},{transform:'translate(3px,0)'},{transform:'none'}],{duration:480,easing:'ease-out'});
  const t=window.setTimeout(()=>setMoment(m=>m?.key===impactKey?null:m),1700);return()=>window.clearTimeout(t);
 },[impactKey]);
 // Submission attempts: name the hold, play the struggle, hold the clock while it settles.
 const subAtt=shownActs.filter(x=>x.c==='sub'&&x.k.endsWith('-att')).at(-1);
 const subKey=subAtt?`${round}-${subAtt.t}-${subAtt.k}-${subAtt.by}`:null;
 const [lock,setLock]=useState<{key:string;move:string;by:0|1;closeness:number;tapped:boolean}|null>(null);
 useEffect(()=>{
  if(!subAtt||!subKey||!playing||!recent(subAtt))return;
  const next=allActs[allActs.indexOf(subAtt)+1];const tapped=next?.k==='tap';
  setLock({key:subKey,move:subAtt.k,by:subAtt.by,closeness:subAtt.p??(tapped?1:.4),tapped});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  holdUntil.current=Date.now()+(reduce?900:tapped?2300:1900);
  const t=window.setTimeout(()=>setLock(m=>m?.key===subKey?null:m),tapped?2300:2100);return()=>window.clearTimeout(t);
 },[subKey]);
 const locked=(side:0|1)=>!!lock&&lock.by!==side;
 const wobbling=(victim:0|1)=>!finished&&shownActs.some(x=>x.c==='impact'&&x.by!==victim&&local-x.t<=24);
 // The finishing moment plays once, when the result is reached.
 const [cinema,setCinema]=useState(false);
 useEffect(()=>{if(finished)setCinema(true);},[finished]);
 const endCinema=useCallback(()=>setCinema(false),[]);
 // Floating captions: actions from the last ~1.7 real seconds of playback.
 const windowSim=BUBBLE_LIFE*12*speed;
 const bubbles=finished?[]:allActs.filter(x=>x.t<=local&&local-x.t<=windowSim).slice(-5);
 const winner=world.fighters.find(f=>f.id===fight.winnerId);
 const moveNextRound=()=>{const next=roundStart+lengths[round];setElapsed(Math.min(total,next));setPlaying(next<total)};
 const phase=finished?'finish':currentPosition.toLowerCase().replace('-','');
 const nameA=fight.tag?fight.tag.a:playA.name,nameB=fight.tag?fight.tag.b:playB.name;
 const enA=Math.round(finished?roundData.staminaA:energyA),enB=Math.round(finished?roundData.staminaB:energyB);
 const stats:{label:string;a:number;b:number;ta?:string;tb?:string}[]=[
  {label:'Sig. strikes',a:v(totA,STAT.SIGL),b:v(totB,STAT.SIGL),ta:`${v(totA,STAT.SIGL)}/${v(totA,STAT.SIG)}`,tb:`${v(totB,STAT.SIGL)}/${v(totB,STAT.SIG)}`},
  {label:'Total strikes',a:v(totA,STAT.STRL),b:v(totB,STAT.STRL),ta:`${v(totA,STAT.STRL)}/${v(totA,STAT.STR)}`,tb:`${v(totB,STAT.STRL)}/${v(totB,STAT.STR)}`},
  {label:'Power shots',a:v(totA,STAT.POWL),b:v(totB,STAT.POWL),ta:`${v(totA,STAT.POWL)}/${v(totA,STAT.POW)}`,tb:`${v(totB,STAT.POWL)}/${v(totB,STAT.POW)}`},
  {label:'Takedowns',a:v(totA,STAT.TDL),b:v(totB,STAT.TDL),ta:`${v(totA,STAT.TDL)}/${v(totA,STAT.TD)}`,tb:`${v(totB,STAT.TDL)}/${v(totB,STAT.TD)}`},
  {label:'Sub. attempts',a:v(totA,STAT.SUBA),b:v(totB,STAT.SUBA)},
  {label:'Knockdowns',a:v(totA,STAT.KD),b:v(totB,STAT.KD)},
  {label:'Control',a:v(totA,STAT.CTRL),b:v(totB,STAT.CTRL),ta:mmss(v(totA,STAT.CTRL)),tb:mmss(v(totB,STAT.CTRL))}];
 const showStats=totA.length>0||totB.length>0||timeline.length>0;
 const momentum=momentumAt(beats,now,nameA,nameB,damageA,damageB);
 // The analyst: a second voice reading the state of the fight, never the result.
 const rivalry=useMemo(()=>fight.tag?null:rivalryOf(world,a,b,fight.id),[fight.id]);// eslint-disable-line react-hooks/exhaustive-deps
 const venue=venueOf(fight.year,fight.roundIndex,fight.eventName,fight.division);
 const crowd=useMemo(()=>fight.tag?null:crowdFor(venue,a,b,fight.popBefore),[fight.id]);// eslint-disable-line react-hooks/exhaustive-deps
 const lastImpact=shownActs.filter(x=>x.c==='impact').at(-1);
 const lastSub=shownActs.filter(x=>x.c==='sub'&&x.k.endsWith('-att')).at(-1);
 const analyst=finished?null:colorLine({fight,a:playA,b:playB,nameA,nameB,round,local,roundLength:lengths[round],scheduled:fight.scheduledRounds||fight.rounds.length,momentum,damageA,damageB,energyA,energyB,scoreA,scoreB,
  impact:lastImpact?{by:lastImpact.by,k:lastImpact.k,ago:local-lastImpact.t}:undefined,subAttempt:lastSub?{by:lastSub.by,ago:local-lastSub.t}:undefined,rivalry,crowd});
 const interviews=useMemo(()=>finished&&!fight.tag&&(isMarquee(fightStakes(fight),rivalry??undefined)||fight.underdogVictory)?postFightPress(world,fight):null,[finished,fight.id]);// eslint-disable-line react-hooks/exhaustive-deps
 const stampText=fight.method==='SUB'?'Tapped':fight.method==='KO'?'KO':'TKO';
 const hurtTier=(d:number)=>d>=55?3:d>=30?2:d>=10?1:0;
 const crowdChip=(side:'a'|'b')=>{if(!crowd)return null;const t=crowd.local===side||crowd.local==='both'?'Home fighter':crowd.booed===side?'Booed by the crowd':crowd.favourite===side?'Crowd favourite':null;return t?<span className={`lv-crowd ${crowd.booed===side?'is-booed':''}`}>{t}</span>:null;};
 const corner=(p:typeof a,side:'a'|'b',flagOf:typeof a,rank:number,energy:number,damage:number,ref:React.RefObject<HTMLSpanElement>)=>{
  const isLoser=finished&&lost===side,isWinner=finished&&won===side;
  return <div className={`lv-corner lv-${side} ${isLoser?'is-loser':''} ${isWinner?'is-winner':''} ${stopped?'is-stopped':''} ${locked(side==='a'?0:1)&&!finished?'fx-locked':''}`} style={brandStyle(p)}>
  <span className="lv-portrait" ref={ref}><Avatar fighter={p} size={150}/><Wounds damage={damage} seed={hashText(p.id)} finished={isLoser&&stopped}/>{isLoser&&stopped&&<span className="lv-stamp">{stampText}</span>}</span>
  <div className="lv-id"><h2>{p.name}</h2><span className="lv-rank">{rankText(rank)} · {p.style}</span><span className="lv-nation"><Flag code={flagOf.flag}/>{flagOf.country}</span>{crowdChip(side)}</div>
  <div className="lv-meters">
   <div className="lv-energy"><span>Energy <b>{energy}%</b></span><Meter value={energy} segments={20} tone={energy<30?'loss':undefined} label={`${p.name} energy`}/></div>
   <div className={`lv-energy lv-damage-meter is-hurt${hurtTier(damage)}`}><span>Damage taken <b>{Math.round(Math.min(100,damage))}</b></span><Meter value={Math.min(100,damage)} segments={20} label={`${p.name} damage taken`}/></div>
  </div>
 </div>;};
 const finishKind:FinishKind=fight.method==='KO'||fight.method==='TKO'||fight.method==='SUB'?fight.method:fight.method==='DRAW'||!won?'DRAW':'DEC';
 const winnerName=won==='a'?nameA:won==='b'?nameB:'',loserName=won==='a'?nameB:won==='b'?nameA:'';
 const surfaceFx=finished?(stopped&&lost?`${fight.method==='SUB'?'fx-slump':'fx-down'}-${lost} fx-win-${won}`:won?`fx-win-${won}`:''):`${wobbling(0)||damageA>=75?'fx-wobble-a':''} ${wobbling(1)||damageB>=75?'fx-wobble-b':''}`;
 return <div className="lv-shade"><section ref={dialogRef} className="lv" style={identityStyle(liveIdent)} role="dialog" aria-modal="true" aria-label={`Live fight broadcast: ${fight.tag?`${fight.tag.a} versus ${fight.tag.b}`:`${a.name} versus ${b.name}`}`}>
  <header className="lv-top"><EventLogo id={liveIdent} size={34}/><span className="lv-event"><b>{fight.eventName||'Circuit night'}</b> · {venue.city} · {fight.year}</span><span className={`lv-onair ${finished?'is-off':''}`}><Lamp tone={finished?'off':'amber'}/>{finished?'Final':'Live'}</span><span className={`lv-banner ${fight.titleFight||fight.kind?'is-title':''}`}>{boutBanner(fight)}</span><button className="nx-icon" onClick={onComplete} aria-label="Leave broadcast and save fight result"><X size={20}/></button></header>
  {fight.tag&&<div className="lv-tag">{([[fight.tag.a,fight.tag.teamA],[fight.tag.b,fight.tag.teamB]] as const).map(([country,ids])=><div key={country}><b><Flag code={world.fighters.find(f=>f.id===ids[0])?.flag}/>{country}</b><span>{ids.map(id=>world.fighters.find(x=>x.id===id)?.name).filter(Boolean).join(' / ')}</span></div>)}</div>}
  <div className="lv-board">
   {corner(playA,'a',a,fight.rankBeforeA,enA,damageA,portraitA)}
   <div className="lv-clock">
    <span className="lv-round">{finished?'Official result':`Round ${round+1} of ${fight.scheduledRounds||3}`}</span>
    <BoardNum value={finished?fight.method:clock} size="xl" tone={finished?'title':'amber'} roll={finished}/>
    {!finished&&<div className="lv-score" aria-label={`Points after completed rounds: ${scoreA} to ${scoreB}`}><BoardNum value={scoreA} size="l"/><span aria-hidden="true">–</span><BoardNum value={scoreB} size="l"/></div>}
    {!finished&&<span className="lv-score-label">Points · completed rounds</span>}
    {finished&&<span className="lv-score-label">Round {fight.finishRound} · {fight.finishTime}</span>}
   </div>
   {corner(playB,'b',b,fight.rankBeforeB,enB,damageB,portraitB)}
  </div>
  <div className="lv-stage fx-stage">
   <MomentumBar m={finished?{...momentum,label:won?`${winnerName} wins by ${fight.method}`:'The fight is a draw',tone:stopped?'rout':'edge',leader:won}:momentum} nameA={nameA} nameB={nameB}/>
   <BodyMap map={mapA} name={nameA} side="a"/>
   <div className={`arena-surface phase-${phase} ${playing?'in-motion':'paused'} ${finished&&stopped?'finish-flash':''} ${surfaceFx}`}>
    <CanvasStains stains={stains}/>
    <span className="lv-position">{finished?'Fight complete':`${currentPosition.toLowerCase()} exchange`}</span>
    <div className={`arena-athlete arena-attacker ${locked(0)?'fx-locked':''}`} ref={athA}><Avatar fighter={playA} size={96}/><Wounds damage={damageA} seed={hashText(playA.id)} finished={finished&&stopped&&lost==='a'}/></div>
    <div className="arena-hit"><Zap size={22}/></div>
    <div className={`arena-athlete arena-defender ${locked(1)?'fx-locked':''}`} ref={athB}><Avatar fighter={playB} size={96}/><Wounds damage={damageB} seed={hashText(playB.id)} finished={finished&&stopped&&lost==='b'}/></div>
   </div>
   <div className="arena-bubbles" aria-hidden="true">{bubbles.map((act,i)=>{const h=hash(`${round}-${act.t}-${act.k}-${i}`);const left=act.c==='finish'?50:act.by===0?14+h%26:60+h%26;return <span key={`${round}-${act.t}-${act.k}-${act.by}`} className={`action-bubble cat-${act.c} side-${act.by===0?'a':'b'} ${HEAVY.has(act.k)?'is-heavy':''}`} style={{left:`${left}%`,marginBottom:act.c==='finish'?0:(h%3)*16}}>{actionLabel(act.k)}</span>;})}
    {bursts.map(x=><HitBurst key={`${round}-${x.t}-${x.k}-${x.by}`} x={x.by===0?'calc(50% + 56px)':'calc(50% - 56px)'} heavy={HEAVY.has(x.k)} impact={x.c!=='strike'} seed={hashText(`${x.t}${x.k}`)}/>)}
   </div>
   <BodyMap map={mapB} name={nameB} side="b"/>
   <div className="lv-sig"><span><BoardNum value={strikesA} size="m"/><small>Sig. strikes landed</small></span><span><BoardNum value={strikesB} size="m"/><small>Sig. strikes landed</small></span></div>
   <p className="sr-only" aria-live="assertive">{finished?`${winnerName?`${winnerName} wins`:'Draw'} · ${fight.method}`:moment?`${moment.by===0?nameA:nameB} ${moment.kind==='knockdown'?'drops':'rocks'} ${moment.by===0?nameB:nameA}`:''}</p>
   {lock&&!(finished&&!lock.tapped)&&<SubmissionLock key={lock.key} move={lock.move} attacker={lock.by===0?nameA:nameB} defender={lock.by===0?nameB:nameA} closeness={lock.closeness} tapped={lock.tapped} side={lock.by}/>}
   {moment&&!finished&&<MomentCallout key={moment.key} kind={moment.kind} by={moment.by===0?nameA:nameB} victim={moment.by===0?nameB:nameA}/>}
  </div>
  {finished&&cinema&&<FinishCinematic kind={finishKind} winner={winnerName} loser={loserName} detail={stopped?`Round ${fight.finishRound} · ${fight.finishTime}`:`After ${fight.rounds.length} rounds · ${fight.method}`} newChampion={fight.titleChange?winnerName:null} onDone={endCinema}/>}
  {finished&&<div className="lv-result" role="status"><span className="lv-result-label"><Lamp tone="title"/>Winner · {fight.method} · round {fight.finishRound} · {fight.finishTime}</span><strong>{fight.tag?(fight.tag.winner??'Draw'):winner?.name??'Draw'}</strong>{fight.titleChange&&<span className="lv-result-title">New {fight.belt?BELT_SHORT[fight.belt]:'World'} champion</span>}</div>}
  <p className="lv-call" key={`${round}-${latestAction?.t??Math.floor(local/60)}-${finished}`}><Volume2 size={16}/><span>{shownNote}{finished&&fight.titleChange?`. The ${fight.belt?BELT_SHORT[fight.belt]:'World Crown'} has changed hands.`:''}</span></p>
  {analyst&&<p className="lv-color" key={`c-${round}-${analyst}`}><Mic size={15}/><span><b>Analyst</b>{analyst}</span></p>}
  {interviews&&<PostFightPress world={world} press={interviews} compact/>}
  {showStats&&<table className="lv-stats"><caption className="sr-only">Live fight statistics</caption><thead><tr><th scope="col" className="lv-sa">{nameA}</th><th scope="col">Live fight stats</th><th scope="col" className="lv-sb">{nameB}</th></tr></thead><tbody>
   {stats.map(r=>{const max=Math.max(1,r.a,r.b);return <tr key={r.label}><td className="lv-sa"><span className="lv-bar"><i style={{width:`${r.a/max*100}%`}}/></span><b>{r.ta??r.a}</b></td><th scope="row">{r.label}</th><td className="lv-sb"><b>{r.tb??r.b}</b><span className="lv-bar"><i style={{width:`${r.b/max*100}%`}}/></span></td></tr>;})}
  </tbody></table>}
  <div className="lv-timeline">
   <span className="lv-tl-label"><Clock3 size={15}/>{finished?'Final':`R${round+1} · minute ${minute}`}</span>
   <ol className="lv-minutes" aria-label="Current round, minute by minute">{[0,1,2,3,4].map(i=><li key={i} className={`${local>=i*60?'is-reached':''} ${Math.floor(local/60)===i&&!finished?'is-now':''}`}><span>{i+1}</span><i><b style={{width:`${Math.max(0,Math.min(100,(local-i*60)/60*100))}%`}}/></i></li>)}</ol>
   <ol className="lv-rounds" aria-label="Rounds">{fight.rounds.map((r,i)=><li key={r.number} className={i===round?'is-now':i<round?'is-past':''}><Lamp tone={i===round&&!finished?'amber':'off'}/>R{r.number}{i<round&&r.cards?<small>{r.scoreA}-{r.scoreB}</small>:null}</li>)}</ol>
  </div>
  <footer className="lv-controls"><div className="lv-transport" role="group" aria-label="Playback"><button className="bd-btn" onClick={()=>setPlaying(v=>!v)} disabled={finished} aria-label={playing?'Pause fight':'Resume fight'}>{playing?<Pause size={16}/>:<Play size={16}/>}{playing?'Pause':'Play'}</button><button className="bd-btn" onClick={()=>setSpeed(v=>v===1?2:v===2?4:1)} disabled={finished} title="Change playback speed"><Zap size={16}/>{speed}×</button><button className="bd-btn" onClick={moveNextRound} disabled={finished}><SkipForward size={16}/>Next round</button><button className="bd-btn" onClick={()=>{setElapsed(total);setPlaying(false)}} disabled={finished}><FastForward size={16}/>Skip result</button></div>
   {finished?<button className="bd-btn bd-btn-next lv-confirm" onClick={onComplete}><Trophy size={16}/>Confirm result<ArrowRight size={16}/></button>:<span className="lv-note">Replay of the official simulation · no spoilers · {Math.floor(elapsed/60)} min elapsed</span>}</footer>
 </section></div>;
}
