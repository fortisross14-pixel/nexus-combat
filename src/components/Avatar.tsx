import './portrait-division.css';
import {useId,useMemo} from 'react';
import type {Fighter} from '../engine/types';
import {NAME_POOLS,type NamePool} from '../engine/names';
import {renderFaceSvg} from '../faces/faceRenderer';
import type {FaceRecipe} from '../faces/types';

/* ─────────────────────────────────────────────────────────────────────────────
   Fighter portraits, drawn by the PitchFace engine (src/faces): a vector face
   built from a recipe of parts (face shape, skin, eyes, brows, nose, mouth,
   hair, facial hair, kit). Every fighter's recipe is deterministic and follows
   their heritage (surname and country), age, temperament, discipline and brand.
   The face sits on the game's 360×400 card with the nickname band.
   ───────────────────────────────────────────────────────────────────────────── */

interface Props {fighter:Fighter;size?:number;className?:string;}

const hash=(text:string)=>{let h=2166136261>>>0;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;return h>>>0;};
const pick=(weights:readonly number[],roll:number)=>{const total=weights.reduce((a,b)=>a+b,0);let r=(roll%10007)/10007*total;for(let i=0;i<weights.length;i++){r-=weights[i];if(r<0)return i;}return weights.length-1;};
const one=<T,>(list:readonly T[],roll:number)=>list[roll%list.length];

/* ───────────── Heritage ───────────── */
type Family='north'|'west'|'south'|'latin'|'brazil'|'caribbean'|'usa'|'mena'|'southasia'|'eastasia'|'seasia'|'central'|'africa'|'pacific';
const SKIN_W:Record<Family,number[]>={
 north:[3,4,2,1,0,0,0,0],west:[2,4,3,1,.3,0,0,0],south:[1,3,4,2,.6,0,0,0],latin:[.3,1.5,3,3,2,1,.3,0],brazil:[.5,1.5,2,3,2,2,1,.6],caribbean:[0,.3,1,2,2,3,3,2],
 usa:[2,3,2,1.5,1,1.5,1.5,1],mena:[0,.8,2.5,3.5,3,1,0,0],southasia:[0,0,.5,1.5,3,3,2,.5],eastasia:[1.5,4,3,1.5,.5,0,0,0],seasia:[0,.5,1.5,3,3,1.5,0,0],
 central:[.5,2,3,3,1,0,0,0],africa:[0,0,0,0,.4,2,4,4],pacific:[0,0,.5,2,3,2.5,.8,0]};
/** Hair colour weights: black, dark brown, brown, light brown, blond, ginger. */
const DARK=[7,3,.5,0,0,0];
const HAIR_W:Record<Family,number[]>={north:[1,3,3,2,2.5,.8],west:[1.5,3,3,1.5,1.5,.5],south:[3,4,2,.6,.4,.1],latin:[5,4,1,.2,.1,0],brazil:[5,4,1.5,.3,.3,.1],caribbean:DARK,
 usa:[3,3,2,1,1,.4],mena:DARK,southasia:DARK,eastasia:[8,2,0,0,0,0],seasia:DARK,central:DARK,africa:[9,1,0,0,0,0],pacific:DARK};
const IRIS_W:Record<Family,number[]>={north:[2,1,4,2],west:[3,2,2,1.5],south:[4,3,1,1],latin:[5,4,.4,.4],brazil:[5,4,.6,.6],caribbean:[5,5,0,0],usa:[4,3,2,1],mena:[5,5,.3,.5],
 southasia:[5,5,0,0],eastasia:[3,7,0,0],seasia:[4,6,0,0],central:[5,4,.3,.4],africa:[4,6,0,0],pacific:[5,5,0,0]};
/** Facial hair: none · stubble · short beard · full beard · goatee. */
const BEARD_W={young:[20,4,.5,0,.5],light:[22,5,1,.3,1],full:[18,6,3,2,3],heavy:[11,6,5,5,4]} as const;

const POOL_FAMILY:Partial<Record<NamePool,Family>>={russian:'north',slavic:'north',german:'north',nordic:'north',dutch:'north',afrikaans:'north',irish:'north',french:'west',italian:'south',greek:'south',
 arabic:'mena',turkish:'mena',persian:'mena',georgian:'mena',indian:'southasia',japanese:'eastasia',chinese:'eastasia',korean:'eastasia',thai:'seasia',vietnamese:'seasia',indonesian:'seasia',filipino:'seasia',
 kazakh:'central',mongolian:'central',nigerian:'africa',southern:'africa',ghanaian:'africa',westafrican:'africa',eastafrican:'africa',central:'africa',maori:'pacific'};
