import './nexus-refinements.css';
import {seasonAchievements} from '../engine/chronicleDetails';
import {useMemo,useState} from 'react';
import {rankText} from './ui';
import {Flag} from './Flag';
import {ArrowRight,Award,BookOpen,Flame,Medal,Search,Shield,Star,Swords,Trophy} from 'lucide-react';
import {Avatar} from './Avatar';
import {periodLeaderboards,hallOfFameEntries,honorList,legacyLeader,reignDuration} from '../engine/legacy';
import {STYLES,isTopDivision} from '../engine/constants';
import {CONTINENTAL_BELTS,topReigns} from '../engine/belts';
import type {LegacyView,FighterLegacy,Rivalry} from '../engine/legacy';
import {allTimeGreats} from '../engine/legacy';
import type {Fighter,World} from '../engine/types';
import {getFight,ledgerCount,forEachLedger} from '../engine/archive';
import './legacy.css';
import {popularityOf,popularityTier} from '../engine/crowd';
import {overallOf} from '../engine/career';
const CATEGORIES:[string,keyof Omit<FighterLegacy,'fighter'>,number][]=[
 ['Most victories','wins',0],['Win percentage','winPct',15],['Knockouts','kos',0],['Submissions','subs',0],['Days as world champion','titleDays',0],['World Crown defenses','defenses',0],['World Crown reigns','reigns',0],['Crucible titles','crucibles',0],['Surge victories','surges',0],['Olympiad gold medals','golds',0],['Pinnacle victories','pinnacles',0],['Doubles Crown reigns','doubles',0],['Continental crowns','beltReigns',0],['Continental defenses','beltDefenses',0],['Major upsets','upsets',0],['Elite victories','eliteWins',0],['Lifetime fame','fame',0]];
