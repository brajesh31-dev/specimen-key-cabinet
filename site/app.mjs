import {catalogue,initial,suggested,classify,eligible,apply,receipt} from "./model.mjs";
const $=id=>document.getElementById(id);
let current=initial,appliedFilter="all",filter="all",history=[];
const svg=(tag,attrs,content)=>{
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  if(content)node.textContent=content;return node;
};
function paint(){
  const g=$("proof"),record=catalogue.find(r=>r.id===current.ids[0]);
  const color=record?.color||"#8f8775",group=record?.group||"custom";
  g.replaceChildren(svg("rect",{width:300,height:205,fill:"#f3e8d5"}),
    svg("rect",{x:14,y:14,width:272,height:177,fill:"none",stroke:"#332e2d"}));
  g.append(svg("rect",{x:34,y:28,width:232,height:29,fill:color,"data-group":group}));
  if(group==="paper")g.append(svg("rect",{x:82,y:76,width:136,height:64,fill:color,"data-shape":"paper"}));
  else if(group==="cloth")g.append(svg("path",{d:"M80 76h140l-25 64H55z",fill:color,"data-shape":"cloth"}));
  else if(group==="glaze")g.append(svg("circle",{cx:150,cy:108,r:35,fill:color,"data-shape":"glaze"}));
  else g.append(svg("rect",{x:82,y:76,width:136,height:64,fill:"none",stroke:color,
    "stroke-width":3,"stroke-dasharray":"5 4","data-shape":"custom"}));
  g.append(svg("text",{x:150,y:173,"font-family":"monospace","font-size":12,
    "text-anchor":"middle",fill:"#332e2d","data-key":current.key},current.key));
}
function options(){
  const rows=suggested(filter);
  $("suggestions").replaceChildren();$("visible-keys").replaceChildren();
  for(const row of rows){
    const option=document.createElement("option");option.value=row.key;option.label=row.name;
    $("suggestions").append(option);
    const li=document.createElement("li");li.textContent=row.key;$("visible-keys").append(li);
  }
  $("count-receipt").textContent=rows.length+" native suggestions";
}
function inspect(){
  const result=classify($("key").value,filter);
  let message="";
  if(result.kind==="invalid")message="Use 1–24 ASCII letters, digits or spaces; not blank.";
  if(result.kind==="ambiguous")message="Ambiguous: use the full key or choose a family.";
  if(result.kind==="outside")message="Known key outside the chosen family.";
  $("key").setCustomValidity(message);
  $("key").setAttribute("aria-invalid",message?"true":"false");
  $("error").textContent=message;
  $("draft-receipt").textContent=receipt(result);
  return result;
}
function render(){
  options();inspect();paint();$("applied-receipt").textContent=receipt(current);
  $("history").textContent=String(history.length);$("undo").disabled=!history.length;
}
$("key").addEventListener("input",inspect);
$("filter").addEventListener("change",()=>{filter=$("filter").value;options();inspect();});
$("form").addEventListener("submit",e=>{
  e.preventDefault();const result=inspect();
  if(!eligible(result)||!$("form").checkValidity()){
    $("status").textContent="Draft rejected; applied key unchanged.";$("key").focus();return;
  }
  const change=apply(current,$("key").value,filter);
  if(!change.changed){$("status").textContent="No applied change.";return;}
  history.push({value:current,filter:appliedFilter});current=change.next;appliedFilter=filter;
  render();$("status").textContent="Key applied locally.";
});
$("undo").addEventListener("click",()=>{
  if(!history.length)return;const old=history.pop();current=old.value;appliedFilter=old.filter;
  filter=appliedFilter;$("filter").value=filter;$("key").value=current.key;render();
  $("status").textContent="Previous key and filter restored.";
});
$("reset").addEventListener("click",()=>{
  current=initial;history=[];appliedFilter="all";filter="all";
  $("filter").value=filter;$("key").value=current.key;render();$("status").textContent="Initial key restored.";
});
$("key").value=current.key;render();
