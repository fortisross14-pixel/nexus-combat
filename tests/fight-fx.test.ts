import {describe,expect,it} from 'vitest';
import {simulateCombat} from '../src/engine/combat';
import {createWorld} from '../src/engine/world';
import {Random} from '../src/engine/random';
import type {Fight} from '../src/engine/types';
import {damageMaps,flattenBeats,loserSide,momentumAt,stainsAt} from '../src/components/fightFx';

function fights(n:number):Fight[]{
 const w=createWorld(4242),fs=w.fighters.filter(f=>f.status==='active'),rng=new Random(9),out:Fight[]=[];
 for(let i=0;i<n;i++){const a=fs[i%fs.length],b=fs[(i*5+2)%fs.length];if(a===b)continue;
  const r=simulateCombat(a,b,w.year,rng,3,{record:true}) as unknown as Fight&{fight?:Fight};
  out.push({...(r.fight??r),fighterA:a.id,fighterB:b.id} as Fight);}
 return out;
}
const lengthsOf=(f:Fight)=>f.rounds.map((_,i)=>{if(i<f.rounds.length-1||!['KO','TKO','SUB'].includes(f.method))return 300;const [m,s]=f.finishTime.split(':').map(Number);return m*60+s;});

describe('live fight visuals',()=>{
 const list=fights(40);
 it('reads damage maps, momentum and stains from the stored record without throwing',()=>{
  for(const f of list){
   const beats=flattenBeats(f,lengthsOf(f));const total=lengthsOf(f).reduce((s,n)=>s+n,0);
   for(const now of [0,total/3,total*2/3]){
    const [a,b]=damageMaps(beats,now,false,f);
    for(const m of [a,b])for(const v of Object.values(m.level))expect(v).toBeLessThanOrEqual(3);
    const mo=momentumAt(beats,now,'A','B',0,0);
    expect(mo.value).toBeGreaterThanOrEqual(-1);expect(mo.value).toBeLessThanOrEqual(1);
    expect(stainsAt(beats,now,false).length).toBeLessThanOrEqual(40);
   }
  }
 });
 it('marks the finished region on the loser of a stoppage',()=>{
  const stopped=list.filter(f=>['KO','TKO','SUB'].includes(f.method)&&loserSide(f));
  expect(stopped.length).toBeGreaterThan(0);
  for(const f of stopped){
   const maps=damageMaps(flattenBeats(f,lengthsOf(f)),Infinity,true,f);
   const m=maps[loserSide(f)==='a'?0:1];
   expect(Object.values(m.level)).toContain(4);
   if(f.method!=='SUB')expect(m.level.head).toBe(4);
  }
 });
});
