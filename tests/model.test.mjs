import {test} from "node:test";
import assert from "node:assert/strict";
import {catalogue,filters,initial,normalize,suggested,classify,eligible,same,apply,receipt} from "../site/model.mjs";
const lookup=[
  ["P01","CHALK","paper"],["P02","MOSS","paper"],["P03","AMBER","paper"],
  ["C01","MOSS","cloth"],["C02","INDIGO","cloth"],["C03","SIENNA","cloth"],
  ["G01","AMBER","glaze"],["G02","SLATE","glaze"]
];
function oracle(raw,scope){
  if(typeof raw!=="string"||raw.length>24)return {kind:"invalid",key:"",ids:[]};
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 ";
  if([...raw].some(c=>!alphabet.includes(c)))return {kind:"invalid",key:"",ids:[]};
  const key=raw.split(" ").filter(Boolean).join(" ").toUpperCase();
  if(!key)return {kind:"invalid",key:"",ids:[]};
  const global=lookup.filter(([id,name])=>key===id||key===name||key===id+" "+name);
  const local=global.filter(x=>scope==="all"||x[2]===scope);
  if(local.length===1)return {kind:"known",key:local[0][0]+" "+local[0][1],ids:[local[0][0]]};
  if(local.length>1)return {kind:"ambiguous",key,ids:local.map(x=>x[0])};
  if(global.length)return {kind:"outside",key,ids:global.map(x=>x[0])};
  return {kind:"custom",key,ids:[]};
}
test("independent exact normalization and full catalogue/scope oracle",()=>{
  const queries=new Set(["",null,2," ","_","A".repeat(24),"A".repeat(25),"é","A\tB","A\n","A\r","Ａ","A\u00a0B"]);
  for(const [id,name] of lookup){
    for(const q of [id,name,id+" "+name]){
      for(const form of [q,q.toLowerCase()," "+q.toLowerCase().replaceAll(" ","  ")+" "])queries.add(form);
    }
  }
  const alphabet=["A","a","B","b","0"," ","_"];
  function walk(raw,rest){
    queries.add(raw);if(rest)for(const x of alphabet)walk(raw+x,rest-1);
  }
  walk("",4);
  let n=0;
  for(const raw of queries)for(const scope of filters){
    const expected=oracle(raw,scope),actual=classify(raw,scope);
    assert.deepEqual(actual,expected);
    const a=apply(initial,raw,scope),ok=["known","custom"].includes(expected.kind);
    assert.equal(eligible(actual),ok);
    const changed=ok&&(expected.kind!==initial.kind||expected.key!==initial.key);
    assert.equal(a.changed,changed);
    assert.deepEqual(a.next,changed?expected:initial);
    n++;
  }
  assert.ok(n>11000);
});
test("exact suggestions, ambiguity, custom bounds and receipts",()=>{
  for(const scope of filters){
    assert.deepEqual(suggested(scope).map(r=>r.key),lookup.filter(x=>scope==="all"||x[2]===scope)
      .map(x=>x[0]+" "+x[1]));
  }
  assert.equal(catalogue.length,8);
  assert.deepEqual(classify(" moss ","all"),{kind:"ambiguous",key:"MOSS",ids:["P02","C01"]});
  assert.deepEqual(classify(" moss ","cloth"),{kind:"known",key:"C01 MOSS",ids:["C01"]});
  assert.deepEqual(classify("c01","paper"),{kind:"outside",key:"C01",ids:["C01"]});
  assert.equal(normalize("  p02   moss "), "P02 MOSS");
  assert.equal(normalize("a".repeat(25)),null);
  assert.equal(receipt(initial),"known / P01 CHALK / P01");
  assert.ok(same(classify("chalk","all"),initial));
  assert.throws(()=>suggested("missing"),RangeError);
});
