/**
 * Broadcast commentary for the live fight: a short list of moments worth a line,
 * worked out once from the stored fight. Knockdowns, near submissions, a fighter
 * badly hurt or out of gas, one side taking over, the crowd reacting, the last
 * round. Everything else is left to the floating action captions.
 *
 * A moment is only shown once the replay reaches it, so nothing spoils the result.
 */
import type {Fight} from '../engine/types';
import type {Rivalry} from '../engine/voice';
import {pickLine} from '../engine/voice';
import type {Crowd} from '../engine/crowd';
import {momentumAt,type FlatBeat} from './fightFx';

export interface Moment {at:number;text:string;weight:number;}
export interface MomentInput {
 fight:Fight;nameA:string;nameB:string;beats:FlatBeat[];lengths:number[];
 rivalry:Rivalry|null;crowd:Crowd|null;
}
const sur=(n:string)=>n.split(' ').at(-1)||n;
/** Least simulated seconds between two ordinary lines. Knockdowns always get theirs. */
const MIN_GAP=70;

export function fightMoments({fight,nameA,nameB,beats,lengths,rivalry,crowd}:MomentInput):Moment[]{
 const A=sur(nameA),B=sur(nameB),name=(side:0|1)=>side===0?A:B;
 const c=fight.tag?null:crowd;const city=c?.venue.city??'the arena';
 const fav=c?.favourite?(c.favourite==='a'?A:B):null,booed=c?.booed?(c.booed==='a'?A:B):null;
 const local=c&&(c.local==='a'||c.local==='b')?(c.local==='a'?A:B):null;
 const title=!!(fight.titleFight||fight.kind==='pinnacle'||fight.kind==='unification'||fight.kind==='interim');
 const scheduled=fight.scheduledRounds||3;
 const out:Moment[]=[];
 const add=(at:number,weight:number,seed:string,list:string[])=>out.push({at,weight,text:pickLine(`${fight.id}|${seed}`,list)});
 const offsetOf=(r:number)=>lengths.slice(0,r).reduce((s,n)=>s+n,0);

 // The opening line, only when there is a story to tell.
 if(fight.tag)add(4,1,'open',[`${A} against ${B}. National pride, two fighters a side.`]);
 else if(local)add(4,1,'open',[`Live from ${city}, and this place is behind ${local} as one.`,`${local} is fighting at home. Listen to ${city}!`]);
 else if(booed)add(4,1,'open',[`${booed} is greeted with a chorus of boos here in ${city}.`,`Not much love for ${booed} in ${city} tonight.`]);
 else if(rivalry?.story)add(4,1,'open',[rivalry.story]);
 else if(fight.kind==='pinnacle')add(4,1,'open',['NOVA against ONYX. The whole year comes down to this.']);
 else if(title)add(4,1,'open',['Five rounds for the belt. Pace matters as much as power tonight.','Title fight. Let\'s see who handles the occasion.']);
 else if(fight.oddsA<.3||fight.oddsA>.7){const dog=fight.oddsA<.5?A:B;add(4,1,'open',[`Nobody gives ${dog} much of a chance. That makes ${dog} dangerous.`]);}

 // Round starts that matter: the last round, or someone clearly behind.
 for(let r=1;r<fight.rounds.length;r++){
  const sa=fight.rounds.slice(0,r).reduce((s,x)=>s+x.scoreA,0),sb=fight.rounds.slice(0,r).reduce((s,x)=>s+x.scoreB,0);
  const lead=sa>sb?A:sb>sa?B:null,trail=lead===A?B:A;
  if(r===scheduled-1)add(offsetOf(r)+3,1,`r${r}`,lead?[`Last round. ${trail} probably needs a finish. ${lead} just needs to survive.`,`Final five minutes. ${trail}'s corner is screaming: go get it!`]:['Final round, and it\'s anybody\'s fight on the cards.']);
  else if(lead&&Math.abs(sa-sb)>=2)add(offsetOf(r)+3,1,`r${r}`,[`${trail} is down on the cards and needs a big round.`]);
 }

 const hurtOnce=new Set<number>(),tiredOnce=new Set<number>();let lastRout:'a'|'b'|null=null;
 for(const fb of beats){
  for(const act of fb.beat.acts){
   const at=fb.offset+act.t,seed=`${fb.round}-${act.t}-${act.k}`;
   const hitter=name(act.by),hurt=name(act.by===0?1:0);
   if(act.c==='impact'){
    if(c&&hurt===fav)add(at,3,seed,[`${city} falls silent. Their fighter is in trouble!`,`Gasps all around the arena. ${hurt} needs to survive this.`]);
    else if(c&&hitter===fav)add(at,3,seed,[`The roof nearly comes off! ${city} is on its feet for ${hitter}!`,`Listen to this crowd! ${hitter} has them screaming!`]);
    else if(c&&hitter===booed)add(at,3,seed,[`The boos turn to gasps. ${hitter} just silenced them.`]);
    else if(act.k==='knockdown')add(at,3,seed,[`${hurt} is down! Can ${hurt} survive this?`,`Huge moment. ${hitter} can smell the finish.`,`${hurt} didn't see it coming!`]);
    else add(at,3,seed,[`${hurt} is wobbly. Hold on, tie up, survive.`,`That one landed flush. ${hurt} is hurt!`]);
   }else if(act.c==='sub'&&act.k.endsWith('-att')&&(act.p??0)>=.3){
    add(at,2,seed,[`That was close! ${hurt} has to be careful down there.`,`${hitter} nearly had it. Real danger for ${hurt}.`]);
   }
  }
  const end=fb.end;
  for(const side of [0,1] as const){
   const dmg=side===0?fb.beat.damageA:fb.beat.damageB,en=side===0?fb.beat.staminaA:fb.beat.staminaB,n=name(side);
   if(dmg>=60&&!hurtOnce.has(side)){hurtOnce.add(side);add(end,2,`hurt${side}`,[`${n} is bleeding badly. The doctor will be watching.`,`${n} is taking a beating. How much more can that body take?`]);}
   if(en<=22&&!tiredOnce.has(side)){tiredOnce.add(side);add(end,1,`tired${side}`,[`${n}'s hands are dropping. The tank is nearly empty.`,`${n} is exhausted. Cardio could decide this.`]);}
  }
  // One side taking over completely: said once per spell of dominance.
  const m=momentumAt(beats,end,nameA,nameB,fb.beat.damageA,fb.beat.damageB);
  if(m.tone==='rout'&&m.leader&&m.leader!==lastRout){
   const lead=m.leader==='a'?A:B,trail=m.leader==='a'?B:A;
   add(end,1,`rout${end}`,c&&lead===fav?[`${city} loves every second of this. ${lead} is feeding off the crowd.`]
    :c&&lead===booed?[`The boos are getting quieter. ${lead} is silencing ${city}.`]
    :[`This is one-sided. ${trail} needs something, anything.`,`${lead} is putting on a clinic.`,`It's all ${lead}. ${trail} can't find an answer.`]);
  }
  if(m.tone!=='rout')lastRout=null;else lastRout=m.leader;
 }
 // The final stretch of a fight that is still going.
 const last=fight.rounds.length-1;
 if(last===scheduled-1&&lengths[last]>=290)add(offsetOf(last)+lengths[last]-25,1,'close',['Final seconds! Empty the tank!','The crowd is on its feet for the final stretch!']);

 // Keep it sparse: big moments always, the rest only with room around them.
 out.sort((x,y)=>x.at-y.at);
 const kept:Moment[]=[];
 for(const m of out){
  const prev=kept.at(-1);
  if(!prev||m.at-prev.at>=MIN_GAP||(m.weight>=3&&m.at-prev.at>=12)){kept.push(m);continue;}
  if(m.weight>prev.weight&&m.at-prev.at<12)kept[kept.length-1]=m;
 }
 return kept;
}
