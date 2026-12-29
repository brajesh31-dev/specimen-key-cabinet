const rows=[
  ["P01","Chalk","paper","#d5cbb4"],["P02","Moss","paper","#667954"],
  ["P03","Amber","paper","#ba8c41"],["C01","Moss","cloth","#4b796b"],
  ["C02","Indigo","cloth","#455b80"],["C03","Sienna","cloth","#a26947"],
  ["G01","Amber","glaze","#c4995d"],["G02","Slate","glaze","#6b7b80"]
];
export const catalogue=Object.freeze(rows.map(([id,name,group,color])=>
  Object.freeze({id,name,group,color,key:id+" "+name.toUpperCase()})));
export const filters=Object.freeze(["all","paper","cloth","glaze"]);
export const initial=Object.freeze({kind:"known",key:"P01 CHALK",ids:Object.freeze(["P01"])});
export function normalize(raw){
  if(typeof raw!=="string"||raw.length>24||/[^A-Za-z0-9 ]/.test(raw))return null;
  const key=raw.trim().replace(/ +/g," ").toUpperCase();
  return key||null;
}
export function suggested(filter){
  if(!filters.includes(filter))throw new RangeError("Unknown catalogue scope");
  return catalogue.filter(r=>filter==="all"||r.group===filter);
}
export function classify(raw,filter){
  const visible=suggested(filter),key=normalize(raw);
  if(!key)return {kind:"invalid",key:"",ids:[]};
  const matches=catalogue.filter(r=>[r.id,r.key,r.name.toUpperCase()].includes(key));
  const within=matches.filter(r=>visible.includes(r));
  if(within.length===1)return {kind:"known",key:within[0].key,ids:[within[0].id]};
  if(within.length>1)return {kind:"ambiguous",key,ids:within.map(r=>r.id)};
  if(matches.length)return {kind:"outside",key,ids:matches.map(r=>r.id)};
  return {kind:"custom",key,ids:[]};
}
export function eligible(result){return result.kind==="known"||result.kind==="custom";}
export function same(a,b){return a.kind===b.kind&&a.key===b.key;}
export function apply(previous,raw,filter){
  const next=classify(raw,filter);
  const changed=eligible(next)&&!same(previous,next);
  return {next:changed?next:previous,changed,classification:next};
}
export function receipt(result){
  return result.kind+" / "+(result.key||"no key")+(result.ids.length?" / "+result.ids.join(", "):"");
}
