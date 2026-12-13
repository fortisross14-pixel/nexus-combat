import type {ExchangeBeat,Fight,FightAction} from '../engine/types';

/**
 * Visual read-outs for the live broadcast, derived only from the stored fight record
 * (timeline beats and their actions). Nothing here changes a result.
 */
export type BodyRegion='head'|'body'|'arms'|'legs';
export const BODY_REGIONS:readonly BodyRegion[]=['head','body','arms','legs'];
/** 0 fresh · 1 marked (yellow) · 2 hurt (amber) · 3 badly hurt (red) · 4 finished (critical). */
export type HurtLevel=0|1|2|3|4;
export const HURT_WORDS=['Fresh','Marked','Hurt','Badly hurt','Finished'] as const;
export const REGION_WORDS:Record<BodyRegion,string>={head:'Head',body:'Body',arms:'Arms',legs:'Legs'};

/** Where each striking action lands, as a share per region. */
const TARGET:Record<string,Partial<Record<BodyRegion,number>>>={
 cross:{head:1},hook:{head:1},uppercut:{head:1},overhand:{head:1},uppercut_clinch:{head:1},
 'head-kick':{head:1},'spinning-kick':{head:.8,body:.2},elbow:{head:1},'gnp-elbow':{head:1},
 'short-punch':{head:.7,body:.3},gnp:{head:.85,body:.15},knee:{head:.35,body:.65},
 'body-shot':{body:1},'body-kick':{body:1},'leg-kick':{legs:1},
 knockdown:{head:1},rocked:{head:1},ko:{head:1},tko:{head:1}
};
/** How heavy each action reads, used to split an exchange's damage between regions. */
const HEFT:Record<string,number>={'head-kick':2,'spinning-kick':2.2,overhand:1.4,hook:1.2,uppercut:1.2,knee:1.4,elbow:1.3,'gnp-elbow':1.3,knockdown:4,rocked:3,ko:5,tko:4};
/** Power shots worth a heavier visual hit (shake, blood). */
export const HEAVY=new Set(['head-kick','spinning-kick','overhand','hook','uppercut','knee','elbow','gnp-elbow','knockdown','rocked','ko','tko']);
const CHOKES=new Set(['rnc','guillotine','triangle','arm-triangle','body-triangle-choke']);
const ARM_LOCKS=new Set(['kimura','armbar','americana','omoplata']);
const subRegion=(name:string):BodyRegion=>ARM_LOCKS.has(name)?'arms':name==='heel-hook'?'legs':'head';
/** Thresholds for yellow, amber and red per region. Legs and arms take less raw damage, so their scale is shorter. */
const SCALE:Record<BodyRegion,[number,number,number]>={head:[9,22,40],body:[7,16,29],arms:[8,16,26],legs:[5,11,19]};

export const isHit=(a:FightAction)=>a.c==='strike'||a.c==='impact'||(a.c==='finish'&&a.k!=='tap');

/** One exchange flattened onto the whole fight's clock, with the damage each side took during it. */
export interface FlatBeat {round:number;offset:number;start:number;end:number;beat:ExchangeBeat;takenA:number;takenB:number;}
/** Every exchange of the fight on one clock. Damage carries over rounds at 92%, as in the engine. */
export function flattenBeats(fight:Fight,lengths:number[]):FlatBeat[]{
 const out:FlatBeat[]=[];let offset=0,carryA=0,carryB=0;
 fight.rounds.forEach((r,ri)=>{
  let prevA=carryA,prevB=carryB,prevEnd=0;
  for(const beat of r.timeline??[]){
   out.push({round:ri,offset,start:offset+prevEnd,end:offset+beat.elapsed,beat,takenA:Math.max(0,beat.damageA-prevA),takenB:Math.max(0,beat.damageB-prevB)});
   prevA=beat.damageA;prevB=beat.damageB;prevEnd=beat.elapsed;
  }
  carryA=prevA*.92;carryB=prevB*.92;offset+=lengths[ri]??300;
 });
 return out;
}

export interface DamageMap {points:Record<BodyRegion,number>;level:Record<BodyRegion,HurtLevel>;worst:BodyRegion;}
const emptyPoints=()=>({head:0,body:0,arms:0,legs:0});

/**
 * Damage per body region for each corner, up to `now` (seconds on the whole-fight clock).
 * Each exchange's engine damage is shared between the regions the opponent's landed blows
 * aimed at; submission attempts mark the limb or neck they attacked.
 */
