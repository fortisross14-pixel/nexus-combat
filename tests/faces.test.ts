import {describe,expect,it} from 'vitest';
import {createWorld} from '../src/engine/world';
import {faceRecipeOf} from '../src/components/Avatar';
import {renderFaceSvg} from '../src/faces/faceRenderer';
import * as C from '../src/faces/catalog';

const ids=(list:{id:string}[])=>new Set(list.map(x=>x.id));
describe('fighter faces',()=>{
 it('gives every fighter a recipe made only of real catalog parts, and renders it',()=>{
  const w=createWorld(31337);
  const sets:Record<string,Set<string>>={faceShape:ids(C.FACE_SHAPES),skinTone:ids(C.SKIN_TONES),eyeStyle:ids(C.EYE_STYLES),eyeColor:ids(C.EYE_COLORS),browStyle:ids(C.BROW_STYLES),
   noseStyle:ids(C.NOSE_STYLES),mouthStyle:ids(C.MOUTH_STYLES),hairStyle:ids(C.HAIR_STYLES),hairColor:ids(C.HAIR_COLORS),facialHair:ids(C.FACIAL_HAIR_STYLES),accessory:ids(C.ACCESSORY_STYLES),kitStyle:ids(C.KIT_STYLES)};
  const seen=new Set<string>();
  for(const f of w.fighters){
   const r=faceRecipeOf(f);
   for(const [k,set] of Object.entries(sets))expect(set.has((r as unknown as Record<string,string>)[k]),`${f.name} ${k}=${(r as unknown as Record<string,string>)[k]}`).toBe(true);
   expect(faceRecipeOf(f)).toEqual(r);
   expect(renderFaceSvg(r)).toContain('<svg');
   seen.add(JSON.stringify({...r,kitPrimary:'',kitSecondary:''}));
  }
  expect(seen.size).toBe(w.fighters.length);
 });
});
