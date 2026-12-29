const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/specimen-key-cabinet/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[],requests=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r));
  assert.equal((await p.goto(url)).status(),200);
  await p.getByRole("link",{name:"Enter the key bench ↗"}).click();
  const read=id=>p.locator("#"+id).textContent();
  const l=id=>p.locator("#"+id);
  const click=async id=>{
    if(width<=390)await l(id).tap();else await l(id).click();
  };
  const opts=()=>l("suggestions").locator("option").evaluateAll(els=>els.map(e=>e.value));
  const validity=()=>l("key").evaluate(el=>[el.checkValidity(),el.validity.valueMissing,
    el.validity.patternMismatch,el.validity.customError]);
  const shape=()=>p.locator("#proof [data-shape]").evaluate(el=>
    [el.getAttribute("data-shape"),el.getAttribute("fill")]);
  await p.waitForFunction(()=>document.querySelector("#proof [data-shape]"));
  assert.equal(await l("key").evaluate(el=>el.list===document.querySelector("#suggestions")),true);
  assert.deepEqual(await l("key").evaluate(el=>[el.required,el.maxLength,el.pattern]),
    [true,24,"[A-Za-z0-9 ]+"]);
  assert.deepEqual(await opts(),["P01 CHALK","P02 MOSS","P03 AMBER","C01 MOSS",
    "C02 INDIGO","C03 SIENNA","G01 AMBER","G02 SLATE"]);
  assert.deepEqual(await validity(),[true,false,false,false]);
  assert.equal(await read("applied-receipt"),"known / P01 CHALK / P01");
  assert.deepEqual(await shape(),["paper","#d5cbb4"]);
  await l("key").fill("  moss  ");
  assert.equal(await read("draft-receipt"),"ambiguous / MOSS / P02, C01");
  assert.deepEqual(await validity(),[false,false,false,true]);
  await click("apply");assert.equal(await read("history"),"0");
  assert.deepEqual(await shape(),["paper","#d5cbb4"]);
  await l("filter").selectOption("cloth");
  assert.deepEqual(await opts(),["C01 MOSS","C02 INDIGO","C03 SIENNA"]);
  assert.equal(await read("draft-receipt"),"known / C01 MOSS / C01");
  assert.deepEqual(await validity(),[true,false,false,false]);
  assert.equal(await read("count-receipt"),"3 native suggestions");
  await click("apply");assert.deepEqual(await shape(),["cloth","#4b796b"]);
  assert.equal(await p.locator("#proof [data-shape]").getAttribute("d"),"M80 76h140l-25 64H55z");
  assert.equal(await read("history"),"1");
  await l("key").fill("P02 MOSS");assert.equal(await read("draft-receipt"),"outside / P02 MOSS / P02");
  await click("apply");assert.equal(await read("history"),"1");
  await l("filter").selectOption("glaze");assert.deepEqual(await opts(),["G01 AMBER","G02 SLATE"]);
  await l("key").fill(" g02 ");await click("apply");
  assert.deepEqual(await shape(),["glaze","#6b7b80"]);
  assert.equal(await p.locator("#proof [data-shape]").getAttribute("r"),"35");
  await l("key").fill("study 9");assert.equal(await read("draft-receipt"),"custom / STUDY 9");
  assert.deepEqual(await validity(),[true,false,false,false]);
  await l("key").focus();await p.keyboard.press("Escape");await p.keyboard.press("Enter");
  await p.waitForFunction(()=>document.querySelector("#applied-receipt").textContent==="custom / STUDY 9");
  assert.deepEqual(await shape(),["custom","none"]);
  assert.equal(await p.locator("#proof [data-key]").textContent(),"STUDY 9");
  assert.equal(await read("history"),"3");
  await l("key").fill("");assert.deepEqual(await validity(),[false,true,false,true]);
  await l("key").fill("BAD_");assert.deepEqual(await validity(),[false,false,true,true]);
  await l("key").fill("    ");assert.deepEqual(await validity(),[false,false,false,true]);
  await l("key").fill("");await l("key").focus();await p.keyboard.type("A".repeat(25));
  assert.equal((await l("key").inputValue()).length,24);await p.keyboard.press("Escape");
  await click("undo");assert.deepEqual(await shape(),["glaze","#6b7b80"]);
  assert.equal(await l("filter").inputValue(),"glaze");assert.equal(await l("key").inputValue(),"G02 SLATE");
  await click("undo");assert.deepEqual(await shape(),["cloth","#4b796b"]);
  assert.equal(await l("filter").inputValue(),"cloth");
  await click("reset");assert.deepEqual(await shape(),["paper","#d5cbb4"]);
  assert.equal(await l("filter").inputValue(),"all");assert.equal(await read("history"),"0");
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  for(const route of ["","work.html","notes.html"]){
    assert.equal((await p.goto(url+route)).status(),200);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(r=>r.method()==="GET"&&r.url().startsWith(url)));
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
