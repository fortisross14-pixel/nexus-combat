/**
 * The analyst's voice in the live broadcast: a second line under the play-by-play
 * that reads the state of the fight (momentum, damage, gas tanks, scorecards,
 * stakes, rivalry) and says something about it. Only uses what has happened up
 * to `now`, never the result, so it cannot spoil the fight.
 */
import type {Fight,Fighter} from '../engine/types';
import type {Momentum} from './fightFx';
import type {Rivalry} from '../engine/voice';
import {pickLine} from '../engine/voice';
import type {Crowd} from '../engine/crowd';

export interface ColorState {
 fight:Fight;a:Fighter;b:Fighter;nameA:string;nameB:string;
 /** 0-based round on screen and seconds into it. */
 round:number;local:number;roundLength:number;scheduled:number;
 momentum:Momentum;damageA:number;damageB:number;energyA:number;energyB:number;
 /** Judges' points from completed rounds. */
 scoreA:number;scoreB:number;
 /** Most recent knockdown or rocked moment and how many seconds ago it happened. */
 impact?:{by:0|1;k:string;ago:number};
 /** Latest submission attempt in this round and how long ago. */
 subAttempt?:{by:0|1;ago:number};
 rivalry:Rivalry|null;
 /** Host city and how the arena feels about each corner. */
 crowd?:Crowd|null;
}
const sur=(n:string)=>n.split(' ').at(-1)||n;
const STRIKER=new Set(['Boxing','Kickboxing','Muay Thai','Karate','Taekwondo']);
const GRAPPLER=new Set(['Freestyle Wrestling','Greco-Roman Wrestling','Judo','Brazilian Jiu-Jitsu','Sambo','Sumo']);

/** Seconds each analyst line stays before the next one. */
export const COLOR_SEGMENT=40;

