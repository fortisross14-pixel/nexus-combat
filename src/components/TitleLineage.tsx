import {Crown,Shield,Timer,Trophy} from 'lucide-react';
import {Avatar} from './Avatar';
import {Flag} from './Flag';
import {findLedger} from '../engine/archive';
import {BELT_NAMES,beltState,isBrandBelt} from '../engine/belts';
import {MONTHS} from '../engine/competition';
import {reignDuration} from '../engine/legacy';
import type {BeltId,CrownReign,FightMethod,World} from '../engine/types';

const METHOD:Record<FightMethod,string>={KO:'KO',TKO:'TKO',SUB:'submission',UD:'decision',SD:'split decision',MD:'majority decision',DRAW:'draw'};
const when=(year:number,round:number)=>`${MONTHS[Math.max(0,Math.min(11,Math.floor((Math.max(1,round)-1)/4)))]} ${year}`;

interface Row {n:number;reign:CrownReign;days:number;current:boolean;won:string;ended:string;endedTone:'current'|'lost'|'vacated';}
function lineageRows(world:World,reigns:CrownReign[]):Row[]{
 const name=(id?:string|null)=>id?world.fighters.find(f=>f.id===id)?.name??'Unknown':'Unknown';
 return reigns.map((reign,i)=>{
  const start=findLedger(world,reign.startFightId);
  const opp=start?(start.a===reign.fighterId?start.b:start.a):null;
  const won=reign.via==='split'?'Carried over at the brand split':reign.via==='interim'?'Elevated from interim':start?`Beat ${name(opp)} · ${METHOD[start.m]}`:'Won the vacant title';
  const current=!reign.endYear;
  const end=reign.endFightId?findLedger(world,reign.endFightId):undefined;
  const lostTo=end&&end.w&&end.w!==reign.fighterId?end.w:null;
  const ended=current?'Reigning champion':lostTo?`Lost to ${name(lostTo)} · ${METHOD[end!.m]}`:'Vacated';
  return {n:i+1,reign,days:reignDuration(world,reign),current,won,ended,endedTone:current?'current':lostTo?'lost':'vacated'};
 });
}

function LineageTable({world,reigns,onFighter,label}:{world:World;reigns:CrownReign[];onFighter:(id:string)=>void;label:string}){
 const rows=lineageRows(world,reigns).reverse();
 const longest=Math.max(1,...rows.map(r=>r.days));
 return <div className="table-wrap"><table className="fighter-table tl-table"><caption className="sr-only">{label}</caption>
  <thead><tr><th>#</th><th>CHAMPION</th><th>WON</th><th>ENDED</th><th className="tl-num">LENGTH</th><th className="tl-num">DEF.</th></tr></thead>
  <tbody>{rows.map(r=>{const f=world.fighters.find(x=>x.id===r.reign.fighterId);if(!f)return null;
   return <tr key={`${r.reign.startFightId}-${r.n}`} className={`table-row-action ${r.current?'tl-current':''}`} onClick={()=>onFighter(f.id)} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')onFighter(f.id);}}>
    <td className="place-cell">{r.n}</td>
    <td><div className="table-fighter"><Avatar fighter={f} size={38}/><div className="table-fighter-text"><strong>{r.current&&<Crown size={13} className="tl-crown"/>}{f.name}</strong><small><Flag code={f.flag}/>{f.country}{f.status==='retired'?' · retired':''}</small></div></div></td>
    <td><span className="tl-when">{when(r.reign.startYear,r.reign.startRound)}</span><small className="tl-how">{r.won}</small></td>
    <td><span className={`tl-when tl-${r.endedTone}`}>{r.current?'Present':when(r.reign.endYear!,r.reign.endRound??1)}</span><small className="tl-how">{r.ended}</small></td>
    <td className="tl-num"><b>{r.days}</b> <small>days</small><span className="tl-len"><i style={{width:`${r.days/longest*100}%`}}/></span></td>
    <td className="tl-num"><b>{r.reign.defenses}</b></td>
   </tr>;})}</tbody>
 </table></div>;
}

