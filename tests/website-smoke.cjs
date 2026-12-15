const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'reading-chrome-'));
const chrome=process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const server=spawn('python3',['-m','http.server','18763','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
const browser=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=18764','--user-data-dir='+profile,'--window-size=1440,900','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function retry(fn){let e;for(let i=0;i<100;i++){try{return await fn()}catch(x){e=x;await sleep(200)}}throw e}
(async()=>{
 let ws;
 try{
  await retry(()=>fetch('http://127.0.0.1:18764/json/version').then(r=>{if(!r.ok)throw Error('CDP');return r.json()}));
  const page=await fetch('http://127.0.0.1:18764/json/new?http://127.0.0.1:18763/',{method:'PUT'}).then(r=>r.json());
  ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result)}};
  const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,[r,j]);ws.send(JSON.stringify({id:n,method,params}))});
  const evalJS=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
  await retry(async()=>{assert.equal(await evalJS("document.querySelectorAll('.grade-card').length"),6)});
  assert.equal(await evalJS("document.querySelectorAll('.type-card').length"),4);
  assert.equal(await evalJS("document.querySelector('.brand').textContent.trim()"),'建功國小');
  assert.match(await evalJS("window.READING_CONFIG.teacherUrl"),/^https:\/\/script.google.com\//);
  const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/reading-home-test.png',Buffer.from(shot.data,'base64'));
  await evalJS("location.hash='#gallery'");await retry(async()=>assert.ok((await evalJS("document.querySelector('#sub').textContent")).includes('作品展示大廳')));
  const app=fs.readFileSync(path.join(root,'app.js'),'utf8');assert.match(app,/if\(match\)\{teacher\('grade',Number\(match\[1\]\)\);return\}/);
  const catalog=fs.readFileSync(path.join(root,'catalog.js'),'utf8');assert.equal((catalog.match(/"id": "G[1-6]-\d+"/g)||[]).length,36);
  const gradeView=fs.readFileSync(path.join(root,'backend/App.html'),'utf8');assert.ok(gradeView.includes("if(view==='grade'){gradePage(user);return}"));assert.ok(gradeView.includes('state.materials.filter(m=>m.bookId===b.id)'));
  const html=fs.readFileSync(path.join(root,'backend/App.html'),'utf8');
  const pdfCode=html.slice(html.indexOf('async function makePdf('),html.indexOf('function adminPage('));
  const pdf=await evalJS('(async()=>{const makePdf=new Function('+JSON.stringify(pdfCode+';return makePdf')+')();const c=document.createElement("canvas");c.width=400;c.height=300;c.getContext("2d").fillText("Test",20,30);const b=await new Promise(r=>c.toBlob(r,"image/png"));const f=new File([b],"test.png",{type:"image/png"});return (await makePdf([f,f],8000000)).pdf})()');
  const bytes=Buffer.from(pdf,'base64');assert.equal(bytes.subarray(0,8).toString(),'%PDF-1.4');assert.ok(bytes.includes(Buffer.from('/Count 2')));fs.writeFileSync('/tmp/reading-generated-test.pdf',bytes);
  await evalJS("location.hash='#grade/4'");await retry(async()=>assert.match(await evalJS('location.href'),/view=grade&grade=4/));
  console.log('Homepage, gallery, teacher grade routing, book/resource catalog and two-page image-to-PDF conversion passed.');
 }finally{if(ws)ws.close();browser.kill();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