const COUNTRY_FAMILY:Record<string,Family>={'United States':'usa',Mexico:'latin',Brazil:'brazil',Canada:'west',Argentina:'south',Cuba:'caribbean',Colombia:'latin',Peru:'latin',Venezuela:'latin',Ecuador:'latin',Chile:'latin','Dominican Republic':'caribbean','Puerto Rico':'caribbean','Costa Rica':'latin',Jamaica:'africa',
 England:'north',Spain:'south',Portugal:'south',Australia:'north','New Zealand':'north','South Africa':'africa',Nigeria:'africa',Cameroon:'africa',Ghana:'africa',Senegal:'africa',Mali:'africa',Kenya:'africa',Tanzania:'africa','DR Congo':'africa',Angola:'africa',Mozambique:'africa',
 Morocco:'mena',Egypt:'mena',Algeria:'mena',Tunisia:'mena',Turkey:'mena',Iran:'mena',Lebanon:'mena',Georgia:'mena',India:'southasia',Japan:'eastasia',China:'eastasia','South Korea':'eastasia',Mongolia:'central',Kazakhstan:'central',Thailand:'seasia',Vietnam:'seasia',Philippines:'seasia',Indonesia:'seasia'};
const SURNAMES=(Object.entries(NAME_POOLS) as [NamePool,{last:readonly string[]}][]).flatMap(([pool,p])=>p.last.map(last=>[last,pool] as const)).sort((a,b)=>b[0].length-a[0].length);
export function familyOf(f:Fighter):Family{
 const name=` ${f.name.replace(/ \d+$/,'')}`;
 const pool=SURNAMES.find(([last])=>name.endsWith(` ${last}`))?.[1];
 const byCountry=COUNTRY_FAMILY[f.country];
 // English, Spanish and Portuguese surnames are shared across continents: the country decides.
 if(pool==='english'||pool==='spanish'||pool==='portuguese')return byCountry||(pool==='english'?'north':'south');
 if(pool&&POOL_FAMILY[pool])return POOL_FAMILY[pool]!;
 return byCountry||(f.region==='Africa'?'africa':f.region==='APAC'?'eastasia':'west');
}

/* ───────────── Fighter → face recipe ───────────── */
/** The heritage skin weights use eight bands, light to dark; each band holds a few of the engine's tones. */
const SKIN_BANDS=[['porcelain','ivory-warm'],['fair-warm','warm-peach'],['light-neutral','light-golden'],['sand','warm-wheat','olive'],['golden-tan','southeast-tan'],['bronze','caramel'],['chestnut','umber'],['mahogany','espresso']] as const;
/** Hair colour bands: black, dark brown, brown, light brown, blond, ginger. */
const HAIR_BANDS=[['jet-black','soft-black'],['espresso'],['chestnut','ash-brown'],['ash-brown','dirty-blonde'],['golden-blonde','dirty-blonde','platinum'],['auburn','copper']] as const;
/** Eye colour bands: brown, dark, blue, green. */
const IRIS_BANDS=[['dark-brown','hazel','amber'],['espresso','dark-brown'],['blue','ice-blue','steel-gray'],['green','hazel']] as const;
const HAIR_BY_TEXTURE={
 textured:['high-fade','buzz-cut','curly-fade','afro','cornrows','box-braids','short-dreads','shaved','low-taper','crew-cut','high-fade','curly-fade'],
 straight:['textured-crop','crew-cut','low-taper','slick-back','side-part','middle-part','spiky-quiff','buzz-cut','high-fade','messy-waves'],
 general:['high-fade','buzz-cut','textured-crop','crew-cut','low-taper','slick-back','side-part','messy-waves','middle-part','spiky-quiff','curly-fade','textured-crop']
} as const;
/** Facial hair bands: none · stubble · short beard · full beard · goatee. */
const BEARD_BANDS=[['none'],['light-stubble','heavy-stubble'],['short-boxed','chin-strap'],['full-beard'],['goatee','van-dyke','soul-patch','mustache']] as const;
const MOOD:Record<Fighter['mentality'],{eyes:string[];brows:string[];mouths:string[]}>={
 Strategist:{eyes:['focused','tapered-almond','confident','athletic'],brows:['straight','arched','thin'],mouths:['slight-smile','focused','neutral','confident-tilt']},
 Bold:{eyes:['confident','intense','wide','athletic'],brows:['angled','thick','arched'],mouths:['smirk','confident-tilt','grin','cheer']},
 Crazy:{eyes:['wide','intense','sharp'],brows:['angled','bushy','scarred'],mouths:['grin','grit','smirk','cheer']},
 Cold:{eyes:['sharp','narrow','hooded','focused'],brows:['flat','straight','angled'],mouths:['stoic','serious','neutral']},
 Conservative:{eyes:['relaxed','almond','hooded','athletic'],brows:['straight','thin','flat'],mouths:['neutral','serious','slight-smile']}
};
const MONOLID=['monolid-classic','monolid-sharp','monolid-relaxed','phoenix-focused'];
const BRAND_KIT={NOVA:['#E0621E','#1B0F08'],ONYX:['#6B3FB8','#EFE6FF']} as const;
const REGION_KIT:Record<Fighter['region'],readonly [string,string]>={Americas:['#1D4E89','#F2C94C'],'Europe & Middle East':['#2E5E4E','#E8E2D0'],Africa:['#B8862B','#14130F'],APAC:['#A3262A','#F4E9D8']};

