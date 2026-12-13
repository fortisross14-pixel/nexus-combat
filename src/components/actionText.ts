import type {FightAction} from '../engine/types';

const SUB_NAMES:Record<string,string>={kimura:'Kimura','arm-triangle':'Arm triangle',armbar:'Armbar',americana:'Americana',rnc:'RNC','body-triangle-choke':'Body-triangle choke',triangle:'Triangle',guillotine:'Guillotine',omoplata:'Omoplata','heel-hook':'Heel hook'};
const LABELS:Record<string,string>={
 cross:'Cross!',hook:'Hook!',uppercut:'Uppercut!',overhand:'Overhand right!','body-shot':'Body shot!','leg-kick':'Leg kick!','body-kick':'Body kick!','head-kick':'Head kick!','spinning-kick':'Spinning kick!',
 knee:'Knee!',elbow:'Elbow to the head!',uppercut_clinch:'Uppercut!','short-punch':'Short punches!',gnp:'Ground and pound!','gnp-elbow':'Elbow from the top!',
 clinch:'Clinch!','clinch-break':'Breaks the clinch',takedown:'Takedown!','td-stuffed':'Takedown resisted!',trip:'Trip!',throw:'Throw!',
 'half-guard':'Half guard','guard-pass':'Guard passed!',mount:'Mount!','back-take':'Takes the back!',sweep:'Sweep!','stand-up':'Back to the feet',
 knockdown:'Knocked down!',rocked:'Rocked!',ko:'KO!',tko:'TKO!',tap:'Submission!'
};
/** Short broadcast caption for an action key (e.g. "Hook!", "Armbar attempt!", "RNC escaped!"). */
export function actionLabel(k:string):string{
 if(k.startsWith('tag:'))return `TAG! ${k.slice(4)} enters`;
 if(LABELS[k])return LABELS[k];
 const m=/^(.*)-(att|esc)$/.exec(k);
 if(m){const name=SUB_NAMES[m[1]]||m[1];return m[2]==='att'?`${name} attempt!`:`${name} escaped!`;}
 return k.replace(/-/g,' ');
}
const STRIKE_WORDS:Record<string,string>={cross:'a straight cross',hook:'a hook',uppercut:'an uppercut',overhand:'an overhand right','body-shot':'a shot to the body','leg-kick':'a leg kick','body-kick':'a kick to the ribs','head-kick':'a head kick','spinning-kick':'a spinning kick',knee:'a knee',elbow:'an elbow',uppercut_clinch:'an uppercut inside','short-punch':'short punches',gnp:'ground and pound','gnp-elbow':'a top elbow',jab:'a jab'};
const pick=(a:FightAction,list:string[])=>{let h=7;for(const ch of `${a.t}|${a.k}|${a.by}`)h=(h*31+ch.charCodeAt(0))|0;return list[Math.abs(h)%list.length];};
/** A full commentary sentence for the ticker. Wording varies with the moment, so long fights don't repeat. */
export function actionSentence(a:FightAction,nameA:string,nameB:string):string{
 const me=a.by===0?nameA:nameB,them=a.by===0?nameB:nameA;
 const k=a.k;
 if(k.startsWith('tag:'))return `TAG! ${k.slice(4)} steps into the fight for their country.`;
 if(k==='ko')return pick(a,[`${me} lands the knockout blow! ${them} is out cold.`,`GOOD NIGHT! ${me} switches ${them}'s lights off!`,`${me} connects and ${them} crumbles. It's over!`]);
 if(k==='tko')return pick(a,[`${me} unloads until the referee waves it off!`,`${me} swarms and the referee has seen enough!`,`The referee jumps in to save ${them}! ${me} wins it!`]);
 if(k==='tap')return pick(a,[`${me} locks it in — ${them} taps out!`,`${them} taps! ${me} gets the submission!`,`No way out. ${them} has to tap to ${me}!`]);
 if(k==='knockdown')return pick(a,[`${me} drops ${them}!`,`DOWN GOES ${them.toUpperCase()}!`,`${me} puts ${them} on the canvas!`,`What a shot! ${them} hits the floor!`]);
 if(k==='rocked')return pick(a,[`${me} has ${them} badly hurt!`,`${them} is wobbled! ${me} senses it!`,`${them}'s legs are gone for a moment!`,`Big shot from ${me}. ${them} is in trouble!`]);
 if(k==='td-stuffed')return pick(a,[`${me} stuffs the takedown.`,`${me} sprawls beautifully. Not today.`,`${me} defends the shot and stays up.`]);
 if(k==='stand-up')return pick(a,[`${me} scrambles back to the feet.`,`${me} works back up. We're standing again.`,`${me} gets out from underneath.`]);
 if(k==='sweep')return pick(a,[`${me} sweeps and comes up on top!`,`Reversal! ${me} flips the position!`]);
 if(k==='takedown')return pick(a,[`${me} drives through for a takedown.`,`${me} changes levels and puts ${them} down.`,`Takedown ${me}! ${them} is on the back.`]);
 if(k==='trip'||k==='throw')return pick(a,[`${me} hits a ${k} from the clinch!`,`Beautiful ${k} from ${me}!`]);
 if(k==='clinch')return pick(a,[`${me} closes the distance and ties up.`,`Into the clinch. ${me} initiates.`]);
 if(k==='clinch-break')return pick(a,[`${me} breaks away from the clinch.`,`${me} shoves off and resets.`]);
 if(k==='mount')return pick(a,[`${me} climbs to full mount! Danger for ${them}.`,`Mount for ${me}. ${them} has to get out of there.`]);
 if(k==='back-take')return pick(a,[`${me} takes the back! Hooks in!`,`${me} is on ${them}'s back. Danger!`]);
 if(k==='guard-pass')return pick(a,[`${me} passes the guard.`,`${me} slices past the legs.`]);
 if(k.endsWith('-esc'))return pick(a,[`${me} escapes the ${actionLabel(k).replace(' escaped!','').toLowerCase()}.`,`${me} survives the ${actionLabel(k).replace(' escaped!','').toLowerCase()}!`,`Great defence. ${me} pops free.`]);
 if(k.endsWith('-att'))return pick(a,[`${me} goes for a ${actionLabel(k).replace(' attempt!','').toLowerCase()}!`,`${me} is hunting the ${actionLabel(k).replace(' attempt!','').toLowerCase()}!`,`Watch out: ${actionLabel(k).replace(' attempt!','').toLowerCase()} from ${me}!`]);
 if(a.c==='strike'){const w=STRIKE_WORDS[k]??actionLabel(k).replace('!','').toLowerCase();return pick(a,[`${me} lands ${w}.`,`${me} connects with ${w}.`,`Good ${w.replace(/^(a|an) /,'')} from ${me}.`,`${them} eats ${w}.`,`${me} sneaks in ${w}.`]);}
 return `${me}: ${actionLabel(k).replace('!','').toLowerCase()}.`;
}
