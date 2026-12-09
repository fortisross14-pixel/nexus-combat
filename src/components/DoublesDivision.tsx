import {useState} from 'react';
import {Crown,Shield,Swords,Timer,Users} from 'lucide-react';
import {Avatar} from './Avatar';
import {Flag} from './Flag';
import {Doubles} from './TournamentCenter';
import {MONTHS} from '../engine/competition';
import type {TagReign,World} from '../engine/types';

const when=(year:number,round:number)=>`${MONTHS[Math.max(0,Math.min(11,Math.floor((Math.max(1,round)-1)/4)))]} ${year}`;
const at=(year:number,round:number)=>year+Math.max(0,round-1)/48;
export const tagReignDays=(w:World,r:TagReign)=>Math.max(0,Math.round(((r.endYear!==undefined?at(r.endYear,r.endRound??1):at(w.year,Math.max(1,w.round)))-at(r.startYear,r.startRound))*365.2425));

type View='Standings'|'Results'|'Title lineage';

/** The national Doubles Crown as a division of its own: standings, results by season and the full lineage. */
export function DoublesDivision({world,onFighter,onFight}:{world:World;onFighter:(id:string)=>void;onFight:(id:string)=>void}){
 const [view,setView]=useState<View>('Standings');
 const reigns=world.tag?.reigns??[];
 return <>
  <div className="panel dv-intro"><div><div className="eyebrow">{world.year} · NATIONAL TEAMS</div><h2>Doubles Crown</h2><p>Two fighters from the same country fight as one team in a 2v2 tag match. Ranking matches run on circuit cards all year; the Crown is defended in June and at The Pinnacle.</p></div><div className="dv-avg"><b>{reigns.length}</b><small>REIGNS</small></div></div>
  <div className="tr-subtabs dv-tabs" role="tablist" aria-label="Doubles Crown view">{(['Standings','Results','Title lineage'] as View[]).map(t=><button key={t} role="tab" aria-selected={view===t} className={view===t?'active':''} onClick={()=>setView(t)}>{t==='Title lineage'?<Crown size={14}/>:t==='Results'?<Swords size={14}/>:<Shield size={14}/>}{t}{t==='Title lineage'&&<small>{reigns.length}</small>}</button>)}</div>
  {view==='Standings'&&<Doubles world={world} sub="Overview" onFighter={onFighter} onFight={onFight}/>}
  {view==='Results'&&<Doubles world={world} sub="Annual view" onFighter={onFighter} onFight={onFight}/>}
  {view==='Title lineage'&&<TagLineage world={world} onFighter={onFighter}/>}
 </>;
}