export function faceRecipeOf(f:Fighter):FaceRecipe{
 const r=(part:string)=>hash(`${f.id}:${f.name}:${part}`);
 const a=f.appearance;
 const fam=familyOf(f);
 const age=f.history?.at(-1)?.age??(f.retiredYear?f.retiredYear-f.birthYear:28);
 const skin=one(SKIN_BANDS[pick(SKIN_W[fam],r('skin'))],r('skin-tone'));
 let hairColor:string=one(HAIR_BANDS[pick(HAIR_W[fam],r('haircolour'))],r('hair-shade'));
 if(age>=36&&r('grey')%10<Math.min(8,age-35))hairColor='silver-tint';
 else if(f.mentality==='Crazy'&&r('dye')%6===0)hairColor=r('dye2')%2?'bleached-tips':'platinum';
 const texture=fam==='africa'||fam==='caribbean'?'textured':fam==='eastasia'||fam==='seasia'||fam==='central'?'straight':'general';
 let hair:string=one(HAIR_BY_TEXTURE[texture],r('hairstyle')+(a?.hairStyle??0)*131);
 if(age>=37&&r('recede')%3===0)hair=r('older')%2?'buzz-cut':'shaved';
 if(f.style==='Sumo')hair='slick-back';
 const beardBand=age<22?'young':fam==='eastasia'||fam==='seasia'?'light':fam==='mena'||fam==='southasia'?'heavy':'full';
 const facialHair=one(BEARD_BANDS[pick(BEARD_W[beardBand],r('beard')+(a?.facialHair??0)*97)],r('beard-style'));
 const mood=MOOD[f.mentality]??MOOD.Strategist;
 const monolid=(fam==='eastasia'||fam==='central')&&r('lid')%4!==0;
 const eyeStyle=monolid?one(MONOLID,r('eye')):one(mood.eyes,r('eye')+(a?.face??0));
 const eyeColor=one(IRIS_BANDS[pick(IRIS_W[fam],r('iris'))],r('iris-shade'));
 const heavy=f.weight>=100,light=f.weight<=72;
 const faceShape=heavy?one(['round','square','oblong'],r('head')):light?one(['oval','diamond','heart','angular'],r('head')):one(['oval','square','diamond','round','oblong','triangle','heart','angular'],r('head'));
 const brand=f.division.startsWith('NOVA')?'NOVA':f.division.startsWith('ONYX')?'ONYX':null;
 const [team,trim]=brand?BRAND_KIT[brand]:REGION_KIT[f.region];
 let kitStyle:string,kitPrimary:string=team,kitSecondary:string=trim;
 switch(f.style){
  case 'Judo':case 'Karate':case 'Taekwondo':kitStyle='fighter-gi';kitPrimary='#F4F4F2';kitSecondary=team;break;
  case 'Brazilian Jiu-Jitsu':kitStyle='fighter-gi';kitPrimary=one(['#F4F4F2','#F4F4F2','#1E3A8A','#16161A'],r('kit'));kitSecondary=team;break;
  case 'Sambo':kitStyle='fighter-gi';kitPrimary=one(['#B91C1C','#1E40AF'],r('kit'));kitSecondary='#F4F4F2';break;
  case 'Freestyle Wrestling':case 'Greco-Roman Wrestling':kitStyle='basketball-tank';break;
  case 'MMA Hybrid':kitStyle=r('kit')%4===0?'fighter-walkout':'fighter-rashguard';break;
  case 'Sumo':case 'Muay Thai':kitStyle='fighter-bare';break;
  default:kitStyle=r('kit')%5<3?'fighter-bare':'basketball-tank';
 }
 const accessory=a?.scar&&r('scar')%3===0?'brow-scar':f.style==='Muay Thai'&&r('acc')%4===0?'headband':r('acc')%14===0?one(['ear-stud','ear-hoop','nose-strip'],r('acc2')):'none';
 const browStyle=a?.scar&&accessory!=='brow-scar'&&r('bs')%2===0?'scarred':one(mood.brows,r('brow'));
 return {
  faceShape:faceShape as FaceRecipe['faceShape'],skinTone:skin as FaceRecipe['skinTone'],eyeStyle:eyeStyle as FaceRecipe['eyeStyle'],eyeColor:eyeColor as FaceRecipe['eyeColor'],
  browStyle:browStyle as FaceRecipe['browStyle'],noseStyle:one(['classic','broad','narrow','button','aquiline','defined','athletic-wide','short'],r('nose')) as FaceRecipe['noseStyle'],
  mouthStyle:one(mood.mouths,r('mouth')+(a?.expression??0)) as FaceRecipe['mouthStyle'],hairStyle:hair as FaceRecipe['hairStyle'],hairColor:hairColor as FaceRecipe['hairColor'],
  facialHair:facialHair as FaceRecipe['facialHair'],accessory:accessory as FaceRecipe['accessory'],accessoryColor:'#F8FAFC',
  kitStyle:kitStyle as FaceRecipe['kitStyle'],kitPrimary,kitSecondary,backdrop:'transparent',
  eyeSpacing:r('es')%5-2,browHeight:r('bh')%5-2,mouthHeight:r('mh')%3-1,celShading:true,outlineWeight:'standard'
 };
}