export function damageMaps(beats:FlatBeat[],now:number,finished:boolean,fight:Fight):[DamageMap,DamageMap]{
 const pts=[emptyPoints(),emptyPoints()];
 let round=-1;
 for(const fb of beats){
  if(!finished&&fb.start>now)break;
  if(fb.round!==round){if(round>=0)for(const p of pts)for(const k of BODY_REGIONS)p[k]*=.92;round=fb.round;}
  // Fraction of an exchange that has played: keeps the map in step with the clock.
  const part=finished||fb.end<=now?1:Math.max(0,Math.min(1,(now-fb.start)/Math.max(1,fb.end-fb.start)));
  for(const side of [0,1] as const){
   const taken=(side===0?fb.takenA:fb.takenB)*part;
   const share=emptyPoints();let sum=0;
   for(const a of fb.beat.acts){
    if(a.by===side||!isHit(a))continue;
    const t=TARGET[a.k];if(!t)continue;
    const w=HEFT[a.k]??1;
    for(const k of BODY_REGIONS){const v=(t[k]??0)*w;share[k]+=v;sum+=v;}
   }
   if(sum===0){share.head=.6;share.body=.4;sum=1;}
   if(taken>0)for(const k of BODY_REGIONS)pts[side][k]+=taken*share[k]/sum;
   // Submission attempts by the opponent wear on the limb or neck they attacked.
   for(const a of fb.beat.acts){
    if(a.by===side||a.c!=='sub'||!a.k.endsWith('-att'))continue;
    if(!finished&&fb.offset+a.t>now)continue;
    const name=a.k.slice(0,-4);pts[side][subRegion(name)]+=CHOKES.has(name)?6:9;
   }
  }
 }
 const maps=pts.map(p=>{
  const level={} as Record<BodyRegion,HurtLevel>;let worst:BodyRegion='head',best=-1;
  for(const k of BODY_REGIONS){
   const [y,a,r]=SCALE[k];const v=p[k];
   level[k]=v>=r?3:v>=a?2:v>=y?1:0;
   const rel=v/r;if(rel>best){best=rel;worst=k;}
  }
  return {points:p,level,worst};
 }) as [DamageMap,DamageMap];
 if(finished&&['KO','TKO','SUB'].includes(fight.method)){
  const loser=loserSide(fight);
  if(loser!==null){
   const m=maps[loser==='a'?0:1];
   const region=fight.method==='SUB'?finishingSubRegion(fight,loser):'head';
   m.level[region]=4;m.worst=region;
  }
 }
 return maps;
}

/** The region the finishing submission attacked: the winner's last recorded attempt, or the neck. */
function finishingSubRegion(fight:Fight,loser:'a'|'b'):BodyRegion{
 const winnerIdx=loser==='a'?1:0;
 for(let r=fight.rounds.length-1;r>=0;r--){
  const acts=(fight.rounds[r].timeline??[]).flatMap(b=>b.acts);
  for(let i=acts.length-1;i>=0;i--){const a=acts[i];if(a.by===winnerIdx&&a.c==='sub'&&a.k.endsWith('-att'))return subRegion(a.k.slice(0,-4));}
 }
 return 'head';
}

export function winnerSide(fight:Fight):'a'|'b'|null{
 if(fight.tag)return fight.tag.winner?fight.tag.winner===fight.tag.a?'a':'b':null;
 return fight.winnerId===fight.fighterA?'a':fight.winnerId===fight.fighterB?'b':null;
}
export function loserSide(fight:Fight):'a'|'b'|null{const w=winnerSide(fight);return w===null?null:w==='a'?'b':'a';}

export interface Momentum {value:number;label:string;tone:'even'|'edge'|'control'|'rout';leader:'a'|'b'|null;}
/**
 * Who is winning the last ~80 seconds of fighting: damage dealt, knockdowns and clean
 * significant strikes. value runs from -1 (corner B dominant) to 1 (corner A dominant).
 */