/** The full history of one division's title: who held it, how they took it, how it ended, how long, how many defenses. */
export function TitleLineage({world,belt,onFighter}:{world:World;belt:BeltId;onFighter:(id:string)=>void}){
 const state=beltState(world,belt);
 const reigns=state.reigns;
 const f=(id?:string|null)=>id?world.fighters.find(x=>x.id===id):undefined;
 const rows=lineageRows(world,reigns);
 const champ=f(state.championId);
 const current=rows.find(r=>r.current&&r.reign.fighterId===state.championId);
 const longest=[...rows].sort((a,b)=>b.days-a.days)[0];
 const mostDef=[...rows].sort((a,b)=>b.reign.defenses-a.reign.defenses||b.days-a.days)[0];
 const reignCount=new Map<string,number>();for(const r of reigns)if(r.via!=='split')reignCount.set(r.fighterId,(reignCount.get(r.fighterId)||0)+1);
 const mostReigns=[...reignCount.entries()].sort((a,b)=>b[1]-a[1])[0];
 const champions=new Set(reigns.map(r=>r.fighterId)).size;
 const total=Math.max(1,rows.reduce((s,r)=>s+r.days,0));
 const preSplit=isBrandBelt(belt)?world.crown.reigns:[];
 const Tile=({icon,label,who,value}:{icon:React.ReactNode;label:string;who?:string;value:string})=>{const x=f(who);return <button className="tl-tile" onClick={()=>x&&onFighter(x.id)} disabled={!x}><span className="tl-tile-label">{icon}{label}</span><b>{value}</b>{x&&<small><Flag code={x.flag}/>{x.name}</small>}</button>;};

 return <div className="tl">
  <section className={`panel tl-head ${champ?'':'vacant'}`}>
   <div className="tl-holder">{champ?<button onClick={()=>onFighter(champ.id)}><Avatar fighter={champ} size={96}/><span><span className="dv-c"><Crown size={14}/> CURRENT HOLDER</span><b><Flag code={champ.flag} size={18}/>{champ.name}</b><small>{current?`${current.days} days · ${current.reign.defenses} defense${current.reign.defenses===1?'':'s'} · since ${when(current.reign.startYear,current.reign.startRound)}`:'Champion'}</small></span></button>:<div className="dv-vacant"><Crown size={22}/> The {BELT_NAMES[belt]} is vacant.</div>}</div>
   <div className="tl-tiles">
    <Tile icon={<Shield size={14}/>} label="Reigns" value={`${reigns.length}`} />
    <Tile icon={<Trophy size={14}/>} label="Champions" value={`${champions}`}/>
    {longest&&<Tile icon={<Timer size={14}/>} label="Longest reign" who={longest.reign.fighterId} value={`${longest.days} d`}/>}
    {mostDef&&mostDef.reign.defenses>0&&<Tile icon={<Shield size={14}/>} label="Most defenses" who={mostDef.reign.fighterId} value={`${mostDef.reign.defenses}`}/>}
    {mostReigns&&mostReigns[1]>1&&<Tile icon={<Crown size={14}/>} label="Most reigns" who={mostReigns[0]} value={`${mostReigns[1]}×`}/>}
   </div>
  </section>
  {rows.length>0&&<section className="panel tl-strip-panel"><div className="tl-strip-head"><b>Reign timeline</b><small>Oldest left · width is time held</small></div>
   <div className="tl-strip">{rows.map(r=>{const x=f(r.reign.fighterId);return <button key={`${r.reign.startFightId}-${r.n}`} className={`tl-seg ${r.current?'is-current':''} ${r.n%2?'odd':''}`} style={{flexGrow:Math.max(r.days,total*.012)}} onClick={()=>x&&onFighter(x.id)} title={`${x?.name??'Unknown'} · ${r.days} days · ${r.reign.defenses} defenses`}><span>{x?.name.split(' ').at(-1)}</span></button>;})}</div>
  </section>}
  <section className="panel table-panel"><div className="tl-section-head"><b>{BELT_NAMES[belt]} lineage</b><small>Newest first · select a champion to open their profile</small></div>
   {rows.length?<LineageTable world={world} reigns={reigns} onFighter={onFighter} label={`${BELT_NAMES[belt]} lineage`}/>:<p className="empty-msg">No one has held this title yet.</p>}
  </section>
  {(state.interimReigns?.length??0)>0&&<section className="panel table-panel"><div className="tl-section-head"><b>Interim title</b><small>Held while the champion was unavailable</small></div><LineageTable world={world} reigns={state.interimReigns!} onFighter={onFighter} label="Interim title lineage"/></section>}
  {preSplit.length>0&&<section className="panel table-panel"><div className="tl-section-head"><b>{BELT_NAMES.WORLD}</b><small>The single world title before NOVA and ONYX split</small></div><LineageTable world={world} reigns={preSplit} onFighter={onFighter} label="World Crown lineage"/></section>}
 </div>;
}