/** Rendered face markup per fighter. Recipes depend on name, country, style, age and division, so those form the key. */
const cache=new Map<string,string>();
function faceMarkup(f:Fighter,prefix:string){
 const key=`${f.id}|${f.name}|${f.country}|${f.style}|${f.division}|${f.history?.length??0}|${f.mentality}`;
 let svg=cache.get(key);
 if(!svg){
  svg=renderFaceSvg(faceRecipeOf(f),{includeXmlns:false,idPrefix:'PFX'})
   .replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  cache.set(key,svg);if(cache.size>3000)cache.delete(cache.keys().next().value!);
 }
 // Ids inside the face must be unique per portrait on the page.
 return svg.replace(/PFX/g,prefix);
}

export function Avatar({fighter,size=58,className=''}:Props){
 const uid=`av${useId().replace(/[^a-zA-Z0-9]/g,'')}`;
 const inner=useMemo(()=>faceMarkup(fighter,uid),[fighter,uid]);
 const accent=['#d5787a','#d7b37a','#70b9c7','#8ea9eb','#a2c49c'][hash(fighter.id)%5];
 const divisionFrame=fighter.division.startsWith('NOVA')?fighter.division.endsWith(' S')?'nexus-nova-one':'nexus-nova-two':fighter.division.startsWith('ONYX')?fighter.division.endsWith(' S')?'nexus-onyx-one':'nexus-onyx-two':'nexus-continental';
 const elite=fighter.rarity==='Generational'||fighter.rarity==='Legend'||fighter.rarity==='Epic';
 return <svg className={`avatar ${divisionFrame} ${className}`} width={size} height={size} viewBox="0 0 360 400" role="img" aria-label={`${fighter.name}, ${fighter.style}, illustrated portrait`}>
  <defs>
   <radialGradient id={`${uid}-bg`} cx="50%" cy="36%" r="75%"><stop offset="0" stopColor="#2b4453"/><stop offset=".65" stopColor="#1b2c39"/><stop offset="1" stopColor="#111a26"/></radialGradient>
   <clipPath id={`${uid}-card`}><rect width="360" height="400"/></clipPath>
  </defs>
  <g clipPath={`url(#${uid}-card)`}>
   <rect width="360" height="400" fill={`url(#${uid}-bg)`}/>
   <circle cx="180" cy="170" r="150" fill={accent} opacity=".08"/>
   <svg x="-10" y="10" width="380" height="380" viewBox="0 0 256 256" dangerouslySetInnerHTML={{__html:inner}}/>
   {elite&&<path d="M24 36V20H40M320 20H336V36M24 362H108M252 362H336" stroke={accent} strokeWidth="4" strokeOpacity=".6" fill="none"/>}
   <path d="M2 368H358" stroke="#d7e7ea" strokeOpacity=".16" strokeWidth="2"/>
   <rect x="0" y="368" width="360" height="32" fill="#121b25" fillOpacity=".74"/>
   <text x="180" y="390" fontSize="14" fill="#dbe7e8" opacity=".86" textAnchor="middle" letterSpacing="2.2" fontWeight="600">{fighter.nickname.toUpperCase().slice(0,22)}</text>
  </g>
 </svg>;
}
