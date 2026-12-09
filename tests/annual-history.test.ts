import {describe,expect,it} from 'vitest';
import {advanceYears,createWorld} from '../src/engine/world';
import {annualRows} from '../src/components/AnnualHistory';

describe('World History year by year',()=>{
 it('names each finished year’s longest-reigning brand champions and competition winners',()=>{
  const w=advanceYears(createWorld(41),3);
  const rows=annualRows(w);
  expect(rows[0].year).toBe(w.year);
  const past=rows.filter(r=>r.year<w.year);
  expect(past.map(r=>r.year)).toEqual([w.year-1,w.year-2,w.year-3]);
  for(const r of past){
   for(const c of [r.nova,r.onyx,r.crucible,r.surge,r.pinnacle])expect(c&&w.fighters.some(f=>f.id===c.id)).toBe(true);
   expect(Number(r.nova!.note.split(' ')[0])).toBeLessThanOrEqual(366);
  }
 },120000);
});
