import {useMemo} from 'react';
import {Avatar} from './Avatar';
import {Flag} from './Flag';
import {allTimeGreats,buildLegacyView,LEGACY_POINTS as P} from '../engine/legacy';
import type {World} from '../engine/types';
import './annual-history.css';

const n=(v:number)=>v?String(v):'–';

/** World History → Hall of Fame: the twenty greatest careers by legacy points. */
export function HallOfGreats({world,onFighter}:{world:World;onFighter:(id:string)=>void}){
 const greats=useMemo(()=>allTimeGreats(world,buildLegacyView(world)),[world]);
 const active=greats.filter(g=>g.legacy.fighter.status==='active').length;
 return <section className="panel ah hg">
  <div className="ah-head"><h2>All-time top 20</h2><p>{active} of the 20 are still active, highlighted in amber.</p></div>
  <div className="table-wrap"><table className="ah-table hg-table">
   <thead><tr><th scope="col">#</th><th scope="col">Fighter</th><th scope="col" className="hg-num">Legacy</th>
    <th scope="col" className="hg-num" title="Pinnacle Crowns">Pinnacle</th><th scope="col" className="hg-num" title="Olympiad gold medals">Olympiad</th><th scope="col" className="hg-num">Surge</th><th scope="col" className="hg-num">Crucible</th>
    <th scope="col" className="hg-num" title="World title reigns (NOVA, ONYX or the pre-split World Crown)">World titles</th><th scope="col" className="hg-num" title="World title defenses">Def.</th><th scope="col" className="hg-num" title="Days as world champion">Days champ</th>
    <th scope="col" className="hg-num" title="Continental belt reigns">Cont. belts</th><th scope="col" className="hg-num" title="Doubles Crown reigns">Doubles</th><th scope="col" className="hg-num">Record</th></tr></thead>
   <tbody>{greats.map((g,i)=>{const x=g.legacy,f=x.fighter,on=f.status==='active';
    return <tr key={f.id} className={on?'hg-active':''}>
     <td className="hg-rank">{i+1}</td>
     <td><button className="ah-who" onClick={()=>onFighter(f.id)}><Avatar fighter={f} size={38}/><span><b><Flag code={f.flag}/> {f.name}</b><small>{on?<em className="hg-live">Active</em>:'Retired'} · {g.from}–{on?'now':g.to} · {f.style}</small></span></button></td>
     <td className="hg-num hg-points"><b>{g.points}</b></td>
     <td className="hg-num hg-big">{n(x.pinnacles)}</td><td className="hg-num">{n(x.golds)}</td><td className="hg-num">{n(x.surges)}</td><td className="hg-num">{n(x.crucibles)}</td>
     <td className="hg-num">{n(x.reigns)}</td><td className="hg-num">{n(x.defenses)}</td><td className="hg-num">{x.titleDays?Math.round(x.titleDays):'–'}</td>
     <td className="hg-num">{n(x.beltReigns)}</td><td className="hg-num">{n(x.doubles)}</td>
     <td className="hg-num hg-rec">{x.wins}-{x.losses}-{x.draws}</td>
    </tr>;})}</tbody>
  </table></div>
  <details className="hg-key"><summary>How legacy points are counted</summary>
   <ul>
    <li><b>{P.pinnacle}</b> Pinnacle Crown (NOVA v ONYX unifier)</li>
    <li><b>{P.olympiad}</b> Olympiad gold · <b>{P.surge}</b> Surge · <b>{P.crucible}</b> Crucible</li>
    <li><b>{P.worldReign}</b> world title won · <b>{P.worldDefense}</b> per defense · <b>{P.worldDay}</b> per day as world champion (about 37 a year)</li>
    <li><b>{P.doubles}</b> Doubles Crown reign · <b>{P.beltReign}</b> continental belt · <b>{P.beltDefense}</b> per continental defense</li>
    <li>Every win: <b>{P.winS}</b> in an S Division, <b>{P.winII}</b> in a Division II, <b>{P.winContinental}</b> on the continental circuit, <b>+{P.finish}</b> for a finish</li>
   </ul>
  </details>
 </section>;
}
