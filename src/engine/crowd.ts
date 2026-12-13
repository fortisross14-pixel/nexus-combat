/**
 * Popularity and venues. Both are read from the world, never stored and never
 * fed back into the simulation, so they cannot change a result.
 *
 * Popularity is how much the public likes a fighter, not how good they are:
 * a personal charisma roll, temperament, how exciting their wins are, fame
 * from big nights, current form and the size of their home market.
 */
import type {Division,Fighter,Region} from './types';
import {countryNamed} from './names';

function voiceHash(text:string){let h=2166136261;for(const ch of text){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
const MENTALITY_APPEAL:Record<string,number>={Bold:9,Crazy:11,Strategist:1,Conservative:-4,Cold:-8};

/** 1–99. Stable for a fighter until their record, fame or form changes. */
export function popularityOf(f:Fighter):number{
 const charisma=voiceHash(`${f.id}|charisma`)%1000/1000;
 const r=f.record;
 const excitement=r.wins>0?(r.kos+r.submissions)/Math.max(4,r.wins)*16:0;
 const star=Math.min(24,Math.sqrt(Math.max(0,f.fame||0))*1.15);
 const form=clamp(r.streak*1.6,-9,9);
 const market=countryNamed(f.country)?.key?4:0;
 const raw=14+charisma*36+(MENTALITY_APPEAL[f.mentality]??0)+excitement+star+form+market;
 return Math.round(clamp(f.status==='retired'?raw*.85:raw,1,99));
}
export type PopularityTier='Superstar'|'Fan favourite'|'Known name'|'Low profile'|'Unpopular'|'Villain';
export function popularityTier(f:Fighter,p=popularityOf(f)):PopularityTier{
 if(p>=78)return 'Superstar';if(p>=62)return 'Fan favourite';if(p>=44)return 'Known name';if(p>=30)return 'Low profile';
 return f.mentality==='Cold'||f.mentality==='Bold'?'Villain':'Unpopular';
}

/* ───────────── Venues ───────────── */
export interface Venue {city:string;country:string;region:Region;}
const V=(region:Region,country:string,cities:string[],weight:number)=>cities.map(city=>({city,country,region,weight:weight/cities.length}));
const VENUES:(Venue&{weight:number})[]=[
 ...V('Americas','United States',['Las Vegas','New York','Los Angeles','Chicago','Houston','Miami'],10),
 ...V('Americas','Mexico',['Mexico City','Guadalajara','Monterrey'],6),
 ...V('Americas','Brazil',['São Paulo','Rio de Janeiro','Belo Horizonte'],6),
 ...V('Americas','Canada',['Toronto','Montreal'],3),
 ...V('Americas','Argentina',['Buenos Aires'],2),...V('Americas','Colombia',['Bogotá'],1.5),...V('Americas','Peru',['Lima'],1),
 ...V('Americas','Cuba',['Havana'],1),...V('Americas','Puerto Rico',['San Juan'],1),...V('Americas','Chile',['Santiago'],1),
 ...V('Europe & Middle East','England',['London','Manchester','Birmingham'],7),
 ...V('Europe & Middle East','Russia',['Moscow','Saint Petersburg','Kazan'],6),
 ...V('Europe & Middle East','France',['Paris','Marseille','Lyon'],5),
 ...V('Europe & Middle East','Spain',['Madrid','Barcelona'],2.5),...V('Europe & Middle East','Germany',['Berlin','Cologne'],2.5),
 ...V('Europe & Middle East','Poland',['Warsaw','Kraków'],2),...V('Europe & Middle East','Netherlands',['Amsterdam','Rotterdam'],1.5),
 ...V('Europe & Middle East','Ireland',['Dublin'],1.5),...V('Europe & Middle East','Italy',['Rome','Milan'],1.5),...V('Europe & Middle East','Turkey',['Istanbul'],2),
 ...V('Europe & Middle East','Georgia',['Tbilisi'],1),...V('Europe & Middle East','Serbia',['Belgrade'],1),...V('Europe & Middle East','Sweden',['Stockholm'],1),
 ...V('Africa','Nigeria',['Lagos','Abuja'],6),...V('Africa','South Africa',['Johannesburg','Cape Town','Durban'],5),...V('Africa','Cameroon',['Douala','Yaoundé'],4),
 ...V('Africa','Egypt',['Cairo'],2),...V('Africa','Morocco',['Casablanca','Marrakesh'],2),...V('Africa','Senegal',['Dakar'],2),
 ...V('Africa','Kenya',['Nairobi'],1.5),...V('Africa','Ghana',['Accra'],1.5),...V('Africa','DR Congo',['Kinshasa'],1),
 ...V('APAC','Japan',['Tokyo','Osaka','Saitama'],7),...V('APAC','China',['Shanghai','Beijing','Shenzhen'],6),...V('APAC','Thailand',['Bangkok','Phuket'],5),
 ...V('APAC','Australia',['Sydney','Melbourne','Perth'],3),...V('APAC','South Korea',['Seoul'],2),...V('APAC','Philippines',['Manila'],1.5),
 ...V('APAC','India',['Mumbai','New Delhi'],2),...V('APAC','Indonesia',['Jakarta'],1),...V('APAC','Mongolia',['Ulaanbaatar'],1),
 ...V('APAC','New Zealand',['Auckland'],1),...V('APAC','Kazakhstan',['Almaty'],1),
];
const BIG_STAGE=new Set(['Las Vegas','New York','London','Tokyo','Paris','Moscow','São Paulo','Mexico City','Lagos','Shanghai','Bangkok','Johannesburg','Sydney','Rio de Janeiro']);
const REGION_OF:Record<string,Region>={AMERICAS:'Americas',EUROPE:'Europe & Middle East',AFRICA:'Africa',APAC:'APAC'};
function weighted(seed:string,list:(Venue&{weight:number})[]):Venue{
 const total=list.reduce((s,v)=>s+v.weight,0);let x=voiceHash(seed)%10000/10000*total;
 for(const v of list){x-=v.weight;if(x<0)return {city:v.city,country:v.country,region:v.region};}
 const v=list[0];return {city:v.city,country:v.country,region:v.region};
}
/**
 * Host city of a night. `event` is the 1-based event number of the season (Fight.roundIndex).
 * World-tier cards, tournaments and doubles tour the world together; each continental
 * circuit holds its own night in its own region.
 */
export function venueOf(year:number,event:number,eventName?:string,division?:Division|string):Venue{
 const regionKey=division?Object.keys(REGION_OF).find(k=>division.startsWith(k)):undefined;
 if(regionKey){const region=REGION_OF[regionKey];return weighted(`${year}|${event}|${region}`,VENUES.filter(v=>v.region===region));}
 if(eventName==='THE PINNACLE')return weighted(`${year}|pinnacle`,VENUES.filter(v=>BIG_STAGE.has(v.city)));
 return weighted(`${year}|${event}|world`,VENUES);
}
export const venueLabel=(v:Venue)=>`${v.city}, ${v.country}`;

/* ───────────── The crowd ───────────── */
export interface Crowd {
 venue:Venue;popA:number;popB:number;
 /** Fighter fighting in their own country. */
 local:'a'|'b'|'both'|null;
 /** Side the arena is behind, when it is clearly behind one. */
 favourite:'a'|'b'|null;
 /** Side that will hear boos. */
 booed:'a'|'b'|null;
 /** Popularity gap, A minus B. */
 gap:number;
}
export function crowdFor(venue:Venue,a:Fighter,b:Fighter,before?:[number,number]):Crowd{
 const popA=before?.[0]??popularityOf(a),popB=before?.[1]??popularityOf(b);
 const homeA=a.country===venue.country,homeB=b.country===venue.country;
 const local=homeA&&homeB?'both':homeA?'a':homeB?'b':null;
 const support=(f:Fighter,p:number,home:boolean)=>p+(home?32:f.region===venue.region?7:0);
 const sA=support(a,popA,homeA),sB=support(b,popB,homeB),diff=sA-sB;
 const favourite=Math.abs(diff)>=18?(diff>0?'a':'b'):null;
 // Boos only when the room is heavily one-sided, or for a genuine villain.
 const booed=favourite&&Math.abs(diff)>=30&&(favourite==='a'?popB:popA)<48?(favourite==='a'?'b':'a')
  :popularityTier(a,popA)==='Villain'&&popB>=40?'a':popularityTier(b,popB)==='Villain'&&popA>=40?'b':null;
 return {venue,popA,popB,local,favourite,booed,gap:popA-popB};
}