export function colorLine(s:ColorState):string{
 const seg=Math.floor(s.local/COLOR_SEGMENT);
 const seed=`${s.fight.id}|${s.round}|${seg}`;
 const p=(list:string[])=>pickLine(seed,list);
 const A=sur(s.nameA),B=sur(s.nameB);
 const finalRound=s.round===s.scheduled-1;
 const left=s.roundLength-s.local;
 const title=!!(s.fight.titleFight||s.fight.kind==='pinnacle'||s.fight.kind==='unification'||s.fight.kind==='interim');
 const champA=s.fight.rankBeforeA===0&&!s.fight.tag,champB=s.fight.rankBeforeB===0&&!s.fight.tag;
 const c=s.crowd&&!s.fight.tag?s.crowd:null;const city=c?.venue.city??'the arena';
 const fav=c?.favourite?(c.favourite==='a'?A:B):null,booed=c?.booed?(c.booed==='a'?A:B):null;
 const local=c?.local==='a'?A:c?.local==='b'?B:null;

 // 1. A big moment just happened.
 if(s.impact&&s.impact.ago<=COLOR_SEGMENT){
  const hitter=s.impact.by===0?A:B,hurt=s.impact.by===0?B:A;
  const hurtChamp=(s.impact.by===0?champB:champA)&&title;
  if(c&&s.impact.ago<=15&&pickLine(seed+'|cr',[0,1,2])>0){
   if(hurt===fav)return p([`${city} falls silent. Their fighter is in trouble!`,`You could hear a pin drop. The crowd's favourite is hurt!`,`Gasps all around the arena. ${hurt} needs to survive this.`]);
   if(hitter===fav)return p([`The roof nearly comes off! ${city} is on its feet for ${hitter}!`,`Listen to this crowd! ${hitter} has them screaming!`,`Pandemonium in ${city}!`]);
   if(hitter===booed)return p([`The boos turn to gasps. ${hitter} doesn't care what they think.`,`${hitter} just silenced the boos with one shot.`]);
  }
  if(s.impact.ago<=15)return s.impact.k==='knockdown'
   ?p([`${hurt} is down! Does ${hurt} have the legs to get through this?`,`Huge moment. ${hitter} has to pour it on now. Smell the finish.`,`${hurt} didn't see it coming. That's the danger of ${hitter}.`,...(hurtChamp?[`The champion is in serious trouble!`]:[])])
   :p([`${hurt}'s legs just did a little dance. ${hitter} knows it.`,`${hurt} is wobbly. Hold on, tie up, survive.`,`That one landed flush. ${hurt} needs to clear the head fast.`]);
  return p([`${hurt} is buying time, trying to recover from that.`,`Credit to ${hurt}, still in there after that shot.`,`${hitter} has to be careful not to punch themselves out chasing the finish.`,`That moment could swing the scorecards too.`]);
 }
 if(s.subAttempt&&s.subAttempt.ago<=20){
  const att=s.subAttempt.by===0?A:B,def=s.subAttempt.by===0?B:A;
  return p([`${def} has to be smart there. One wrong move and it's over.`,`${att} is hunting limbs. Scary on the mat.`,`That was a real threat. ${def}'s corner will have something to say about it.`]);
 }

 // 2. Bell to bell framing.
 if(s.local<COLOR_SEGMENT){
  if(s.round===0){
   if(s.fight.tag)return p([`${A} against ${B}. National pride, two fighters a side.`,'Tag teams. Watch for the switches; fresh legs change everything.']);
   const r=s.rivalry;
   if(c&&(local||booed)&&pickLine(seed+'|open',[0,1,2])>0){
    if(local&&c.local!=='both')return p([`Live from ${city}, and this place is behind ${local} as one.`,`${local} is fighting at home. Listen to ${city}!`,`Home crowd for ${local}. That's worth something when the legs get heavy.`]);
    if(booed)return p([`${booed} is greeted with a chorus of boos here in ${city}.`,`Not much love for ${booed} in ${city} tonight. Can that motivate?`]);
   }
   if(r&&r.meetings>=1&&r.story)return r.story;
   if(s.fight.kind==='pinnacle')return p(['NOVA against ONYX. The whole year comes down to this.','Champion versus champion. Only one of them walks out with the year.']);
   if(title)return p([`Five rounds for the belt. Pace matters as much as power tonight.`,`${champA?A:champB?B:A} has been here before. Does that experience show early?`,`Title fights change people. Let's see who handles the occasion.`]);
   const sa=s.a.style,sb=s.b.style;
   if(STRIKER.has(sa)&&GRAPPLER.has(sb))return p([`Classic clash: ${A} wants distance, ${B} wants to close it and drag this down.`,`${B} needs the takedown. ${A} needs those hips to stay heavy.`]);
   if(GRAPPLER.has(sa)&&STRIKER.has(sb))return p([`${B} wants a kickboxing match. ${A} wants a wrestling match. Whoever dictates wins.`,`Watch ${A}'s level changes. That's where this fight lives.`]);
   const odds=s.fight.oddsA;
   if(odds<.33||odds>.67){const dog=odds<.5?A:B,fav=odds<.5?B:A;return p([`${fav} is the heavy favourite. ${dog} has nothing to lose tonight.`,`Nobody gives ${dog} much of a chance. That makes ${dog} dangerous.`]);}
   return p(['Pretty even on paper. Early rounds should tell us plenty.','Both corners know the stakes. Let\'s see who blinks first.',`${s.a.mentality} against ${s.b.mentality}. Interesting mix of temperaments.`]);
  }
  const lead=s.scoreA>s.scoreB?A:s.scoreB>s.scoreA?B:null,trail=lead===A?B:A;
  if(finalRound){
   if(!lead)return p(['Final round, and it\'s anybody\'s fight on the cards.','It all comes down to these five minutes.']);
   return p([`Last round. ${trail} probably needs a finish. ${lead} just needs to survive.`,`${trail}'s corner will be screaming: you have to go get it!`,`${lead} is ahead. Don't get careless now.`]);
  }
  if(lead&&Math.abs(s.scoreA-s.scoreB)>=2)return p([`${trail} is down on the cards and needs a big round.`,`${lead} is building a lead. ${trail} has to change something.`]);
  return p([`Round ${s.round+1}. Corners have given their instructions. Who listened?`,'Fresh round, clean slate on the judges\' cards.',`Both fighters know that round could have gone either way.`]);
 }

 // 3. Closing seconds.
 if(left<=COLOR_SEGMENT&&finalRound)return p(['Final seconds! Empty the tank!','Ten seconds of courage now. Leave nothing behind.','The crowd is on its feet for the final stretch!']);

 // 4. Physical state.
 const hurt=s.damageA>=s.damageB?{n:A,d:s.damageA}:{n:B,d:s.damageB};
 const tired=s.energyA<=s.energyB?{n:A,e:s.energyA,o:s.energyB}:{n:B,e:s.energyB,o:s.energyA};
 // Alternate state-reading and story lines so the analyst doesn't just repeat the bar.
 if(seg%2===1&&!s.fight.tag){
  const story=storyLine(s,A,B,seed,title,champA,champB,c?{city,fav,booed,local}:null);
  if(story)return story;
 }
 if(hurt.d>=62)return p([`${hurt.n} is bleeding. The doctor will be watching closely.`,`${hurt.n} is taking a beating. How much more can that body take?`,`${hurt.n}'s face tells the whole story of this fight.`]);
 if(tired.e<=25||tired.o-tired.e>=28)return p([`${tired.n}'s hands are dropping. The tank is running low.`,`Look at ${tired.n} breathing. That pace is catching up.`,`${tired.n} is fading. Cardio is going to decide this.`]);
 const m=s.momentum;
 const lead=m.leader==='a'?A:B,trail=m.leader==='a'?B:A;
 if(c&&(m.tone==='rout'||m.tone==='control')&&seg%3===0){
  if(lead===fav)return p([`The crowd loves every second of this. ${lead} is feeding off ${city}.`,`Chants of "${lead}! ${lead}!" around the arena.`]);
  if(lead===booed)return p([`The boos are getting quieter. ${lead} is silencing ${city}.`,`${lead} is winning the fight and losing the crowd. Doesn't seem to bother them.`]);
 }
 if(c&&m.tone==='even'&&seg%4===3)return p(['The crowd is getting restless. They want someone to commit.',`${city} wants action. Somebody give it to them.`]);
 if(m.tone==='rout')return p([`This is one-sided. ${trail} needs something, anything.`,`${lead} is putting on a clinic.`,`If ${trail}'s corner has a plan B, now's the time.`,`It's all ${lead}. ${trail} can't find an answer.`]);
 if(m.tone==='control')return p([`${lead} is dictating where this fight happens.`,`${trail} keeps getting beaten to the punch.`,`${lead} has found the range. ${trail} must adjust.`]);
 if(m.tone==='edge')return p([`${lead} has a slight edge, but ${trail} is right there.`,`Small margins. ${lead} is landing that half-second earlier.`,`${trail} needs to be busier. The judges like volume.`]);
 return p(['Nothing separates them. Great fight so far.','Neither fighter wants to commit first.','A real chess match. One mistake will decide it.','Tremendous back-and-forth action.']);
}