export function momentumAt(beats:FlatBeat[],now:number,nameA:string,nameB:string,damageA:number,damageB:number):Momentum{
 const WINDOW=80;let outA=0,outB=0;
 for(const fb of beats){
  if(fb.start>now)break;
  if(fb.end<now-WINDOW)continue;
  const part=Math.max(0,Math.min(1,(now-fb.start)/Math.max(1,fb.end-fb.start)));
  outA+=fb.takenB*part;outB+=fb.takenA*part;
  for(const a of fb.beat.acts){
   if(fb.offset+a.t>now)continue;
   const w=a.k==='knockdown'?8:a.k==='rocked'?5:a.c==='strike'?.6:a.k==='takedown'||a.k==='throw'||a.k==='trip'?1.5:a.k==='mount'||a.k==='back-take'?2:a.c==='sub'&&a.k.endsWith('-att')?1.5:0;
   if(a.by===0)outA+=w;else outB+=w;
  }
 }
 const total=outA+outB;
 const value=total<1?0:(outA-outB)/(total+5);
 const leader=value>0?'a':value<0?'b':null;
 const lead=leader==='a'?nameA:nameB,trail=leader==='a'?nameB:nameA;
 const trailDamage=leader==='a'?damageB:damageA;
 const mag=Math.abs(value);
 // The wording rotates once a simulated minute so a long stretch doesn't read the same.
 const say=(tone:string,list:string[])=>list[hashText(`${nameA}|${nameB}|${tone}|${leader}|${Math.floor(now/60)}`)%list.length];
 if(total<2.5)return {value,label:say('feel',['Feeling each other out','Measuring distance','Nobody committing yet','Cautious start']),tone:'even',leader:null};
 if(mag<.18)return {value,label:say('even',['Even exchanges','Trading on equal terms','Nothing in it','Back and forth','Dead even']),tone:'even',leader:null};
 if(mag<.42)return {value,label:say('edge',[`${lead} edging it`,`${lead} landing first`,`${lead} slightly sharper`,`${lead} winning the exchanges`,`${lead} finding a rhythm`]),tone:'edge',leader};
 if(mag<.66)return {value,label:say('control',[`${lead} taking over`,`${lead} in control`,`${lead} dictating the pace`,`${lead} pulling away`,`${trail} under pressure`,`${trail} can't find an answer`]),tone:'control',leader};
 return {value,label:trailDamage>=50?say('ruin',[`${lead} is destroying ${trail}`,`${trail} is in survival mode`,`${lead} is battering ${trail}`,`${trail} needs a miracle`,`${lead}: a beating`]):say('rout',[`${lead}: one-way traffic`,`One-sided attack from ${lead}`,`${lead} is running riot`,`All ${lead} now`,`${trail} is just absorbing it`,`${lead} in total command`]),tone:'rout',leader};
}

/** A blood stain on the canvas, from a heavy blow or a knockdown. Coordinates in a 200 × 100 floor. */
export interface Stain {id:string;x:number;y:number;r:number;seed:number;fresh:boolean;}
export function hashText(text:string){let h=7;for(const ch of text)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h);}
/** Heavy blows bleed onto the canvas on the side of the fighter who took them. */
export function stainsAt(beats:FlatBeat[],now:number,finished:boolean):Stain[]{
 const out:Stain[]=[];
 for(const fb of beats){
  if(!finished&&fb.start>now)break;
  for(const a of fb.beat.acts){
   const at=fb.offset+a.t;
   if(!finished&&at>now)continue;
   if(!isHit(a))continue;
   const heavy=HEAVY.has(a.k);
   const seed=hashText(`${fb.round}-${a.t}-${a.k}-${a.by}`);
   const victimDamage=a.by===0?fb.beat.damageB:fb.beat.damageA;
   // Light blows only bleed once a fighter is cut up; heavy ones always can.
   if(!heavy&&!(victimDamage>38&&seed%4===0))continue;
   if(heavy&&a.c==='strike'&&(victimDamage<14||seed%3===0&&victimDamage<40))continue;
   const big=a.c==='impact'||a.c==='finish';
   const side=a.by===0?1:-1;
   out.push({id:`${seed}-${at}`,x:100+side*(18+seed%52),y:58+(seed>>3)%36,r:big?9+(seed%5):3+(seed%4)+(heavy?2:0),seed,fresh:!finished&&now-at<12});
  }
 }
 return out.slice(-40);
}

/** A splatter outline: a lumpy core with thin spikes and droplets thrown off it. */
export function splatPath(seed:number,r:number,cx:number,cy:number,wide=false){
 let s=seed||1;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
 const sx=wide?1.6:1.25,sy=wide?.75:.62;
 const lobes=10+Math.floor(rnd()*6);let d='';
 const pt=(ang:number,rad:number)=>`${(cx+Math.cos(ang)*rad*sx).toFixed(1)} ${(cy+Math.sin(ang)*rad*sy).toFixed(1)}`;
 for(let i=0;i<lobes;i++){
  const ang=i/lobes*Math.PI*2,next=(i+1)/lobes*Math.PI*2,mid=(ang+next)/2;
  const rad=r*(.62+rnd()*.3);
  d+=i===0?`M${pt(ang,rad)}`:`L${pt(ang,rad)}`;
  // Every few lobes a thin streak shoots out from the core.
  if(rnd()<.45){const len=r*(1.2+rnd()*.9);d+=`L${pt(mid-.05,rad*.95)}L${pt(mid,len)}L${pt(mid+.05,rad*.95)}`;}
  else d+=`Q${pt(mid,r*(.85+rnd()*.25))} ${pt(next,r*(.62+rnd()*.3))}`;
 }
 const drops:{x:number;y:number;r:number}[]=[];
 const n=(wide?10:3)+Math.floor(rnd()*4);
 for(let i=0;i<n;i++){const ang=rnd()*Math.PI*2,dist=r*(1.25+rnd()*1.4);drops.push({x:cx+Math.cos(ang)*dist*sx,y:cy+Math.sin(ang)*dist*sy,r:Math.max(.5,r*(.04+rnd()*.09))});}
 return {d:d+'Z',drops};
}
