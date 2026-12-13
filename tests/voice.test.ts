import {describe,expect,it} from 'vitest';
import {advanceYears,createWorld} from '../src/engine/world';
import {forEachLedger,getFight} from '../src/engine/archive';
import {postFightPress,preFightPress,rivalryOf} from '../src/engine/voice';
import {fightMoments} from '../src/components/colorCommentary';
import {flattenBeats,momentumAt} from '../src/components/fightFx';
import {actionSentence} from '../src/components/actionText';
import {simulateCombat} from '../src/engine/combat';
import {Random} from '../src/engine/random';
import type {Fight} from '../src/engine/types';
import {crowdFor,popularityOf,venueOf} from '../src/engine/crowd';
import {DIVISIONS} from '../src/engine/constants';

describe('fighter voices',()=>{
 const w=advanceYears(createWorld(77),3);
 const ids:string[]=[];forEachLedger(w,e=>{if(!e.tag)ids.push(e.i);});
 it('fills every press line and finds real rivalries',()=>{
  let rivals=0;
  for(const id of ids.slice(-2500)){
   const f=getFight(w,id)!;const a=w.fighters.find(x=>x.id===f.fighterA)!,b=w.fighters.find(x=>x.id===f.fighterB)!;
   const pre=preFightPress(w,a,b,{division:f.division,titleFight:f.titleFight,kind:f.kind,belt:f.belt},f.oddsA);
   const post=postFightPress(w,f);
   if(rivalryOf(w,a,b).meetings>=2)rivals++;
   for(const t of [pre.a.text,pre.b.text,post.winner?.text,post.loser?.text,...post.draw.map(d=>d.text)].filter(Boolean) as string[]){
    expect(t.length).toBeGreaterThan(8);expect(t).not.toMatch(/[{}]|undefined/);
   }
  }
  expect(rivals).toBeGreaterThan(0);
 });
 it('keeps live commentary to the moments that matter',()=>{
  const fs=w.fighters.filter(x=>x.status==='active'),a=fs[0],b=fs[1];
  const f={...simulateCombat(a,b,w.year,new Random(5),3,{record:true}),id:'test',fighterA:a.id,fighterB:b.id,rankBeforeA:0,rankBeforeB:3,oddsA:.5} as unknown as Fight;
  const beats=flattenBeats(f,f.rounds.map(()=>300));
  for(let r=0;r<f.rounds.length;r++)for(let t=0;t<300;t+=20)expect(momentumAt(beats,r*300+t,a.name,b.name,10,20).label.length).toBeGreaterThan(3);
  const moments=fightMoments({fight:f,nameA:a.name,nameB:b.name,beats,lengths:f.rounds.map(()=>300),rivalry:rivalryOf(w,a,b,f.id),crowd:crowdFor({city:'Lagos',country:a.country,region:a.region},a,b)});
  for(const m of moments)expect(m.text).not.toMatch(/undefined|\{|\}/);
  // Sparse: ordinary lines keep their distance.
  for(let i=1;i<moments.length;i++)if(moments[i].weight<3)expect(moments[i].at-moments[i-1].at).toBeGreaterThanOrEqual(70);
  for(const act of f.rounds.flatMap(r=>r.timeline??[]).flatMap(x=>x.acts))expect(actionSentence(act,a.name,b.name)).not.toMatch(/undefined/);
 });

 it('puts every night in a city, regional circuits in their own region, and scores popularity 1-99',()=>{
  for(let e=1;e<=48;e++){
   const world=venueOf(2060,e,'Circuit');expect(world.city.length).toBeGreaterThan(2);
   for(const d of DIVISIONS)if(/D[12]$/.test(d)){const v=venueOf(2060,e,'x',d);expect(d.startsWith('AMERICAS')?v.region==='Americas':true).toBe(true);}
  }
  expect(venueOf(2060,5,'x','NOVA S')).toEqual(venueOf(2060,5,'x','ONYX II'));
  for(const f of w.fighters){const p=popularityOf(f);expect(p).toBeGreaterThanOrEqual(1);expect(p).toBeLessThanOrEqual(99);}
 });
 it('lets the crowd into the press room when someone fights at home',()=>{
  let home=0;
  for(const id of ids.slice(-1500)){const f=getFight(w,id)!;const a=w.fighters.find(x=>x.id===f.fighterA)!,b=w.fighters.find(x=>x.id===f.fighterB)!;
   const pre=preFightPress(w,a,b,{division:f.division},null,{city:'Testville',country:a.country,region:a.region});
   if(pre.a.topic==='homeCrowd'){home++;expect(pre.a.text).not.toMatch(/[{}]/);}
   expect(pre.crowd.local==='a'||pre.crowd.local==='both').toBe(true);}
  expect(home).toBeGreaterThan(100);
 });
});
