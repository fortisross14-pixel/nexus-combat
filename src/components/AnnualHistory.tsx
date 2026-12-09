import {Avatar} from './Avatar';
import {beltState} from '../engine/belts';
import type {CrownReign,Fighter,TournamentKind,World} from '../engine/types';
import './annual-history.css';

const YEAR_DAYS=365.2425;
/** A point in time as fractional years: round r (1-based, 48 per year) starts (r-1)/48 into the year. */
const at=(year:number,round:number)=>year+Math.max(0,round-1)/48;

/** Days each fighter held a belt inside one calendar year. */
function daysInYear(w:World,reigns:CrownReign[],year:number){
 const now=at(w.year,Math.max(1,w.round));
 const days=new Map<string,number>();
 for(const r of reigns){
  const start=at(r.startYear,r.startRound),end=r.endYear!==undefined?at(r.endYear,r.endRound??1):now;
  const overlap=Math.min(end,year+1)-Math.max(start,year);
  if(overlap>0)days.set(r.fighterId,(days.get(r.fighterId)??0)+Math.round(overlap*YEAR_DAYS));
 }
 return days;
}
const top=(days:Map<string,number>)=>[...days].sort((a,b)=>b[1]-a[1])[0] as [string,number]|undefined;

type Cell={id:string;note:string}|null;
interface YearRow {year:number;nova:Cell;onyx:Cell;world:Cell;crucible:Cell;surge:Cell;pinnacle:Cell}

export function annualRows(w:World):YearRow[]{
 const years=new Set<number>([w.year]);
 for(const y of Object.keys(w.ledger))years.add(Number(y));
 for(const s of w.seasons)years.add(s.year);
 const brand=(b:'NOVA'|'ONYX',y:number):Cell=>{if(!w.crowns)return null;const state=beltState(w,b);const t=top(daysInYear(w,state.reigns,y));
  if(t&&t[1]>0)return {id:t[0],note:`${t[1]} day${t[1]===1?'':'s'}`};
  // The new year has barely started: show the reigning champion.
  return y===w.year&&state.championId?{id:state.championId,note:'Reigning'}:null;};
 const cup=(kinds:TournamentKind[],y:number):Cell=>{const t=w.tournaments.find(x=>kinds.includes(x.kind)&&x.year===y&&x.winnerId);return t?{id:t.winnerId!,note:t.kind==='OLYMPIAD'?'Olympiad':''}:null;};
 return [...years].sort((a,b)=>b-a).map(year=>{
  const worldTop=top(daysInYear(w,w.crown.reigns,year));
  const p=(w.pinnacle??[]).find(x=>x.year===year);
  return {year,nova:brand('NOVA',year),onyx:brand('ONYX',year),world:worldTop?{id:worldTop[0],note:`${worldTop[1]} days`}:null,
   crucible:cup(['CRUCIBLE','OLYMPIAD'],year),surge:cup(['SURGE'],year),pinnacle:p?{id:p.winnerId,note:p.winnerBrand??''}:null};
 }).filter(r=>r.nova||r.onyx||r.world||r.crucible||r.surge||r.pinnacle||r.year===w.year);
}

function Who({cell,world,onFighter,empty}:{cell:Cell;world:World;onFighter:(id:string)=>void;empty:string}){
 const f:Fighter|undefined=cell?world.fighters.find(x=>x.id===cell.id):undefined;
 if(!cell||!f)return <span className="ah-empty">{empty}</span>;
 return <button className="ah-who" onClick={()=>onFighter(f.id)}><Avatar fighter={f} size={34}/><span><b>{f.name}</b>{cell.note&&<small>{cell.note}</small>}</span></button>;
}

/** World History, year by year: who held each brand belt longest, and who won each big competition. */
export function AnnualHistory({world,onFighter}:{world:World;onFighter:(id:string)=>void}){
 const rows=annualRows(world);
 return <section className="panel ah">
  <div className="ah-head"><h2>Year by year</h2><p>Brand champion is whoever held the belt for the most days that year. The current year counts days so far.</p></div>
  <div className="table-wrap"><table className="ah-table">
   <thead><tr><th scope="col">Year</th><th scope="col" className="ah-nova">NOVA champion</th><th scope="col" className="ah-onyx">ONYX champion</th><th scope="col">Crucible</th><th scope="col">Surge</th><th scope="col">Pinnacle</th></tr></thead>
   <tbody>{rows.map(r=><tr key={r.year} className={r.year===world.year?'is-now':''}>
    <th scope="row">{r.year}{r.year===world.year&&<small>so far</small>}</th>
    {!r.nova&&!r.onyx&&r.world?<td colSpan={2} className="ah-world"><Who cell={r.world} world={world} onFighter={onFighter} empty=""/><small className="ah-tag">World Crown · before the split</small></td>:<>
     <td className="ah-nova"><Who cell={r.nova} world={world} onFighter={onFighter} empty="Vacant"/></td>
     <td className="ah-onyx"><Who cell={r.onyx} world={world} onFighter={onFighter} empty="Vacant"/></td></>}
    <td><Who cell={r.crucible} world={world} onFighter={onFighter} empty={r.year===world.year?'Not yet held':'—'}/></td>
    <td><Who cell={r.surge} world={world} onFighter={onFighter} empty={r.year===world.year?'Not yet held':'—'}/></td>
    <td><Who cell={r.pinnacle} world={world} onFighter={onFighter} empty={r.year===world.year?'December':'—'}/></td>
   </tr>)}</tbody>
  </table></div>
 </section>;
}