/** Background colour: stakes, records, styles, temperament. Nothing that depends on the result. */
function storyLine(s:ColorState,A:string,B:string,seed:string,title:boolean,champA:boolean,champB:boolean,c:{city:string;fav:string|null;booed:string|null;local:string|null}|null):string|null{
 const lines:string[]=[];
 if(c?.local)lines.push(`${c.city} is roaring for ${c.local}. Every landed shot gets a cheer.`,`${c.local} must feel the whole country in that corner.`);
 if(c?.fav&&!c.local)lines.push(`You can hear the "${c.fav}" chants from here. The crowd has picked a side.`);
 if(c?.booed)lines.push(`Every time ${c.booed} lands, the boos get louder.`,`${c.booed} is the villain in ${c.city} tonight, and seems to enjoy it.`);
 const r=s.rivalry;
 if(r&&r.meetings>=2)lines.push(`${r.meetings} fights between them before tonight. They know every habit.`);
 if(r&&r.meetings===1&&r.lastWinner){const w=r.lastWinner===s.a.id?A:B,l=w===A?B:A;lines.push(`${l} lost the first one. You can see the extra edge tonight.`,`${w} won last time. Does ${l} have the answer now?`);}
 if(title&&(champA||champB)){const c=champA?A:B,x=champA?B:A;lines.push(`${c} has been here before. Can ${x} handle the bright lights?`,`${x} is fighting for the belt. ${c} is fighting for a legacy.`);}
 for(const [f,n] of [[s.a,A],[s.b,B]] as const){
  if(f.mentality==='Crazy')lines.push(`${n} fights like the cage is on fire. Reckless, but dangerous.`);
  if(f.mentality==='Cold')lines.push(`${n} hasn't shown one emotion all night. Ice in the veins.`);
  if(f.mentality==='Bold')lines.push(`${n} keeps walking forward no matter what comes back.`);
  if(f.mentality==='Strategist')lines.push(`${n} is reading patterns. Expect adjustments later in the fight.`);
  if(f.mentality==='Conservative')lines.push(`${n} is picking shots carefully. Never overcommits.`);
  if(f.nickname)lines.push(`They don't call ${n} “${f.nickname}” for nothing.`);
 }
 if(s.a.country===s.b.country)lines.push(`Two ${s.a.country} fighters. National bragging rights on the line.`);
 if(s.fight.kind==='eliminator')lines.push('Remember, the winner gets the next title shot.');
 if(s.fight.tournamentStage)lines.push(`${s.fight.tournamentStage} of ${s.fight.eventName||'the tournament'}. No second chances.`);
 return lines.length?pickLine(seed+'|story',lines):null;
}
