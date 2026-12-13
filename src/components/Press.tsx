import {Mic,Quote} from 'lucide-react';
import {Avatar} from './Avatar';
import {brandStyle} from './Bout';
import type {Fighter,World} from '../engine/types';
import type {PressQuote,Rivalry} from '../engine/voice';
import './press.css';

function QuoteCard({f,q,side,tone}:{f:Fighter;q:PressQuote;side:'a'|'b';tone?:'win'|'loss'}){
 return <figure className={`press-q press-${side} ${tone?`is-${tone}`:''}`} style={brandStyle(f)}>
  <span className="press-face" aria-hidden="true"><Avatar fighter={f} size={40}/></span>
  <blockquote><Quote size={14} aria-hidden="true"/>{q.text}</blockquote>
  <figcaption>{f.name}{tone&&<small>{tone==='win'?'Winner':'Defeated'}</small>}</figcaption>
 </figure>;
}

/** Press-conference lines before a big fight, with the rivalry badge when they have history. */
export function PreFightPress({a,b,press}:{a:Fighter;b:Fighter;press:{a:PressQuote;b:PressQuote;rivalry:Rivalry}}){
 const r=press.rivalry;
 return <section className="press" aria-label={`Press conference: ${a.name} and ${b.name}`}>
  <header className="press-head"><Mic size={14} aria-hidden="true"/><span>Press conference</span>{r.label&&<em className={`press-rival heat-${r.heat}`}>{r.label}{r.meetings>0&&` · ${r.winsA}-${r.winsB}${r.draws?`-${r.draws}`:''}`}</em>}</header>
  {r.story&&<p className="press-story">{r.story}</p>}
  <div className="press-pair"><QuoteCard f={a} q={press.a} side="a"/><QuoteCard f={b} q={press.b} side="b"/></div>
 </section>;
}

/** Post-fight interviews: the winner first, then the beaten fighter (both for a draw). */
export function PostFightPress({world,press,compact}:{world:World;press:{winner:PressQuote|null;loser:PressQuote|null;draw:PressQuote[]};compact?:boolean}){
 const f=(id:string)=>world.fighters.find(x=>x.id===id);
 const rows:{q:PressQuote;tone?:'win'|'loss'}[]=press.draw.length?press.draw.map(q=>({q})):[press.winner&&{q:press.winner,tone:'win' as const},press.loser&&{q:press.loser,tone:'loss' as const}].filter((x):x is {q:PressQuote;tone:'win'|'loss'}=>!!x);
 if(!rows.length)return null;
 return <section className={`press press-post ${compact?'is-compact':''}`} aria-label="Post-fight interviews">
  <header className="press-head"><Mic size={14} aria-hidden="true"/><span>Post-fight interviews</span></header>
  <div className="press-pair">{rows.map((r,i)=>{const x=f(r.q.fighterId);return x?<QuoteCard key={r.q.fighterId} f={x} q={r.q} side={i===0?'a':'b'} tone={r.tone}/>:null;})}</div>
 </section>;
}