function TagLineage({world,onFighter}:{world:World;onFighter:(id:string)=>void}){
 const tag=world.tag,reigns=tag?.reigns??[];
 const flagOf=(c:string)=>world.fighters.find(f=>f.country===c)?.flag;
 if(!reigns.length)return <section className="panel"><p className="empty-msg">No Doubles Crown has been awarded yet. The first Crown night is in June.</p></section>;
 const rows=reigns.map((r,i)=>{
  const tie=tag!.ties.find(t=>t.id===r.startTie);const beaten=tie?(tie.a===r.country?tie.b:tie.a):undefined;
  const next=reigns[i+1];
  return {r,n:i+1,days:tagReignDays(world,r),current:r.endYear===undefined,won:beaten?`Beat ${beaten}`:'Crowned',ended:r.endYear===undefined?'Reigning':next?`Lost to ${next.country}`:'Vacated'};
 });
 const longest=Math.max(1,...rows.map(x=>x.days));
 const byCountry=new Map<string,{reigns:number;days:number;defenses:number}>();
 for(const x of rows){const c=byCountry.get(x.r.country)??{reigns:0,days:0,defenses:0};c.reigns++;c.days+=x.days;c.defenses+=x.r.defenses;byCountry.set(x.r.country,c);}
 const nations=[...byCountry].sort((a,b)=>b[1].reigns-a[1].reigns||b[1].days-a[1].days);
 const longestRow=[...rows].sort((a,b)=>b.days-a.days)[0],mostDef=[...rows].sort((a,b)=>b.r.defenses-a.r.defenses)[0];
 return <div className="tl">
  <section className="panel tl-tiles">
   <div className="tl-tile"><span className="tl-tile-label"><Crown size={12}/>Reigns</span><b>{rows.length}</b><small>{byCountry.size} nations</small></div>
   <div className="tl-tile"><span className="tl-tile-label"><Users size={12}/>Most reigns</span><b>{nations[0][1].reigns}</b><small><Flag code={flagOf(nations[0][0])}/>{nations[0][0]}</small></div>
   <div className="tl-tile"><span className="tl-tile-label"><Timer size={12}/>Longest reign</span><b>{longestRow.days} d</b><small><Flag code={flagOf(longestRow.r.country)}/>{longestRow.r.country}</small></div>
   <div className="tl-tile"><span className="tl-tile-label"><Shield size={12}/>Most defenses</span><b>{mostDef.r.defenses}</b><small><Flag code={flagOf(mostDef.r.country)}/>{mostDef.r.country}</small></div>
  </section>
  <section className="panel"><div className="tl-section-head"><b>Every Doubles Crown reign</b><small>Newest first · fighters who fought for the team during the reign</small></div>
   <div className="table-wrap"><table className="fighter-table tl-table"><caption className="sr-only">Doubles Crown lineage</caption>
    <thead><tr><th>#</th><th>NATION</th><th>TEAM</th><th>WON</th><th>ENDED</th><th className="tl-num">LENGTH</th><th className="tl-num">DEF.</th></tr></thead>
    <tbody>{rows.slice().reverse().map(x=><tr key={x.r.startTie} className={x.current?'tl-current':''}>
     <td className="place-cell">{x.n}</td>
     <td><strong className="tl-nation">{x.current&&<Crown size={13} className="tl-crown"/>}<Flag code={flagOf(x.r.country)}/>{x.r.country}</strong></td>
     <td><span className="tl-team">{x.r.fighters.map(id=>world.fighters.find(f=>f.id===id)).filter(Boolean).map(f=><button key={f!.id} onClick={()=>onFighter(f!.id)} title={f!.name}><Avatar fighter={f!} size={30}/><span>{f!.name.split(' ').at(-1)}</span></button>)}</span></td>
     <td><span className="tl-when">{when(x.r.startYear,x.r.startRound)}</span><small className="tl-how">{x.won}</small></td>
     <td><span className={`tl-when ${x.current?'tl-on':''}`}>{x.current?'Present':when(x.r.endYear!,x.r.endRound??1)}</span><small className="tl-how">{x.ended}</small></td>
     <td className="tl-num"><b>{x.days}</b> <small>days</small><span className="tl-len"><i style={{width:`${x.days/longest*100}%`}}/></span></td>
     <td className="tl-num"><b>{x.r.defenses}</b></td>
    </tr>)}</tbody></table></div>
  </section>
  <section className="panel"><div className="tl-section-head"><b>Nations</b><small>Reigns, total days as champions and defenses</small></div>
   <div className="table-wrap"><table className="fighter-table tl-table"><thead><tr><th>NATION</th><th className="tl-num">REIGNS</th><th className="tl-num">DAYS</th><th className="tl-num">DEF.</th></tr></thead>
    <tbody>{nations.map(([c,v])=><tr key={c}><td><strong className="tl-nation"><Flag code={flagOf(c)}/>{c}</strong></td><td className="tl-num"><b>{v.reigns}</b></td><td className="tl-num"><b>{v.days}</b></td><td className="tl-num"><b>{v.defenses}</b></td></tr>)}</tbody></table></div>
  </section>
 </div>;
}
