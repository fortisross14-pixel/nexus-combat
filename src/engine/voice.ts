/**
 * Fighter voices: rivalries, press-conference lines before big fights and
 * post-fight interviews after them. Pure text built from the world and the
 * stored fight record. Nothing here touches the simulation or its random
 * stream; every choice is a stable hash of names and ids, so the same bout
 * always gets the same words.
 */
import type {BeltId,BoutKind,Division,Fight,Fighter,LedgerEntry,Mentality,World} from './types';
import {LF,fighterLedger} from './archive';
import {brandOf} from './constants';
import {ageOf} from './career';
import {crowdFor,venueOf,type Crowd,type Venue} from './crowd';

export function voiceHash(text:string){let h=2166136261;for(const ch of text){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
export function pickLine<T>(seed:string,list:readonly T[]):T{return list[voiceHash(seed)%list.length];}
const last=(f:Fighter)=>f.name.split(' ').at(-1)||f.name;

/* ───────────── Rivalries ───────────── */

export interface Rivalry {
 meetings:number;winsA:number;winsB:number;draws:number;
 /** Winner of the most recent meeting (null for a draw or no meetings). */
 lastWinner:string|null;lastWasDraw:boolean;titleFights:number;finishes:number;
 /** Short badge: "Rematch", "Rubber match", "Bitter rivals"… null when they have never met. */
 label:string|null;
 /** One line that sums the history up, neutral. */
 story:string|null;
 /** 0 none · 1 rematch · 2 real rivalry · 3 blood feud. */
 heat:number;
}
/** Head-to-head history of two fighters. With `beforeId`, only meetings older than that fight count. */
export function rivalryOf(w:World,a:Fighter,b:Fighter,beforeId?:string):Rivalry{
 let list:LedgerEntry[]=fighterLedger(w,a.id).filter(e=>!e.tag&&(e.a===b.id||e.b===b.id));
 if(beforeId){const i=list.findIndex(e=>e.i===beforeId);list=i>=0?list.slice(i+1):list.filter(e=>e.i!==beforeId);}
 // fighterLedger is newest first.
 const winsA=list.filter(e=>e.w===a.id).length,winsB=list.filter(e=>e.w===b.id).length,draws=list.length-winsA-winsB;
 const titleFights=list.filter(e=>!!e.bt||(e.f&(LF.TITLE|LF.PINNACLE))!==0).length;
 const finishes=list.filter(e=>e.m==='KO'||e.m==='TKO'||e.m==='SUB').length;
 const latest=list[0];
 const meetings=list.length;
 const r:Rivalry={meetings,winsA,winsB,draws,lastWinner:latest?.w??null,lastWasDraw:!!latest&&!latest.w,titleFights,finishes,label:null,story:null,heat:0};
 if(!meetings)return r;
 const lead=winsA===winsB?null:winsA>winsB?a:b,trail=lead===a?b:a;
 const score=`${Math.max(winsA,winsB)}-${Math.min(winsA,winsB)}`;
 if(meetings===1){
  r.heat=1;
  if(r.lastWasDraw){r.label='Unfinished business';r.story=`Their first fight ended in a draw. Nobody got closure.`;}
  else{const w1=latest.w===a.id?a:b,l1=w1===a?b:a;r.label='Rematch';r.story=`${last(w1)} won the first meeting${latest.m==='KO'||latest.m==='TKO'?' by knockout':latest.m==='SUB'?' by submission':' on the cards'} in ${latest.y}. ${last(l1)} has waited for this.`;}
 }else if(meetings===2){
  r.heat=2;
  if(winsA===winsB){r.label='Rubber match';r.story=`One win each. Tonight decides who owns this rivalry.`;}
  else if(lead&&Math.max(winsA,winsB)===2){r.label='Trilogy';r.story=`${last(lead)} is 2-0 in the series. ${last(trail)} has one more chance to change the story.`;}
  else{r.label='Trilogy';r.story=`They have met twice${draws?' with a draw between them':''}. The third chapter starts tonight.`;}
 }else{
  r.heat=Math.abs(winsA-winsB)<=1||titleFights>=2?3:2;
  if(r.heat===3){r.label=titleFights>=2?'Blood feud':'Bitter rivals';r.story=lead?`Meeting number ${meetings + 1}. ${last(lead)} leads ${score}, and none of it has been friendly.`:`Meeting number ${meetings + 1}, and the series is level. These two cannot stay apart.`;}
  else{r.label='Lopsided rivalry';r.story=`${last(lead!)} leads the series ${score}. ${last(trail)} keeps coming back for more.`;}
 }
 return r;
}

/* ───────────── What is at stake ───────────── */

export interface BoutStakes {kind?:BoutKind;titleFight?:boolean;belt?:BeltId;division:Division|string;eventName?:string;tournamentStage?:string;supremacy?:boolean;tagTitle?:boolean;}
const stakesOfFight=(f:Fight):BoutStakes=>({kind:f.kind,titleFight:f.titleFight,belt:f.belt,division:f.division,eventName:f.eventName,tournamentStage:f.tournamentStage,supremacy:f.tournamentId?.startsWith('supremacy-')});
/** Fights big enough for a press conference and a post-fight interview. */
export function isMarquee(s:BoutStakes,rivalry?:Rivalry){
 return !!(s.titleFight||s.kind||s.tournamentStage==='Final'||s.tournamentStage==='Semifinal'||(rivalry&&rivalry.heat>=2));
}
const beltName=(s:BoutStakes)=>s.belt==='NOVA'||s.belt==='ONYX'?`${s.belt} title`:s.belt&&s.belt!=='WORLD'?`${s.belt.charAt(0)}${s.belt.slice(1).toLowerCase()} belt`:'World Crown';

/* ───────────── Line pools ─────────────
   Tokens: {opp} opponent's surname · {me} own surname · {nick} own nickname · {belt} · {brand}
   {other} the rival brand · {country} · {n} a number · {event} · {method} */
type Pool=Partial<Record<Mentality|'any',readonly string[]>>;

const PRE:Record<string,Pool>={
 revenge:{
  any:['I have watched that loss to {opp} every night. Tonight I delete it.','{opp} beat me once. That was a version of me that no longer exists.','Some fights are business. This one is personal.'],
  Bold:['I let {opp} have one. That was charity. The charity is closed.','Last time was a fluke and everybody knows it. Tonight the world sees the truth.'],
  Crazy:['I still dream about that fight. In the dream, {opp} doesn\'t get up.','{opp} woke something up in me last time. Bad idea.'],
  Cold:['I lost. I studied. I fixed it. Nothing more to say.','Last time {opp} won. Last time is over.'],
  Conservative:['{opp} earned that win. I respect it. I just don\'t intend to let it happen twice.'],
  Strategist:['I know exactly where I lost that fight. Round by round. It won\'t repeat.','{opp} showed me everything last time. That was a mistake.']},
 beatBefore:{
  any:['I beat {opp} before. I can do it again, only faster.','Nothing has changed since the last time. Same result, same ending.','{opp} is asking a question I have already answered.'],
  Bold:['I own {opp}. I just came to collect again.','{opp} must have liked the view from the canvas.'],
  Crazy:['{opp} wants more? Fine. I always have more.'],
  Cold:['I won once. The method is still there.'],
  Conservative:['{opp} will be better this time. I have to be better too.'],
  Strategist:['{opp} will adjust. I already know which adjustments.']},
 rubber:{
  any:['One each. Tonight there is no third excuse.','After tonight there is no debate. One of us owns this.','This is the fight people will talk about when we are both retired.'],
  Bold:['One each? Tonight it is two to one, and I\'m done with {opp} forever.'],
  Cold:['One each. This settles it.'],
  Strategist:['Two fights, two lessons. I learned more from both.']},
 feud:{
  any:['We know each other too well. Tonight is about who wants it more.','{opp} and I will be linked forever. I just want to be the one on top of that story.','I\'m tired of seeing {opp}\'s face. Let\'s finish this for good.'],
  Bold:['They keep booking {opp} against me because nobody else gives the fans a show.'],
  Crazy:['I think about {opp} more than my own family. That\'s not healthy. Tonight it ends.']},
 unfinished:{
  any:['A draw is nobody\'s result. Tonight somebody leaves with it.','We left the job half done. Not tonight.'],
  Cold:['No judges this time. I finish it.']},
 pinnacle:{
  any:['{brand} against {other}. This is the night the whole world picks a side.','I carry {brand} on my back tonight. I don\'t intend to drop it.','The winner takes the year. I\'ve been waiting all my life for that sentence.'],
  Bold:['{other} has had a good run of talking. Tonight {brand} answers.','Tell {other} to bring a stretcher. They\'ll need it for their champion.'],
  Crazy:['{brand} versus {other}? Forget the brands. It\'s me versus everyone.'],
  Cold:['One night. One fight. One champion of the year.'],
  Conservative:['I fight for every {brand} fighter who trained this year. I won\'t let them down.'],
  Strategist:['{other} fights a different rhythm. I spent two months on that rhythm.']},
 champion:{
  any:['This belt is not on loan. {opp} came to the wrong house.','Everybody wants the {belt}. Nobody wants what comes with it: me.','Champions don\'t talk about pressure. Pressure is for the challenger.'],
  Bold:['{opp} is a good fighter. Good isn\'t enough to take what\'s mine.','I\'ve already picked the spot on the wall for {opp}\'s gloves.'],
  Crazy:['They keep sending people for my belt. I keep sending them home.'],
  Cold:['Another defence. Another name. Same result.'],
  Conservative:['I treat every defence like my first title fight. That\'s why I\'m still champion.'],
  Strategist:['I have a plan for {opp}. I also have a plan for when that plan fails.']},
 challenger:{
  any:['That {belt} is coming home with me. I\'ve already made space for it.','I didn\'t climb all those rankings to admire the champion.','Every fighter says this is their moment. Mine actually is.'],
  Bold:['{opp} has been keeping my belt warm. Thank you. I\'ll take it from here.','The champion\'s era ends tonight. Write it down.'],
  Crazy:['I don\'t care how long {opp} has held it. I want it. I take it.'],
  Cold:['{opp} is champion today. That\'s today.'],
  Conservative:['{opp} is a great champion. Great champions lose sometimes too.'],
  Strategist:['I\'ve watched every defence {opp} made. There\'s a gap. I found it.']},
 vacant:{
  any:['That belt has no owner. By the end of the night it will have a name: mine.','Nobody holds the {belt} right now. I intend to fix that.','First name on the new chapter. That\'s what I\'m fighting for.'],
  Bold:['They made a belt with my name missing. Tonight I write it on.'],
  Cold:['Vacant title. Not for long.'],
  Strategist:['No champion means no favourite. Only preparation decides this one.']},
 eliminator:{
  any:['Win tonight, and the title shot is mine. That\'s all I see.','{opp} stands between me and the belt. That\'s an uncomfortable place to stand.'],
  Bold:['After I finish {opp}, the champion should start sleeping badly.'],
  Cold:['Eliminator. The name says what happens to {opp}.']},
 contract:{
  any:['A guaranteed title shot is on the line. I\'d walk through a wall for that.','I\'m not here for the bonus. I\'m here for the contract.']},
 final:{
  any:['One more win and my name goes on that trophy for good.','I didn\'t come through the whole bracket to lose in the final.','Everybody left in this tournament is dangerous. Only one is still standing tomorrow.']},
 supremacy:{
  any:['I\'m here for my continent. Every point matters.','Champion against champion. No soft nights at the Pinnacle.']},
 underdog:{
  any:['Everybody already gave {opp} the win. Good. Less pressure for me.','I like being the underdog. Underdogs bite.','The numbers say I lose. The numbers don\'t fight.'],
  Bold:['They wrote me off. I\'ll be signing autographs on their predictions.'],
  Crazy:['Nobody thinks I can win. Nobody knows what I do at 3 a.m. in the gym.'],
  Cold:['Odds are opinions. Opinions don\'t throw punches.'],
  Conservative:['I know I\'m the underdog. I\'ve prepared like one.'],
  Strategist:['They see the averages. I see the one fight in five that I win. I trained for that one.']},
 favourite:{
  any:['I respect {opp}. I just don\'t see how this goes the distance.','I\'m the favourite for a reason. I intend to show the reason.'],
  Bold:['{opp} is a stepping stone. I\'ll be careful not to trip on it.','I\'ll be home before the main card is over.'],
  Crazy:['I hope {opp} brings something interesting. I get bored easily.'],
  Cold:['On paper it\'s mine. Paper is where it starts.'],
  Conservative:['Being the favourite means nothing once the cage door closes.'],
  Strategist:['On paper I should win. Paper doesn\'t block takedowns, so I prepared anyway.']},
 hotStreak:{
  any:['{n} in a row. I\'m not planning to stop counting.','Momentum is a real thing. I\'ve got {n} wins of it.'],
  Bold:['{n} straight. Who\'s next? Oh, right. {opp}.'],
  Cold:['{n} wins. Next is {opp}.']},
 coldStreak:{
  any:['People say I\'m finished. I hear them. I don\'t agree.','Losing hurts. It also teaches. I\'ve been to school.','Write me off. I enjoy reading the corrections.'],
  Crazy:['A few losses made me angry. Angry is good for me.'],
  Cold:['The streak ends tonight.']},
 veteran:{
  any:['I was fighting at this level when {opp} was in school.','The young lions always come. I\'m still the one guarding the door.','Experience isn\'t something you can train in a camp.'],
  Bold:['Old? Tell that to my last opponent.']},
 youngster:{
  any:['The old guard has had its time. This is the new era.','I\'m young and hungry. That\'s a dangerous combination for {opp}.'],
  Bold:['{opp} is a great name. Great names look good on my record.']},
 compatriot:{
  any:['We come from the same place. Only one of us gets to be {country}\'s number one.','Bragging rights back home are on the line. I don\'t intend to lose them.']},
 strikerVsGrappler:{
  any:['{opp} wants to hug me. I want to hit {opp}. We\'ll see who gets what they want.','Stand with me if you dare. I doubt {opp} does.']},
 grapplerVsStriker:{
  any:['{opp} hits hard. Hard to hit hard from flat on your back.','Every fight ends up on the ground eventually. Mine end there early.']},
 homeCrowd:{
  any:['{city}, I need you loud tonight. This is my house.','Fighting at home is the dream. I won\'t waste it.','My whole family is in that arena. {opp} picked the wrong city.'],
  Bold:['{city} is mine. {opp} is just visiting.'],
  Cold:['Home crowd. Same job.'],
  Conservative:['I\'m honoured to fight in front of my people. I\'ll give them everything.'],
  Crazy:['{city} is going to explode. I might too.']},
 awayCrowd:{
  any:['I love fighting in {city}. Nothing sounds better than a silent arena.','Their crowd, my fight. I\'ve been booed before.','{opp} has the fans. I have the plan.'],
  Bold:['I\'ll make {city} cheer for me by the third round.','Tell {city} to save their voices. They\'ll need them to cry.'],
  Cold:['Crowds don\'t fight.']},
 unpopular:{
  any:['The public think {opp} is the best. I\'m going to show them they\'re wrong.','Nobody chants my name. After tonight they will.','I don\'t need the fans to like me. I need them to remember me.'],
  Bold:['Boo me all you want. You\'ll be booing a winner.'],
  Crazy:['Let them hate. Hate makes me hungry.'],
  Cold:['Popularity is not a skill.'],
  Strategist:['{opp} sells tickets. I win fights. Different jobs.']},
 popular:{
  any:['The fans have been with me all the way. I won\'t let them down.','I feel the love everywhere I go. Tonight I pay it back.','The people know who the real star is.'],
  Bold:['{opp} wishes the crowd cared this much about them.'],
  Conservative:['The support means the world. I just want to give them a great fight.']},
 villain:{
  any:['Boo me. I feed on it.','I know they hate me. That\'s fine. They still buy tickets to watch me.','Every boo is fuel.'],
  Cold:['They don\'t have to like me.']},
 generic:{
  any:['I came to fight. The talking is for everybody else.','{opp} is tough. I\'m tougher on the night.','Tonight I show everyone why I\'m on this card.','I feel strong, I feel sharp. Let\'s go.'],
  Bold:['{opp} picked the wrong night and the wrong opponent.','I\'ll finish it. Pick a round, any round.','They call me {nick}. {opp} is about to find out why.'],
  Crazy:['I don\'t have a plan. That\'s what scares people.','Blood, sweat, whatever. I just want the chaos.','{opp} better hope I\'m in a good mood.'],
  Cold:['Nothing to say. I\'ll show it.','Same preparation. Same focus.','I don\'t think about {opp}. I think about my work.'],
  Conservative:['{opp} deserves respect. I\'ll give it, and then I\'ll try to win.','A good camp. Healthy. Ready. That\'s all I can ask.'],
  Strategist:['I know what {opp} wants to do. That\'s the first step to stopping it.','Fights are chess with consequences. I\'m three moves ahead.']}
};

const WIN:Record<string,Pool>={
 newChamp:{
  any:['Nobody can ever take this night away from me. Champion!','I told you. I told everybody. Look at this belt!','Every early morning, every sacrifice. It was for this.'],
  Bold:['I said it at the press conference. Champion. Who\'s next?','New era. New king. Get used to it.'],
  Crazy:['I don\'t even know what I\'m saying. I\'m CHAMPION!'],
  Cold:['I came for the belt. I have it. Now I keep it.'],
  Conservative:['I want to thank {opp}. You can\'t become champion without a great champion in front of you.'],
  Strategist:['Everything we drilled in camp showed up tonight. This belt belongs to my whole team.']},
 defense:{
  any:['Still champion. Get in line if you want it.','Same belt, same owner. Next.','They keep coming and I keep answering.'],
  Bold:['Was there ever any doubt? Bring me someone who can take it.'],
  Cold:['Defence done. Back to the gym tomorrow.'],
  Conservative:['{opp} pushed me. That\'s why I respect this belt so much.']},
 pinnacle:{
  any:['{brand} runs this year! The whole year is ours!','Champion of champions. I\'ll say it again: champion of champions.'],
  Bold:['{other}, you can go back to the shadows now.'],
  Cold:['{brand} wins the year. As planned.']},
 revenge:{
  any:['That one has been eating me alive. Tonight it\'s finally gone.','Now we\'re even, {opp}. Actually no: now I\'m ahead.','Revenge tastes exactly how I imagined.'],
  Cold:['Debt paid.'],
  Conservative:['I finally beat {opp}. That means more than any belt.']},
 rivalryLead:{
  any:['That\'s settled. I own this rivalry.','{opp} pushed me again. And I won again.'],
  Bold:['I\'m starting to feel bad for {opp}. Starting.']},
 homeWin:{
  any:['{city}, this one is for you! I told you I\'d do it!','I won in front of my own people. Nothing will ever feel better.','Listen to them! That\'s {country}!'],
  Cold:['Home. Win. Thank you, {city}.']},
 awayWin:{
  any:['Listen to that silence. I love it.','{city} wanted {opp}. {city} got me.','I came to their house and took the win home.']},
 provedWrong:{
  any:['You booed me all night. Who are you booing now?','Everybody wanted {opp} to win. I don\'t care. I\'m the one standing here.','Now tell me I\'m not the best.'],
  Conservative:['I know I\'m not the favourite of the fans. Maybe tonight I earned a few.']},
 upset:{
  any:['Nobody believed in me. I believed in me. That was enough.','Throw the predictions in the bin!','Underdog? Not anymore.'],
  Bold:['Who was the favourite again? I forget.'],
  Crazy:['I SAID IT! I SAID I\'D DO IT!'],
  Cold:['The odds were wrong. That\'s all.']},
 final:{
  any:['I came through the whole bracket. The trophy is mine.','Night after night, fight after fight. I\'m the last one standing.']},
 eliminator:{
  any:['Champion, I\'m coming. Don\'t get comfortable.','Title shot earned. I\'ll see the champion very soon.']},
 ko:{
  any:['I felt it land and I knew. Lights out.','That\'s what happens when you stand in front of me.','I trained that shot ten thousand times. It only needed one.'],
  Bold:['I told you it wouldn\'t go the distance.'],
  Crazy:['BOOM! Did you see that?']},
 sub:{
  any:['Once I had the grip, it was over.','Everybody saw the hands. Nobody watched the legs.','I gave {opp} the choice: tap or sleep.'],
  Cold:['Position, then submission. Simple.']},
 decision:{
  any:['{opp} was tough, really tough. I had to dig deep.','Not the finish I wanted, but a win is a win.','Fifteen hard minutes. I\'ll take every one of them.'],
  Strategist:['Round by round, exactly as planned.']},
 close:{
  any:['Close fight, I know. I felt I did enough.','Rematch? I\'d give {opp} one. It was that close.'],
  Bold:['Close? I won every round that mattered.']}
};

const LOSE:Record<string,Pool>={
 lostTitle:{
  any:['It hurts to lose the belt. I\'ll be back for it.','{opp} took my belt. I\'ll be the one who takes it back.','I\'m not finished. Not even close.'],
  Bold:['Enjoy it, {opp}. Keep it shiny for me.'],
  Cold:['I lost it. I\'ll win it back.'],
  Conservative:['{opp} was better tonight. That\'s the sport.']},
 close:{
  any:['I thought I won that. The judges disagreed.','Give me the rematch. Everyone saw how close that was.'],
  Bold:['Robbery. Plain robbery. I want that rematch now.'],
  Crazy:['The judges must have been watching another fight!'],
  Cold:['Close fights are on me for leaving them close.'],
  Strategist:['I lost the second round tactically. That cost me the fight.']},
 stopped:{
  any:['I got caught. It happens. It won\'t happen again.','I don\'t remember much. I\'ll watch it back and learn.','Tonight wasn\'t my night. I\'ll be back.'],
  Bold:['A lucky shot. I want {opp} again.'],
  Cold:['I made a mistake. I paid for it.'],
  Conservative:['Credit to {opp}. That was a perfect finish.']},
 homeLoss:{
  any:['Sorry, {city}. You deserved a win tonight.','I let my people down. I\'ll make it right.'],
  Cold:['I lost at home. That stays with me.']},
 rivalry:{
  any:['This isn\'t over, {opp}. We\'ll meet again.','One more time. I want {opp} one more time.']},
 veteran:{
  any:['Maybe my body is telling me something. I need time to think.','I\'ll sit down with my family and talk about the future.']},
 generic:{
  any:['{opp} was the better fighter tonight. I\'ll get back to work.','Every loss teaches you something. This one teaches me a lot.'],
  Bold:['I\'ll be back louder than ever.'],
  Crazy:['I\'m not done. I\'m never done.'],
  Cold:['No excuses.']}
};

const DRAW_LINES:Pool={
 any:['A draw feels like a loss. I want to go again.','Neither of us deserved to lose. Run it back.','Nobody wins tonight. That\'s the worst result.'],
 Bold:['I clearly won that. Book the rematch.'],
 Cold:['Unfinished. We finish it next time.']
};

function fill(text:string,me:Fighter,opp:Fighter,extra:Record<string,string|number>={}){
 return text.replace(/\{(\w+)\}/g,(_m,k:string)=>{
  if(k==='opp')return last(opp);if(k==='city')return String(extra.city??'this city');if(k==='me')return last(me);if(k==='nick')return me.nickname?`“${me.nickname}”`:last(me);if(k==='country')return me.country;
  const v=extra[k];return v===undefined?'':String(v);
 });
}
function say(pools:Record<string,Pool>|Pool,topic:string|null,me:Fighter,opp:Fighter,seed:string,extra:Record<string,string|number>={},avoid?:string):string{
 const pool=(topic?(pools as Record<string,Pool>)[topic]:pools as Pool)??{};
 const list=[...(pool[me.mentality]??[]),...(pool[me.mentality]??[]),...(pool.any??[])];
 if(!list.length)return '';
 // Never let the second speaker repeat the first one's words.
 const start=voiceHash(`${seed}|${me.id}|${topic}`)%list.length;
 for(let i=0;i<list.length;i++){const text=fill(list[(start+i)%list.length],me,opp,extra);if(text!==avoid)return text;}
 return pools===PRE&&topic!=='generic'?say(PRE,'generic',me,opp,seed+'|g',extra,avoid):fill(list[start],me,opp,extra);
}

const STRIKER=new Set(['Boxing','Kickboxing','Muay Thai','Karate','Taekwondo']);
const GRAPPLER=new Set(['Freestyle Wrestling','Greco-Roman Wrestling','Judo','Brazilian Jiu-Jitsu','Sambo','Sumo']);

export interface PressQuote {fighterId:string;text:string;topic:string;}
/** One press-conference line each, before a big fight. `chanceA` is A's forecast win chance when known. */
export function preFightPress(w:World,a:Fighter,b:Fighter,s:BoutStakes,chanceA?:number|null,venue?:Venue):{a:PressQuote;b:PressQuote;rivalry:Rivalry;crowd:Crowd}{
 const rivalry=rivalryOf(w,a,b);
 const crowd=crowdFor(venue??venueOf(w.year,w.round+1,s.eventName,s.division),a,b);
 const seed=`${w.year}-${w.round}-${a.id}-${b.id}`;
 const one=(me:Fighter,opp:Fighter,chance:number|null|undefined,avoid?:string):PressQuote=>{
  const brand=brandOf(me.division)??(me.division.startsWith('NOVA')?'NOVA':'ONYX');
  const extra={belt:beltName(s),brand,other:brand==='NOVA'?'ONYX':'NOVA',n:me.record.streak,event:s.eventName??'',city:crowd.venue.city};
  const myWins=me===a?rivalry.winsA:rivalry.winsB,theirWins=me===a?rivalry.winsB:rivalry.winsA;
  const topics:string[]=[];
  if(rivalry.meetings){
   if(rivalry.meetings>=3)topics.push('feud');
   if(rivalry.meetings>=2&&myWins===theirWins)topics.push('rubber');
   if(rivalry.lastWasDraw)topics.push('unfinished');
   else if(rivalry.lastWinner===opp.id)topics.push('revenge');
   else if(rivalry.lastWinner===me.id)topics.push('beatBefore');
  }
  // The belt comes first unless the history between them is the bigger story.
  const stake=s.kind==='pinnacle'?'pinnacle':s.titleFight||s.kind==='interim'||s.kind==='unification'?(me.rank===0&&opp.rank!==0?'champion':me.rank!==0&&opp.rank!==0?'vacant':'challenger'):s.kind==='eliminator'?'eliminator':s.kind==='contract'?'contract':null;
  if(stake){if(rivalry.heat>=2)topics.push(stake);else topics.unshift(stake);}
  if(s.tournamentStage==='Final')topics.push('final');
  if(s.supremacy)topics.push('supremacy');
  if(chance!=null&&chance<.36)topics.push('underdog');
  if(me.record.streak>=4)topics.push('hotStreak');
  if(me.record.streak<=-2)topics.push('coldStreak');
  if(chance!=null&&chance>.66)topics.push('favourite');
  const age=ageOf(me,w.year),oppAge=ageOf(opp,w.year);
  if(age>=35&&oppAge<=age-6)topics.push('veteran');
  if(age<=24&&oppAge>=age+6)topics.push('youngster');
  if(me.country===opp.country)topics.push('compatriot');
  if(STRIKER.has(me.style)&&GRAPPLER.has(opp.style))topics.push('strikerVsGrappler');
  if(GRAPPLER.has(me.style)&&STRIKER.has(opp.style))topics.push('grapplerVsStriker');
  topics.push('generic');
  // The public: only when someone is at home or the popularity gap is big, and not every time.
  const side=me===a?'a':'b',mine=me===a?crowd.popA:crowd.popB,theirs=me===a?crowd.popB:crowd.popA;
  const crowdTopic=crowd.local===side?'homeCrowd':crowd.local&&crowd.local!=='both'?'awayCrowd'
   :crowd.booed===side&&mine<30?'villain':theirs-mine>=25?'unpopular':mine-theirs>=25?'popular':null;
  if(crowdTopic&&voiceHash(`${seed}|${me.id}|crowd`)%10<6)topics.unshift(crowdTopic);
  // Mostly the most pressing topic; now and then the second, so repeat bouts don't repeat lines.
  const t=topics.length>1&&voiceHash(`${seed}|${me.id}|alt`)%4===0?topics[1]:topics[0];
  return {fighterId:me.id,topic:t,text:say(PRE,t,me,opp,seed,extra,avoid)};
 };
 const qa=one(a,b,chanceA);
 return {a:qa,b:one(b,a,chanceA==null?null:1-chanceA,qa.text),rivalry,crowd};
}

/** Post-fight interview lines for both corners, read from the stored fight. */
export function postFightPress(w:World,fight:Fight):{winner:PressQuote|null;loser:PressQuote|null;draw:PressQuote[]}{
 const a=w.fighters.find(f=>f.id===fight.fighterA),b=w.fighters.find(f=>f.id===fight.fighterB);
 if(!a||!b||fight.tag)return {winner:null,loser:null,draw:[]};
 const s=stakesOfFight(fight);
 const before=rivalryOf(w,a,b,fight.id);
 const seed=fight.id;
 if(!fight.winnerId){
  const first=say(DRAW_LINES,null,a,b,seed);
  return {winner:null,loser:null,draw:[{fighterId:a.id,topic:'draw',text:first},{fighterId:b.id,topic:'draw',text:say(DRAW_LINES,null,b,a,seed,{},first)}]};
 }
 const winner=fight.winnerId===a.id?a:b,loser=winner===a?b:a;
 const brand=brandOf(fight.division)?? 'NOVA';
 const wBrand=fight.kind==='pinnacle'?(brandOf(winner.division)??brand):brand;
 const crowd=crowdFor(venueOf(fight.year,fight.roundIndex,fight.eventName,fight.division),a,b,fight.popBefore);
 const wSide=winner===a?'a':'b',lSide=wSide==='a'?'b':'a';
 const extra={belt:beltName(s),brand:wBrand,other:wBrand==='NOVA'?'ONYX':'NOVA',method:fight.method,city:crowd.venue.city};
 const crowdRoll=voiceHash(`${seed}|crowd`)%10<7;
 const stopped=fight.method==='KO'||fight.method==='TKO'||fight.method==='SUB';
 const close=fight.method==='SD'||fight.method==='MD';
 const wTopics:string[]=[];
 if(fight.kind==='pinnacle')wTopics.push('pinnacle');
 if(fight.titleChange)wTopics.push('newChamp');
 else if(fight.titleFight&&(winner.id===a.id?fight.rankBeforeA:fight.rankBeforeB)===0)wTopics.push('defense');
 if(before.meetings&&before.lastWinner===loser.id)wTopics.push('revenge');
 if(fight.underdogVictory)wTopics.push('upset');
 if(fight.tournamentStage==='Final')wTopics.push('final');
 if(fight.kind==='eliminator')wTopics.push('eliminator');
 if(before.meetings&&before.lastWinner===winner.id)wTopics.push('rivalryLead');
 wTopics.push(fight.method==='SUB'?'sub':stopped?'ko':close?'close':'decision');
 if(crowdRoll){
  const wPop=wSide==='a'?crowd.popA:crowd.popB,lPop=wSide==='a'?crowd.popB:crowd.popA;
  const t=crowd.local===wSide?'homeWin':crowd.local===lSide?'awayWin':crowd.booed===wSide||lPop-wPop>=25?'provedWrong':null;
  if(t)wTopics.splice(fight.titleChange||fight.kind==='pinnacle'?1:0,0,t);
 }
 const lTopics:string[]=[];
 if(fight.titleChange)lTopics.push('lostTitle');
 if(close)lTopics.push('close');
 if(before.meetings>=1)lTopics.push('rivalry');
 if(ageOf(loser,fight.year)>=36&&loser.record.streak<=-2)lTopics.push('veteran');
 if(crowd.local===lSide&&crowdRoll)lTopics.unshift('homeLoss');
 if(stopped)lTopics.push('stopped');
 lTopics.push('generic');
 const wt=wTopics[0],lt=lTopics[0];
 return {winner:{fighterId:winner.id,topic:wt,text:say(WIN,wt,winner,loser,seed,extra)},loser:{fighterId:loser.id,topic:lt,text:say(LOSE,lt,loser,winner,seed,extra)},draw:[]};
}
export const fightStakes=stakesOfFight;