const awardNames:[string,keyof Omit<World['awards'][number],'year'>][]=[['Fighter of the Year','fighterOfYear'],['Breakthrough Fighter','breakthrough'],['Fight of the Year','fightOfYear'],['KO of the Year','knockoutOfYear'],['Submission of the Year','submissionOfYear'],['Upset of the Year','upsetOfYear']];
function getName(world:World,id:string|null){return id?world.fighters.find(f=>f.id===id)?.name||'Unknown fighter':'Not awarded';}
function LegacyRow({entry,i,value,onFighter}:{entry:FighterLegacy;i:number;value:string|number;onFighter:(id:string)=>void}){const f=entry.fighter;return <button className="legacy-row" onClick={()=>onFighter(f.id)}><span className="legacy-place">{String(i+1).padStart(2,'0')}</span><Avatar fighter={f} size={55}/><span className="legacy-row-name"><strong>{f.name}</strong><small><Flag code={f.flag}/> · {f.style} · {f.status==='retired'?'RETIRED':f.division}</small></span><strong className="legacy-value">{value}</strong><ArrowRight size={15}/></button>}
function RivalryCard({r,world,onFighter,onFight}:{r:Rivalry;world:World;onFighter:(id:string)=>void;onFight:(id:string)=>void}){
 const a=world.fighters.find(f=>f.id===r.a),b=world.fighters.find(f=>f.id===r.b);if(!a||!b)return null;
 const last=getFight(world,r.fightIds.at(-1));
 return <article className="legacy-rivalry"><div className="legacy-rivalry-head"><span>HEAD TO HEAD · {r.meetings} FIGHTS</span><span>{r.lastYear}</span></div><div className="legacy-versus"><button onClick={()=>onFighter(a.id)}><Avatar fighter={a} size={84}/><strong>{a.name}</strong><small><Flag code={a.flag}/> {a.style}</small></button><div className="legacy-score"><strong>{r.winsA} <span>—</span> {r.winsB}</strong><small>{r.draws} DRAW{r.draws===1?'':'S'} · {r.titleFights} TITLE BOUT{r.titleFights===1?'':'S'}</small></div><button onClick={()=>onFighter(b.id)}><Avatar fighter={b} size={84}/><strong>{b.name}</strong><small><Flag code={b.flag}/> {b.style}</small></button></div><div className="legacy-rivalry-bottom"><span>{r.closeFights} close decisions · {r.winsA>0&&r.winsB>0?'Both have won':'One-sided rivalry'}</span>{last&&<button onClick={()=>onFight(last.id)}>Latest bout <ArrowRight size={14}/></button>}</div></article>;
}
export function LegacyCenter({world,view,onFighter,onFight}:{world:World;view:LegacyView;onFighter:(id:string)=>void;onFight:(id:string)=>void}){
 const [tab,setTab]=useState<'Records'|'Crown by Style'|'Rivalries'|'Fan favourites'|'Hall of Fame'|'Year Awards'|'Iconic Moments'>('Records');
 const [category,setCategory]=useState(CATEGORIES[0][0]);const [period,setPeriod]=useState('all');const [filter,setFilter]=useState<'All'|'Active'|'Retired'>('All');
 const [search,setSearch]=useState('');const [awardYear,setAwardYear]=useState<number|null>(null);const [count,setCount]=useState(30);
 const chosen=CATEGORIES.find(c=>c[0]===category)!;
 const seasonPeriods=Array.from({length:Math.floor((world.year-2058)/10)+1},(_,i)=>({value:`${2058+i*10}-${Math.min(world.year,2067+i*10)}`,label:`${2058+i*10}–${Math.min(world.year,2067+i*10)}`}));
 const observed=useMemo(()=>period==='all'?view:{...view,fighters:period==='season'?periodLeaderboards(world,world.year,world.year):periodLeaderboards(world,...period.split('-').map(Number) as [number,number])},[view,period,world]);
 const ranked=useMemo(()=>legacyLeader(observed,chosen[1],period==='all'?chosen[2]:period==='season'?3:8).filter(x=>(filter==='All'||x.fighter.status===(filter==='Active'?'active':'retired'))&&`${x.fighter.name} ${x.fighter.country} ${x.fighter.style}`.toLowerCase().includes(search.toLowerCase())),[observed,chosen,filter,search,period]);
 const entries=hallOfFameEntries(world),award=world.awards.find(a=>a.year===(awardYear??world.awards.at(-1)?.year));
 const [rivalLimit,setRivalLimit]=useState(12);const moments=[...world.iconicMoments].reverse();
 return <div className="legacy-center"><header className="pg-head"><div className="pg-head-text"><h1>Legends &amp; records</h1><p className="pg-meta">Permanent history · Nexus chronicle</p><p className="pg-desc">Great careers are earned. Compare champions, revisit their fiercest rivalries and discover the extraordinary moments that actually happened.</p></div></header>
 <div className="legacy-hero-stats"><div><Trophy/><span>WORLD TITLE REIGNS</span><strong>{topReigns(world).filter(r=>r.via!=='split').length}</strong></div><div><Swords/><span>OFFICIAL BOUTS</span><strong>{ledgerCount(world).toLocaleString()}</strong></div><div><Shield/><span>HALL INDUCTEES</span><strong>{entries.length}</strong></div><div><Flame/><span>ICONIC MOMENTS</span><strong>{moments.length}</strong></div></div>
 <div className="legacy-tabs" role="tablist">{(['Records','Crown by Style','Rivalries','Fan favourites','Hall of Fame','Year Awards','Iconic Moments'] as const).map(t=><button role="tab" aria-selected={tab===t} className={tab===t?'active':''} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div>
 {tab==='Records'&&<div className="legacy-paper"><div className="legacy-section-head"><div><span>ALL-TIME LEADERBOARDS</span><h2>{category}</h2></div><div className="legacy-controls"><select value={category} onChange={e=>{setCategory(e.target.value);setCount(30)}} aria-label="Record category">{CATEGORIES.map(c=><option key={c[0]}>{c[0]}</option>)}</select><select value={period} onChange={e=>{setPeriod(e.target.value);setCount(30)}} aria-label="Record era"><option value="all">All-time</option><option value="season">Current season</option>{seasonPeriods.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</select><select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)} aria-label="Career status"><option>All</option><option>Active</option><option>Retired</option></select></div></div><label className="legacy-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search legends by name, country or style"/></label><div className="legacy-rows">{ranked.slice(0,count).map((x,i)=><LegacyRow key={x.fighter.id} i={i} entry={x} value={chosen[1]==='winPct'?`${x.winPct.toFixed(1)}%`:chosen[1]==='titleDays'?`${x.titleDays.toLocaleString()}d`:Number(x[chosen[1]]).toLocaleString()} onFighter={onFighter}/>)}</div>{ranked.length>count&&<button className="legacy-more" onClick={()=>setCount(n=>n+30)}>Show more competitors <ArrowRight size={16}/></button>}<p className="legacy-footnote">Win percentage requires 15 official fights all-time, 8 in an era, or 3 in a single season. Title time is estimated from dated calendar rounds; fame is cumulative even when an era is selected; tournament records remain separate from official W–L–D.</p></div>}
 {tab==='Crown by Style'&&<CrownByStyle world={world} onFighter={onFighter}/>}
 {tab==='Rivalries'&&<div className="legacy-paper"><div className="legacy-section-head"><div><span>CONTESTED HISTORY</span><h2>Rivalries that matter</h2></div><span className="legacy-mini-tag">{view.rivalries.length} meaningful pairs</span></div><p className="legacy-muted">Only pairs with at least three fights, or a consequential rematch such as a title meeting or a reversed result, appear here. No automatic one-off rivalries.</p><div className="legacy-rivalry-grid">{view.rivalries.slice(0,rivalLimit).map(r=><RivalryCard key={`${r.a}-${r.b}`} world={world} r={r} onFighter={onFighter} onFight={onFight}/>)}</div>{view.rivalries.length>rivalLimit&&<button className="legacy-more" onClick={()=>setRivalLimit(n=>n+12)}>View more rivalries <ArrowRight size={16}/></button>}{!view.rivalries.length&&<p className="legacy-empty">No meaningful rivalries yet. The first chapter of the sport is still unfolding.</p>}</div>}
 {tab==='Fan favourites'&&<FanFavourites world={world} onFighter={onFighter}/>}
 {tab==='Hall of Fame'&&<div className="legacy-paper"><div className="legacy-section-head"><div><span>THE IMMORTALS</span><h2>Hall of Fame</h2></div><Medal size={28}/></div><p className="legacy-muted">Inducted after retirement, a waiting period and a demanding career-achievement threshold. At most three inductions per class; most fighters will never enter.</p><div className="legacy-hall-grid">{entries.map(x=><button className="legacy-hall-card" key={x.fighterId} onClick={()=>onFighter(x.fighterId)}><div className="legacy-hall-year">CLASS OF {x.inductedYear}</div><Avatar fighter={x.fighter} size={122}/><strong>{x.fighter.name}</strong><small><Flag code={x.fighter.flag}/> {x.fighter.country}</small><span>{x.reason}</span><b>GREATNESS {x.score}</b></button>)}</div>{!entries.length&&<p className="legacy-empty"><Award size={25}/> The Hall is empty. It will open as outstanding champions retire and become eligible.</p>}</div>}
 {tab==='Year Awards'&&<div className="legacy-paper"><div className="legacy-section-head"><div><span>THE ANNUAL CEREMONY</span><h2>{award?.year??world.year} Season Awards</h2></div><select value={awardYear??world.awards.at(-1)?.year??world.year} onChange={e=>setAwardYear(Number(e.target.value))} aria-label="Select awards year">{[...world.awards].reverse().map(a=><option key={a.year} value={a.year}>{a.year}</option>)}</select></div>{award?<div className="legacy-awards-grid">{awardNames.map(([label,key])=>{const id=award[key];const isBout=key==='fightOfYear'||key==='knockoutOfYear'||key==='submissionOfYear'||key==='upsetOfYear';const fight=isBout?getFight(world,id):null;const fighter=world.fighters.find(f=>f.id===id);return <button disabled={!id} key={key} className="legacy-award" onClick={()=>id&&(isBout?onFight(id):onFighter(id))}><Star size={21}/><small>{label.toUpperCase()}</small><strong>{isBout?fight?.headline||'Not awarded':getName(world,id)}</strong>{fighter&&<span><Flag code={fighter.flag}/> · {fighter.style}</span>}{fight&&<span>{fight.eventName} · R{fight.finishRound}</span>}</button>;})}</div>:<p className="legacy-empty">The first annual ceremony will be recorded after the founding season is complete.</p>}</div>}
 {tab==='Iconic Moments'&&<div className="legacy-paper"><div className="legacy-section-head"><div><span>RARE, UNSCRIPTED HISTORY</span><h2>Iconic Moments</h2></div><span className="legacy-mini-tag">0–4 per season · only if earned</span></div><p className="legacy-muted">Dynasties falling, improbable comeback champions, era-defining upsets and extraordinary tournament achievements. Ordinary wins never qualify.</p><div className="legacy-moments">{moments.map(m=><div className="legacy-moment" key={m.id}><div><b>{m.year}</b><span>{m.category}</span></div><section><strong>{m.title}</strong><p>{m.description}</p><div>{m.subjectIds.map(id=><button key={id} onClick={()=>onFighter(id)}>{getName(world,id)} <ArrowRight size={13}/></button>)}{m.fightId&&<button onClick={()=>onFight(m.fightId!)}>Watch fight report <BookOpen size={13}/></button>}</div></section></div>)}</div>{!moments.length&&<p className="legacy-empty">Nothing has met the iconic threshold yet. It's better to have an empty archive than meaningless headlines.</p>}</div>}
 </div>;
}
export function FighterLegacyPanel({world,view,fighter,onFighter,onFight}:{world:World;view:LegacyView;fighter:Fighter;onFighter:(id:string)=>void;onFight:(id:string)=>void}){
 const x=view.byFighter.get(fighter.id);const own=view.rivalries.filter(r=>r.a===fighter.id||r.b===fighter.id).slice(0,5),honor=honorList(world,fighter.id);
 if(!x)return null;
 const all=allTimeGreats(world,view,Infinity);const at=all.findIndex(g=>g.legacy.fighter.id===fighter.id);const legacyRank=at>=0?{points:all[at].points,rank:at+1}:null;
 return <div className="fighter-legacy-panel"><div className="profile-section-head">CAREER HONORS <span>LEGACY {legacyRank?`${legacyRank.points} PTS · #${legacyRank.rank} ALL TIME`:''}</span></div><div className="profile-legacy-counts">{[['Title reigns',x.reigns],['Pinnacle Crowns',x.pinnacles],['Doubles reigns',x.doubles],['Title defenses',x.defenses],['Days as champion',x.titleDays],['Crucible',x.crucibles],['Surge',x.surges],['Olympiad gold',x.golds],['Major upsets',x.upsets],['Fame',x.fame]].map(([label,val])=><div key={label}><small>{label}</small><b>{val}</b></div>)}</div>
 {honor.hall&&<div className="legacy-profile-honor"><Medal/><div><strong>HALL OF FAME · {honor.hall.inductedYear}</strong><span>{honor.hall.reason}</span></div></div>}
 {honor.awards.length>0&&<><div className="profile-section-head space-top">SEASON AWARDS</div>{honor.awards.map(a=><div key={a.year} className="legacy-profile-honor"><Award size={17}/><div><strong>{a.year}</strong><span>{a.fighterOfYear===fighter.id?'Fighter of the Year':''}{a.fighterOfYear===fighter.id&&a.breakthrough===fighter.id?' · ':''}{a.breakthrough===fighter.id?'Breakthrough Fighter':''}</span></div></div>)}</>}
 {honor.iconics.length>0&&<><div className="profile-section-head space-top">DEFINING MOMENTS</div>{honor.iconics.map(m=><button onClick={()=>m.fightId&&onFight(m.fightId)} className="legacy-profile-honor" key={m.id}><Flame size={17}/><div><strong>{m.year} · {m.title}</strong><span>{m.description}</span></div></button>)}</>}
 <div className="profile-section-head space-top">RIVALRIES <span>{own.length} SHOWN</span></div>{own.length?own.map(r=>{const opponent=world.fighters.find(f=>f.id===(r.a===fighter.id?r.b:r.a))!;return <button className="legacy-profile-rival" key={opponent.id} onClick={()=>onFighter(opponent.id)}><Avatar fighter={opponent} size={45}/><strong>{opponent.name}</strong><small>{r.a===fighter.id?r.winsA:r.winsB}–{r.a===fighter.id?r.winsB:r.winsA} · {r.meetings} meetings</small><ArrowRight size={14}/></button>}):<p className="legacy-muted">No significant rivalries documented.</p>}</div>;
}
export function CareerChronicle({world,fighter}:{world:World;fighter:Fighter;onFight:(id:string)=>void}){
 const history=useMemo(()=>fighter.history.slice().reverse().filter((h,i,all)=>i===0||h.year!==all[i-1].year),[fighter.history]);
 const [expanded,setExpanded]=useState<number|null>(null);
 return <div className="legacy-career"><div className="profile-section-head">SEASON ACHIEVEMENTS <span>{history.length} YEARS</span></div>
 <p className="legacy-muted">Each year summarizes divisions, tournament journeys, crowns, successful defenses and honors. Individual bouts belong in the separate Fight Record tab.</p>
 {history.map(h=>{const entry=seasonAchievements(world,fighter,h.year);return <section key={h.year} className="legacy-career-year">
 <button className="legacy-year-toggle" onClick={()=>setExpanded(expanded===h.year?null:h.year)} aria-expanded={expanded===h.year}><span>{h.year}<small>AGE {h.age}</small></span><span className="legacy-year-title"><strong>{h.division} · {rankText(h.rank)}</strong><small>{entry.lines.length} season milestones</small></span><span className="legacy-year-record">{entry.regular.wins}–{entry.regular.losses}–{entry.regular.draws}<small>BASE {h.base} · OVR {h.overall}</small></span><span>{expanded===h.year?'−':'+'}</span></button>
 <div className="nexus-year-achievements">{entry.lines.slice(0,expanded===h.year?undefined:4).map((line,i)=><div key={`${line.label}-${i}`}><strong>{line.label}</strong><span>{line.description}</span></div>)}</div>
 {expanded===h.year&&<div className="nexus-year-stats"><span>Career shape {h.shape>=0?'+':''}{h.shape}</span><span>Condition {h.condition}</span><span>{entry.total} total event bouts</span><span>{h.event}</span></div>}
 {!entry.lines.length&&<p className="nexus-year-none">No competitive milestones recorded yet.</p>}</section>;})}</div>;
}

/** Which martial art has the better history? World Crown reigns, defenses, tournaments and S Division results by style. */
function CrownByStyle({world,onFighter}:{world:World;onFighter:(id:string)=>void}){
 const styleOf=new Map(world.fighters.map(f=>[f.id,f.style]));
 const rows=useMemo(()=>{
  const sWins=new Map<string,number>(),sBouts=new Map<string,number>();
  forEachLedger(world,e=>{if(!isTopDivision(e.d)||e.t)return;const sa=styleOf.get(e.a),sb=styleOf.get(e.b);if(!sa||!sb||sa===sb)return;
   for(const st of [sa,sb])sBouts.set(st,(sBouts.get(st)||0)+1);if(e.w)sWins.set(styleOf.get(e.w)!,(sWins.get(styleOf.get(e.w)!)||0)+1);else{sWins.set(sa,(sWins.get(sa)||0)+.5);sWins.set(sb,(sWins.get(sb)||0)+.5);}});
  return STYLES.map(style=>{
   const ids=new Set(world.fighters.filter(f=>f.style===style).map(f=>f.id));
   const reigns=topReigns(world).filter(r=>ids.has(r.fighterId)&&r.via!=='split');const splitDays=topReigns(world).filter(r=>ids.has(r.fighterId)&&r.via==='split').reduce((n,r)=>n+reignDuration(world,r),0);const pinn=(world.pinnacle??[]).filter(p=>ids.has(p.winnerId)).length;
   const titles=world.tournaments.filter(t=>t.status==='complete'&&t.winnerId&&ids.has(t.winnerId));
   const cont=CONTINENTAL_BELTS.reduce((n,b)=>n+world.belts[b].reigns.filter(r=>ids.has(r.fighterId)).length,0);
   return {style,careers:ids.size,champions:new Set(reigns.map(r=>r.fighterId)).size,reigns:reigns.length,defenses:reigns.reduce((n,r)=>n+r.defenses,0),days:reigns.reduce((n,r)=>n+reignDuration(world,r),0)+splitDays,cont,pinn,
    gp:titles.filter(t=>t.kind==='CRUCIBLE').length,surge:titles.filter(t=>t.kind==='SURGE').length,gold:titles.filter(t=>t.kind==='OLYMPIAD').length,
    winPct:(sBouts.get(style)||0)>0?(sWins.get(style)||0)/sBouts.get(style)!:null,bouts:sBouts.get(style)||0};
  }).sort((x,y)=>y.reigns-x.reigns||y.days-x.days||y.defenses-x.defenses||(y.winPct??0)-(x.winPct??0));
 },[world]);// eslint-disable-line react-hooks/exhaustive-deps
 const maxDays=Math.max(1,...rows.map(r=>r.days));
 const all=topReigns(world);
 const leaders=world.fighters.map(f=>({f,reigns:all.filter(r=>r.fighterId===f.id&&r.via!=='split').length,pinnacles:(world.pinnacle??[]).filter(p=>p.winnerId===f.id).length,
  defenses:all.filter(r=>r.fighterId===f.id).reduce((sum,r)=>sum+r.defenses,0),
  crowns:world.tournaments.filter(t=>t.status==='complete'&&t.winnerId===f.id).length}))
  .filter(x=>x.reigns+x.crowns+x.pinnacles>0).sort((a,b)=>b.pinnacles*7+b.reigns*5+b.defenses*1.5+b.crowns*2-(a.pinnacles*7+a.reigns*5+a.defenses*1.5+a.crowns*2)).slice(0,12);
 return <div className="legacy-paper"><div className="legacy-section-head"><div><span>KARATE OR BOXING? THE RECORD DECIDES</span><h2>Crown by style</h2></div><Trophy size={27}/></div>
 <p className="legacy-muted">Every world title reign (NOVA, ONYX and the old World Crown), Pinnacle Crown, defense and tournament title, grouped by the champion’s martial art, plus how each style does against other styles in the S Divisions.</p>
 <div className="rarity-ledger-wrap"><table className="rarity-ledger style-ledger"><thead><tr><th>STYLE</th><th>WORLD CHAMPIONS</th><th>REIGNS</th><th>DAYS AS CHAMPION</th><th>DEFENSES</th><th>PINNACLE</th><th>CONT. BELTS</th><th>CRUCIBLE</th><th>SURGE</th><th>OLYMPIAD</th><th>S-DIV WIN %</th></tr></thead><tbody>{rows.map(r=><tr key={r.style}><th>{r.style}<small> · {r.careers} careers</small></th><td>{r.champions}</td><td><strong>{r.reigns}</strong></td><td><span className="style-days"><i style={{width:`${r.days/maxDays*100}%`}}/>{r.days}</span></td><td>{r.defenses}</td><td>{r.pinn}</td><td>{r.cont}</td><td>{r.gp}</td><td>{r.surge}</td><td>{r.gold}</td><td className={r.winPct===null?'dim':r.winPct>=.53?'positive':r.winPct<=.47?'negative':''}>{r.winPct===null?'—':`${Math.round(r.winPct*100)}%`}<small> ({r.bouts})</small></td></tr>)}</tbody></table></div>
 <div className="legacy-section-head rarity-subhead"><div><span>THE ULTIMATE ACHIEVEMENTS</span><h2>Most decorated careers</h2></div></div>
 {leaders.length===0?<p className="legacy-muted">No world title has been awarded yet. NOVA crowns its first champion at Origin in January, ONYX at Ascension in February.</p>:
 <div className="rarity-legends">{leaders.map((x,i)=><button key={x.f.id} onClick={()=>onFighter(x.f.id)}><span className="legacy-place">{String(i+1).padStart(2,'0')}</span><Avatar fighter={x.f} size={46}/><span><strong>{x.f.name}</strong><small><Flag code={x.f.flag}/>{x.f.style} · {x.f.rarity}</small></span><b>{x.reigns} TITLE{x.reigns===1?'':'S'}</b><small>{x.pinnacles?`${x.pinnacles} PINNACLE · `:''}{x.defenses} DEF. · {x.crowns} TOURN.</small><ArrowRight size={14}/></button>)}</div>}
 </div>;
}

/** Who the public loves, and who it loves to boo. Popularity is not ability: ratings sit beside it. */
function FanFavourites({world,onFighter}:{world:World;onFighter:(id:string)=>void}){
 const rows=useMemo(()=>{
  const act=world.fighters.filter(f=>f.status==='active');
  const byOvr=[...act].sort((a,b)=>overallOf(b,world.year)-overallOf(a,world.year));const ovrRank=new Map(byOvr.map((f,i)=>[f.id,i+1]));
  return act.map(f=>({f,pop:popularityOf(f),ovr:overallOf(f,world.year),ovrRank:ovrRank.get(f.id)!})).sort((a,b)=>b.pop-a.pop);
 },[world]);
 const row=(x:typeof rows[number],i:number)=><button className="legacy-row" key={x.f.id} onClick={()=>onFighter(x.f.id)}><span className="legacy-place">{String(i+1).padStart(2,'0')}</span><Avatar fighter={x.f} size={55}/><span className="legacy-row-name"><strong>{x.f.name}</strong><small><Flag code={x.f.flag}/> · {popularityTier(x.f,x.pop)} · {x.f.division} · {x.ovr} OVR (#{x.ovrRank} by rating)</small></span><strong className="legacy-value">{x.pop}</strong><ArrowRight size={15}/></button>;
 const booed=[...rows].filter(x=>isTopDivision(x.f.division)||x.f.division.endsWith('II')).reverse().slice(0,8);
 return <div className="legacy-paper"><div className="legacy-section-head"><div><span>THE PUBLIC</span><h2>Fan favourites</h2></div><span className="legacy-mini-tag">Popularity 1–99</span></div>
  <p className="legacy-muted">Popularity is what the crowd thinks, not what the ratings say. Charisma, exciting finishes, big nights, form and a home fan base all count. Crowds cheer local fighters and boo the ones they dislike.</p>
  <div className="legacy-rows">{rows.slice(0,15).map(row)}</div>
  <div className="legacy-section-head legacy-subhead"><div><span>WORLD TIER</span><h2>The crowd’s villains</h2></div></div>
  <div className="legacy-rows">{booed.map(row)}</div>
 </div>;
}
