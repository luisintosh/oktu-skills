<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wireframe</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600&display=swap">
<style>
:root{color-scheme:light;--ink:#161616;--mid:#595959;--edge:#bdbdbd;--line:#dedede;--page:#e9e9e9}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
body{margin:0;background:var(--page);color:var(--ink);font:16px/1.5 "Hanken Grotesk",system-ui,sans-serif;font-variant-numeric:tabular-nums}
h1,h2,h3,p,ol,ul{margin:0;padding:0}ol,ul{list-style:none}a{color:inherit;text-underline-offset:3px}b,h1,h2,h3{font-weight:600}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.wrap{max-width:1320px;margin:auto;padding:clamp(32px,4.5vw,64px) max(4vw,16px)}
/* the review page */
header{background:#fff}header .wrap{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:20px 64px}
.meta{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 24px;color:var(--mid);font-size:15px}.meta b,.how b{color:var(--ink)}
h1{font-size:clamp(34px,4.6vw,52px);line-height:1.04;letter-spacing:-.028em;max-width:16em;text-wrap:balance}
.intro{color:var(--mid);font-size:18px;max-width:58ch;margin-top:18px}.how{font-size:15px;color:var(--mid);display:grid;gap:12px;align-content:start}.how b{display:block}.how li{padding:3px 0 3px 16px;text-indent:-16px}.how li::before{content:"– "}
#check{background:#fff;border:3px solid var(--ink);padding:16px 24px;margin:16px}
.ask{background:var(--ink);color:#fff}.ask ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:32px 40px;margin-top:26px}
.ask li{border-top:1px solid #6a6a6a;padding-top:16px;display:grid;gap:10px;align-content:start}.ask h3{font-size:19px;line-height:1.25}.ask p,.ask a{color:#c9c9c9;font-size:15px}.ask p b{color:#fff}
section+section{border-top:1px solid #cdcdcd}h2{font-size:30px;line-height:1.1;letter-spacing:-.02em}.lead{color:var(--mid);margin:8px 0 28px;max-width:66ch}
.legend{display:flex;flex-wrap:wrap;gap:6px 26px;color:var(--mid);font-size:15px;margin-top:8px}
.goal{display:grid;grid-template-columns:168px minmax(0,1fr);gap:28px;padding:34px 0;border-top:1px solid #cdcdcd}.goal:first-of-type{margin-top:28px}.goal h3{font-size:20px;line-height:1.2}.goal>div>p{color:var(--mid);font-size:15px;margin-top:6px}
.path{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px 36px}.path.few{grid-template-columns:repeat(var(--n),minmax(0,1fr));margin-top:28px}
.step{position:relative;text-decoration:none;display:block}.goal .next::before{content:"\2192";position:absolute;left:-28px;top:19%;font-size:20px}
.thumb{display:block;position:relative;overflow:hidden;aspect-ratio:700/500;background:#fff;border:1px solid var(--edge);border-radius:9px;transition:transform .15s,box-shadow .15s}.step:hover .thumb{transform:translateY(-3px);box-shadow:0 16px 28px -18px rgb(0 0 0/.5)}
.key .thumb{border:2.5px solid var(--ink)}.off .thumb{border-style:dashed;border-color:#7a7a7a}
.sc{display:block;width:700px;transform-origin:0 0;transform:scale(var(--s,.33));container-type:inline-size;pointer-events:none}.sc .pin{display:none}.sc .app{min-height:500px}
.cap{display:flex;gap:8px;margin-top:10px;line-height:1.3;align-items:baseline}.cap i{font-style:normal;font-size:13px;font-weight:600;border:1.5px solid var(--ink);border-radius:4px;padding:0 5px;margin-left:auto;flex:none}.step small{display:block;color:var(--mid);font-size:14px;line-height:1.35;margin-top:3px}
.nav{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line)}.nav .wrap{padding-block:10px;display:flex;gap:10px 20px;align-items:center}.nav a{text-decoration:none;font-weight:600;padding:10px 12px;border-radius:8px;white-space:nowrap}.nav a:hover,.nav a[aria-current]{background:#e4e4e4}
.ids{display:flex;gap:2px;overflow-x:auto;flex:1}.ids a{padding:10px 8px;color:var(--mid);font-size:15px}.ids a:first-child{margin-left:auto}.ids a:last-child{margin-right:auto}.ids .k,.ids a[aria-current]{color:var(--ink)}.ids a.g{margin-left:14px}
.route{display:flex;flex-wrap:wrap;gap:4px 28px;color:var(--mid);font-size:15px;margin-bottom:12px}.route b{color:var(--ink)}
.more{display:flex;justify-content:space-between;gap:20px;align-items:baseline;text-decoration:none;background:#fff;border:1px solid var(--edge);border-radius:12px;padding:20px 24px;margin-top:40px}.more b{font-size:20px}.more:hover{border-color:var(--ink)}.more span{color:var(--mid)}
.board{display:grid;grid-template-columns:minmax(0,1fr) 288px;gap:36px;align-items:start}.crit{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:36px 48px}
.notes li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;padding:13px 0;border-top:1px solid #cdcdcd}.notes p{color:var(--mid);font-size:15px}.notes b{color:var(--ink);display:block;font-size:16px}
.states{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-content:start}.states>div{display:grid;gap:8px;grid-template-rows:auto 1fr}.states h3{font-size:15px}
.mini{background:#fff;border:1px solid var(--edge);border-radius:12px;padding:22px 18px;display:grid;gap:8px;justify-items:center;align-content:center;text-align:center;font-size:14px}.mini b{font-size:16px;line-height:1.25}.mini p{color:var(--mid);margin-bottom:6px}
.pin{border:1.5px dashed #6b6b6b;border-radius:99px;background:#fff;color:var(--ink);font:600 13px/1 "Hanken Grotesk",system-ui,sans-serif;padding:5px 7px;white-space:nowrap;flex:none;display:inline-block;margin-left:4px}.notes .pin{align-self:start;margin:0}
/* the drawn screens */
.win,.phone{background:#fff;border:1px solid var(--edge);border-radius:12px;overflow:hidden;container-type:inline-size;box-shadow:0 20px 44px -26px rgb(0 0 0/.4)}
.win::before{content:"";display:block;height:32px;border-bottom:1px solid var(--line);background:radial-gradient(circle,#cfcfcf 4px,transparent 4.5px) 10px 50%/16px 16px no-repeat,radial-gradient(circle,#cfcfcf 4px,transparent 4.5px) 26px 50%/16px 16px no-repeat,#fafafa}
.phone{border:6px solid #2b2b2b;border-radius:32px}.phone .pin{display:none}
.app{display:grid;grid-template-columns:minmax(0,1fr);min-height:468px;position:relative;font-size:14px;line-height:1.4}.app.s{grid-template-columns:168px minmax(0,1fr)}.app.t{grid-template-rows:auto 1fr}
.side{background:#fafafa;border-right:1px solid var(--line);padding:18px 12px}.side li{padding:8px 10px;border-radius:7px;color:var(--mid)}.side .on{background:#e4e4e4;color:var(--ink);font-weight:600}.side .logo{margin:0 8px 20px}
.t>.side{display:flex;gap:4px;border:0;border-bottom:1px solid var(--line);padding:12px 20px;align-items:center}.t>.side .logo{margin:0 14px 0 0}
.logo,.img{background:linear-gradient(to top right,transparent 49.5%,#a0a0a0 49.5% 50.5%,transparent 50.5%),linear-gradient(to bottom right,#f6f6f6 49.5%,#a0a0a0 49.5% 50.5%,#f6f6f6 50.5%);border:1px solid #a0a0a0}.app .logo{width:34px;height:34px;padding:0;border-radius:0;flex:none}
.img{display:grid;place-items:center;height:var(--h,140px);border-radius:6px}.img span{background:#fff;padding:3px 9px;border-radius:4px;color:var(--mid);font-size:13px}
.main,.col,.box,.dlg,.card{display:flex;flex-direction:column;gap:14px}.main{padding:22px 24px}
.bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar.lead1>:first-child{margin-right:auto}.foot{margin-top:auto;padding-top:6px}.foot>:only-child,.foot>.pin:first-child{margin-left:auto}
.app h3{font-size:22px;letter-spacing:-.01em;line-height:1.2}.app p{line-height:1.45}.mute,.app small{color:var(--mid);font-size:13px}.app small{display:block;font-weight:400}.u{text-decoration:underline;text-underline-offset:3px}
.find{border:1px solid var(--edge);border-radius:8px;padding:9px 12px;color:var(--mid);min-width:180px;white-space:nowrap}
.menu{border:1px solid var(--edge);border-radius:8px;padding:6px 10px;font-size:13px;font-weight:600;margin:0!important}
.tabs{display:flex;flex-wrap:wrap;gap:0 18px;border-bottom:1px solid var(--line);color:var(--mid)}.tabs span:not(.pin){padding:8px 0;white-space:nowrap}.tabs .on{color:var(--ink);font-weight:600;box-shadow:inset 0 -2px var(--ink)}.tabs .pin{align-self:center;margin-left:4px}
.tbl{display:grid;grid-template-columns:minmax(0,1fr) repeat(var(--c),minmax(0,auto));column-gap:20px}.row{display:grid;grid-template-columns:subgrid;grid-column:1/-1;align-items:center;padding:11px 6px;border-bottom:1px solid #e8e8e8}.row.head{color:var(--mid);font-size:13px;padding-block:8px}.row.y{background:#f2f2f2}
.first{display:flex;gap:10px;align-items:center}.r{text-align:right}.pill{border:1px solid var(--edge);border-radius:99px;padding:2px 9px;font-size:13px;white-space:nowrap;display:inline-block}.pill.k{border-color:var(--ink);font-weight:600}
.btn{border:1px solid #9a9a9a;border-radius:8px;padding:9px 14px;font-weight:600;font-size:14px;text-align:center;white-space:nowrap;background:#fff;display:inline-block}.btn.go{background:var(--ink);border-color:var(--ink);color:#fff}.row .btn{padding:6px 11px}.acts{margin-top:7px}
.ck{width:18px;height:18px;border:1.5px solid #8a8a8a;border-radius:5px;display:grid;place-items:center;flex:none}.ck.y{background:#5c5c5c;border-color:#5c5c5c}.ck.y::after{content:"";width:9px;height:5px;border:solid #fff;border-width:0 0 2px 2px;transform:translateY(-1px) rotate(-45deg)}
.fields,.opts{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px;align-items:end}.lb{font-weight:600;font-size:13px;display:grid;gap:5px}.in{border:1px solid var(--edge);border-radius:8px;padding:10px 12px;font-weight:400;font-size:14px;background:#fff}.in.ph{color:var(--mid)}.in.tall{min-height:84px}
.opt{border:1px solid var(--edge);border-radius:8px;padding:11px 12px;background:#fff}.opt.on{outline:2px solid var(--ink);outline-offset:-1px;font-weight:600}
.sum{display:grid;gap:5px;width:220px;margin-left:auto}.sum span{display:flex;justify-content:space-between;gap:12px}.sum :last-child{font-size:17px;font-weight:600}.sum>:last-child:not(:first-child){border-top:1px solid var(--edge);padding-top:7px}
.box{border:1px solid var(--edge);border-radius:10px;padding:18px;background:#fff}.split{display:grid;grid-template-columns:var(--cols);gap:22px;align-items:start}
.grid{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px}.cell{border:1px solid var(--edge);border-radius:8px;padding:10px 12px;min-height:64px;overflow-wrap:anywhere}.many{gap:0;border:solid var(--line);border-width:1px 0 0 1px}.many .cell{border:solid var(--line);border-width:0 1px 1px 0;border-radius:0;padding:7px 8px;min-height:62px}.cell.on{background:#ececec;font-weight:600}
.chart{display:flex;align-items:end;gap:8px;height:130px;border-bottom:1px solid var(--edge)}.chart i{flex:1;background:#c9c9c9;height:var(--v);border-radius:3px 3px 0 0}.chart i:last-child{background:#5c5c5c}
.solo{place-items:center;padding:32px 20px;background:#fafafa}.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:26px;width:min(100%,370px)}.card>.btn.go,.card>.bar>.btn.go:only-child{width:100%}
.veil{position:absolute;inset:0;background:rgb(90 90 90/.42);display:grid;place-items:center;padding:20px}.dlg{background:#fff;border-radius:14px;padding:24px;width:min(100%,500px)}
.narrow{display:none!important}
@container (max-width:560px){.narrow{display:block!important}.wide{display:none!important}.app.s{grid-template-columns:minmax(0,1fr)}.app{min-height:520px}.app>.side{display:none}.main{padding:20px 14px}.solo{padding:20px 14px}.card{padding:20px 16px}.app h3{font-size:19px}
.find{width:100%;order:1}.tbl{grid-template-columns:minmax(0,1fr) auto;column-gap:12px}.split{grid-template-columns:minmax(0,1fr)!important}.fields.lots,.opts{grid-template-columns:repeat(min(var(--n),2),minmax(0,1fr))}.sum{width:100%}.btn{padding:8px 11px}.foot .btn,.dlg .bar .btn{flex:1 1 100%}.dlg .bar .go{order:-1}.veil{place-items:end stretch;padding:0}.dlg{border-radius:18px 18px 0 0;padding:20px 16px;width:100%}.grid:not(.many){grid-template-columns:repeat(min(var(--n),2),minmax(0,1fr))}.many .cell{padding:5px 3px;min-height:46px;font-size:11px;overflow-wrap:normal}.many small{height:6px;width:6px;border-radius:9px;background:#5c5c5c;font-size:0;margin-top:4px}.box{padding:14px}}
/* phone apps */
.mob .win{display:none}.mob .board{grid-template-columns:288px minmax(0,1fr)}.mob .crit{grid-column:auto}.mob .thumb{aspect-ratio:300/560}.mob .sc{width:300px}.mob .sc .app{min-height:560px}.mob .app{grid-template-rows:1fr auto}.mob .app>.side{display:flex;order:2;border:0;border-top:1px solid var(--line);padding:8px 6px;justify-content:space-around;font-size:12px}.mob .side .logo,.mob .menu{display:none!important}.mob .side li{padding:8px 6px}.mob .phone .app{min-height:560px}.mob .path{grid-template-columns:repeat(5,minmax(0,1fr))}.mob .path.few{grid-template-columns:repeat(var(--n),minmax(0,240px))}
@media(max-width:1020px){header .wrap,.crit{grid-template-columns:minmax(0,1fr)}.board{grid-template-columns:288px minmax(0,1fr)}.win{grid-column:1/-1}.crit{grid-column:auto;gap:24px}}
@media(max-width:900px){.goal{grid-template-columns:minmax(0,1fr);gap:18px}}
@media(max-width:680px){.path,.mob .path{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 16px}.path.few{grid-template-columns:minmax(0,1fr)}.goal .next::before,.nav .ids,.win{display:none}.board,.mob .board{grid-template-columns:minmax(0,1fr)}.phone{width:min(100%,300px);justify-self:center}.nav .wrap{justify-content:space-between;gap:6px}.nav a{padding:10px 8px}.more{flex-direction:column;gap:4px}}
@media(prefers-reduced-motion:reduce){.thumb{transition:none}}
</style></head><body>
<div id="map"></div><div id="screen" hidden><nav class="nav" aria-label="Screens"><div class="wrap" id="nav"></div></nav><main class="wrap" id="one"></main></div>
<script>
addEventListener("DOMContentLoaded",async()=>{
const $=i=>document.getElementById(i), bad=[], P={assume:[],ask:[]}, G=[], S={}, ids=[];
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"), cut=s=>s.split("|").map(x=>x.trim());
/* reading the text */
const PAGE=["title","about","date","later","assume","ask","nav","topnav","device"], INFO=["lead","note","empty","error","on","bare","nav","topnav"],
 DRAW=["head","title","text","small","label","bar","foot","field","area","choose","tabs","cols","row","total","image","chart","grid","split","then","box","dialog","end","html"];
let cur=null, grp=null;
$("src").textContent.replace(/^\n/,"").split("\n").forEach((raw,i)=>{
 const l=raw.trim(), n=i+1; if(!l)return; let m;
 if(m=l.match(/^##\s+(\w+)([*~]*)\s+(.*)$/)){const [t,via=""]=cut(m[3]);if(S[m[1]])bad.push(`line ${n}: screen ${m[1]} is there twice`);
  cur=S[m[1]]={id:m[1],key:m[2].includes("*"),off:m[2].includes("~"),t,via,L:[],note:[],n};ids.push(m[1]);if(grp)grp.a.push(m[1]);cur.g=grp;return}
 if(m=l.match(/^#\s+(\w+)\s+(.*)$/)){const [t,p=""]=cut(m[2]);G.push(grp={l:m[1],t,p,a:[]});cur=null;return}
 let k,v; if(/^-\s/.test(l)){k="row";v=l.slice(2)}else if(l[0]==="["){k="bar";v=l}else{m=l.match(/^([a-z]+)(?::\s*(.*))?$/);k=m?.[1];v=m?.[2]??""}
 if(!cur){if(!PAGE.includes(k))return bad.push(`line ${n}: "${l.slice(0,30)}" is not a page line`);Array.isArray(P[k])?P[k].push(v):P[k]=v;return}
 if(INFO.includes(k))k==="note"?cur.note.push(cut(v)):cur[k]=v||true;else if(DRAW.includes(k))cur.L.push({k,v,n});else bad.push(`line ${n}: "${l.slice(0,30)}" is not a part`)});
/* drawing */
const inl=(s,id)=>esc(s).replace(/\[\[(.+?)\]\]/g,'<span class="btn go">$1</span>').replace(/\[\?(.+?)\]/g,'<span class="find">$1</span>').replace(/\[([^\]]{2,})\]/g,'<span class="btn">$1</span>')
 .replace(/&lt;(.+?)(!?)&gt;/g,(_,a,b)=>`<span class="pill${b?" k":""}">${a}</span>`).replace(/(^|\s)_(.+?)_(?=\s|$|[.,])/g,'$1<span class="u">$2</span>').replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\{(\d+)\}/g,(_,n)=>`<span class="pin">${id}.${n}</span>`);
const two=(s,id)=>{const [a,...b]=s.replace(/^(small|text|label): /,"").split(" // ");return inl(a,id)+b.map(x=>`<small>${inl(x,id)}</small>`).join("")};
const plain=s=>esc(s.replace(/\{\d+\}|[\[\]<>*]|!(?=>)/g,"").replaceAll(" // ",", ").trim());
const wrapItem=(s,id)=>{const h=inl(s,id);return/^<span[^>]*>[^<]*<\/span>$/.test(h)?h:`<span>${two(s,id)}</span>`};
const items=(v,id)=>cut(v).filter(Boolean).map(x=>wrapItem(x,id)).join("");
function draw(s){
 const id=s.id, L=s.L; let i=0, over="", seen=0;
 const table=()=>{let H=null;if(L[i].k==="cols")H=cut(L[i++].v);const R=[];while(L[i]?.k==="row")R.push(cut(L[i++].v));
  const w=Math.max(H?.length||0,...R.map(r=>r.length)), right=j=>H?H[j]?.startsWith(">"):j>0&&j===w-1, k0=H?H.findIndex((_,j)=>right(j)):-1, keep=k0>0?k0:w-1;
  const cells=(r,h)=>Array.from({length:w},(_,j)=>{let c=r[j]||"";if(h)c=c.replace(/^>/,"");
   if(!j){const m=c.match(/^\[([ x])\]\s*(.*)$/), out=h?[]:r.filter((x,q)=>q&&q!==keep&&x), acts=out.filter(x=>/^\[/.test(x)), rest=out.filter(x=>!/^\[/.test(x)).map(plain);
    return`<span class="first">${m?`<span class="ck${m[1]==="x"?" y":""}"></span>`:""}<span>${two(m?m[2]:c,id)}${rest.length?`<small class="narrow">${rest.join(" · ")}</small>`:""}${acts.length?`<span class="narrow acts">${acts.map(x=>inl(x,id)).join(" ")}</span>`:""}</span></span>`}
   return`<span class="${right(j)?"r":""}${j===keep?"":" wide"}">${two(c,id)}</span>`}).join("");
  return`<div class="tbl" style="--c:${Math.max(w-1,0)}">${H?`<div class="row head">${cells(H,1)}</div>`:""}${R.map(r=>`<div class="row${/^\[x\]/.test(r[0])?" y":""}">${cells(r)}</div>`).join("")}</div>`};
 const go=(stop,open)=>{let h="";
  while(i<L.length){const {k,v,n}=L[i];if(stop.includes(k))return h;if(k==="cols"||k==="row"){h+=table();continue}i++;const c=cut(v).filter(Boolean);
   if(k==="head")h+=`<div class="bar lead1">${s.solo||!s.bars||h||seen++?"":'<span class="narrow menu">Menu</span>'}<h3 style="margin-right:auto">${inl(c[0]||"",id)}</h3>${c.slice(1).map(x=>wrapItem(x,id)).join("")}</div>`;
   else if(k==="title")h+=`<h3>${inl(v,id)}</h3>`;else if(k==="text")h+=`<p>${two(v,id)}</p>`;else if(k==="small")h+=`<p class="mute">${inl(v,id)}</p>`;else if(k==="label")h+=`<b>${inl(v,id)}</b>`;
   else if(k==="bar"||k==="foot")h+=`<div class="bar${c.length>1&&c[0][0]!=="{"?" lead1":""}${k==="foot"?" foot":""}">${items(v,id)}</div>`;
   else if(k==="field"||k==="area")h+=`<div class="fields${c.length>2?" lots":""}" style="--n:${c.length}">${c.map(x=>{const [a,...b]=x.split("=");return`<span class="lb"><span>${inl(a.trim().replace(/\s*:$/,""),id)}</span><span class="in${k==="area"?" tall":""}${b.length?"":" ph"}">${b.length?inl(b.join("=").trim(),id):"&nbsp;"}</span></span>`}).join("")}</div>`;
   else if(k==="choose")h+=`<div class="opts" style="--n:${c.length}">${c.map(x=>`<span class="opt${/^\*[^*]/.test(x)?" on":""}">${two(x.replace(/^\*(?!\*)/,""),id)}</span>`).join("")}</div>`;
   else if(k==="tabs")h+=`<div class="tabs">${c.map(x=>/^\{\d+\}$/.test(x)?inl(x,id):`<span class="${x[0]==="*"?"on":""}">${inl(x.replace(/^\*/,""),id)}</span>`).join("")}</div>`;
   else if(k==="total")h+=`<div class="sum">${c.map(x=>{const [a,b=""]=x.split("=");return`<span>${inl(a.trim(),id)}<b>${inl(b.trim(),id)}</b></span>`}).join("")}</div>`;
   else if(k==="image")h+=`<div class="img" style="--h:${parseInt(c[1])||140}px"><span>${inl(c[0]||"Image",id)}</span></div>`;
   else if(k==="chart"){const d=(c[1]||"3 5 4 6 8").split(/\s+/).map(Number),x=Math.max(...d);h+=`<b>${inl(c[0]||"",id)}</b><div class="chart">${d.map(q=>`<i style="--v:${q/x*100}%"></i>`).join("")}</div>`}
   else if(k==="grid"){const m=parseInt(v)||3;let q=[];while(L[i]?.k==="row")q.push(...cut(L[i++].v));h+=`<div class="grid${m>5?" many":""}" style="--n:${m}">${q.map(x=>`<div class="cell${/^\*[^*]/.test(x)?" on":""}">${two(x.replace(/^\*(?!\*)/,""),id)}</div>`).join("")}</div>`}
   else if(k==="split"){const r=v.trim()?v.trim().split(/\s+/):["1","1"];h+=`<div class="split" style="--cols:${r.map(x=>`minmax(0,${parseFloat(x)||1}fr)`).join(" ")}"><div class="col">${go(["then","end"],n)}</div>`;while(L[i]?.k==="then"){const o=L[i++].v==="desktop"?" wide":"";h+=`<div class="col${o}">${go(["then","end"],n)}</div>`}h+="</div>";shut(n)}
   else if(k==="box"){h+=`<div class="box">${v?`<b>${inl(v,id)}</b>`:""}${go(["end"],n)}</div>`;shut(n)}
   else if(k==="dialog"){over+=`<div class="veil"><div class="dlg"><h3>${inl(v,id)}</h3>${go(["end"],n)}</div></div>`;shut(n)}
   else if(k==="html")h+=v;else bad.push(`line ${n}: "${k}" closes nothing`)}
  return h};
 const shut=n=>{if(L[i]?.k==="end")i++;else bad.push(`line ${n}: this part has no "end"`)};
 s.solo=!!s.bare;const top=s.topnav??(s.nav?null:P.topnav), menu=s.solo?null:top||s.nav||P.nav, N=menu&&menu!=="none"?cut(menu):[];s.bars=N.length;
 const body=go([]), on=typeof s.on==="string"?s.on:N[0];if(N.length&&!N.includes(on))bad.push(`line ${s.n}: ${id} is on "${on}", which the navigation doesn't have`);
 if(s.solo)return`<div class="app solo"><div class="card">${body}</div>${over}</div>`;
 return`<div class="app${N.length?top?" t":" s":""}">${N.length?`<ul class="side"><li class="logo"></li>${N.map(x=>`<li${x===on?' class="on"':""}>${esc(x)}</li>`).join("")}</ul>`:""}<div class="main">${body}</div>${over}</div>`}
/* the page */
for(const s of Object.values(S)){s.h=draw(s);const src=s.L.map(l=>l.v).join("\n"), pins=[...src.matchAll(/\{(\d+)\}/g)].map(m=>+m[1]);
 if((src.match(/\[\[/g)||[]).length>1)bad.push(`${s.id}: more than one main action`);
 s.note.forEach((_,i)=>pins.includes(i+1)||bad.push(`${s.id}: note ${i+1} has no {${i+1}} on the drawing`));pins.forEach(p=>s.note[p-1]||bad.push(`${s.id}: {${p}} has no note`))}
const flow=G.length>0, A=Object.values(S), mob=P.device==="phone";document.body.classList.toggle("mob",mob);document.title=P.title||"Wireframe";if(!A.length)bad.push("no screens");
const state=(k,v)=>{if(!v)return"";const [a,b="",c]=cut(v);return`<div><h3>${k}</h3><div class="mini"><b>${esc(a)}</b><p>${esc(b)}</p>${c?`<span class="btn go">${esc(c)}</span>`:""}</div></div>`};
const board=s=>`<div class="board"><div class="win">${s.h}</div><div class="phone">${s.h}</div>${s.note.length||s.empty||s.error?`<div class="crit"><ol class="notes">${s.note.map(([a,b=""],i)=>`<li><span class="pin">${s.id}.${i+1}</span><p><b>${esc(a)}</b>${esc(b)}</p></li>`).join("")}</ol><div class="states">${state("Empty",s.empty)}${state("Error",s.error)}</div></div>`:""}</div>`;
const step=(s,i,tag)=>`<a class="step${s.key?" key":""}${s.off?" off":""}${i&&!s.off?" next":""}" href="#${s.id}"><span class="thumb" aria-hidden="true"><span class="sc">${s.h}</span></span><span class="cap"><b>${s.id}</b><span>${esc(s.t)}</span>${s.key?`<i>${tag}</i>`:""}</span><small>${esc(s.via)}</small></a>`;
const Q=P.ask.map((v,i)=>{const [q,a="",w="",x="",to]=cut(v);if(to&&!S[to])bad.push(`Q${i+1} points at ${to}, which doesn't exist`);return`<li><h3>Q${i+1}. ${esc(q)}</h3><p><b>Recommended: ${esc(a)}</b> ${esc(w)}</p>${x?`<p>Instead: ${esc(x)}</p>`:""}${S[to]?`<a href="#${to}">See ${to} ${esc(S[to].t)}</a>`:""}</li>`}).join("");
const eg=A.find(s=>s.note.length)?.id||"A", drawn=A.filter(s=>s.empty||s.error).map(s=>s.id), keys=A.filter(s=>s.key).length;
$("map").innerHTML=`<header><div class="wrap"><p class="meta"><b>${flow?"Wireflow":"Wireframe"} for review</b>${P.date?`<span>${esc(P.date)}</span>`:""}<span>Sample data</span></p><div><h1>${esc(P.title||"")}</h1><p class="intro">${esc(P.about||"")}</p></div>
<div class="how">${P.assume.length?`<div><b>Assumed, correct me</b><ul>${P.assume.map(a=>`<li>${esc(a)}</li>`).join("")}</ul></div>`:""}<p><b>How to reply</b>${flow?`${Q?"“Q1 yes” or ":""}“${eg}.1: move it up”.`:`“Go with ${(A.find(s=>s.key)||A[0]||{id:"A"}).id}” or “${eg}.1: move it up”.`}</p>${P.later?`<p><b>Not in this round</b>${esc(P.later)}</p>`:""}</div></div></header>
<section><div class="wrap">${flow?`<h2>The map</h2><p class="legend"><span>${A.length} screens, ${keys} key. Select one to open it.</span><span><b>Thick frame:</b> key screen, with notes</span>${A.some(s=>s.off)?"<span><b>Dashed frame:</b> side path, or seen by someone else</span>":""}</p>${G.map(g=>`<div class="goal"><div><h3>${g.l}. ${esc(g.t)}</h3><p>${esc(g.p)}</p></div><div class="path">${g.a.map((id,i)=>step(S[id],i,"Key")).join("")}</div></div>`).join("")}<p class="legend">${drawn.length?`Empty and error states are drawn for ${drawn.join(", ")}. The rest come next round.`:""}</p>`
 :`<h2>${A.length>1?"Side by side":"The screen"}</h2><div class="path few" style="--n:${A.length}">${A.map((s,i)=>step(s,i,"Recommended")).join("")}</div>`}</div></section>${Q?`<div class="ask"><div class="wrap"><h2>Decisions needed</h2><ol>${Q}</ol></div></div>`:""}${flow?"":A.map(s=>`<section id="${s.id}"><div class="wrap"><h2>${s.id}. ${esc(s.t)}</h2><p class="lead">${esc(s.lead||s.via)}</p>${board(s)}</div></section>`).join("")}`;
const ro=new ResizeObserver(es=>{for(const e of es)e.target.style.setProperty("--s",e.contentRect.width/(mob?300:700))});document.querySelectorAll(".thumb").forEach(t=>ro.observe(t));
if(flow){let y=0;const show=()=>{const id=location.hash.slice(1), s=S[id], was=!$("map").hidden;
 if(s){if(was)y=scrollY;const k=ids.indexOf(id), nx=ids[k+1], ln=(i,t)=>i?`<a href="#${i}">${t}</a>`:"";
  $("nav").innerHTML=`<a href="#map">← Map</a><div class="ids">${G.map((g,j)=>g.a.map((i,n)=>`<a href="#${i}" class="${S[i].key?"k":""}${j&&!n?" g":""}" ${i===id?'aria-current="page"':""} title="${esc(S[i].t)}">${i}</a>`).join("")).join("")}</div><div style="white-space:nowrap">${ln(ids[k-1],"Previous")}${ln(nx,"Next")}</div>`;
  $("one").innerHTML=`<p class="route"><span><b>${s.g?`${s.g.l}. ${esc(s.g.t)}`:""}</b></span><span>${esc(s.via)}</span>${s.key?"<span><b>Key screen</b></span>":""}</p><h2 tabindex="-1" style="outline:0">${id}. ${esc(s.t)}</h2><p class="lead">${esc(s.lead===true?"":s.lead||"")}</p>${board(s)}<a class="more" href="#${nx||"map"}"><b>${nx?`Next: ${nx}. ${esc(S[nx].t)}`:"Back to the map"}</b><span>${nx?esc(S[nx].via):"That was the last screen"}</span></a>`;
  $("map").hidden=true;$("screen").hidden=false;scrollTo(0,0);$("one").querySelector("h2").focus({preventScroll:true});document.querySelector(".ids [aria-current]").scrollIntoView({block:"nearest",inline:"center"})}
 else{$("screen").hidden=true;$("map").hidden=false;if(!was)scrollTo(0,y)}};
 addEventListener("hashchange",show);addEventListener("keydown",e=>{const k=ids.indexOf(location.hash.slice(1));if(k<0||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==="ArrowRight"&&ids[k+1])location.hash=ids[k+1];if(e.key==="ArrowLeft"&&k)location.hash=ids[k-1];if(e.key==="Escape")location.hash="map"});show()}
/* the page checks itself: "ok" or the list of problems, on the root element */
await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]);
for(const s of A)for(const [c,w] of mob?[["phone",288]]:[["win",880],["phone",288]]){const b=document.createElement("div");b.className=c;b.style.cssText=`position:absolute;left:0;top:0;visibility:hidden;width:${w}px`;b.innerHTML=s.h;document.body.append(b);const R=b.getBoundingClientRect(), hit=new Set;
 for(const e of b.querySelectorAll("*")){const r=e.getBoundingClientRect();if(!r.width||e.closest(".pin"))continue;if(r.right>R.right+1||r.left<R.left-1||(e.scrollWidth>e.clientWidth+1&&e.clientWidth&&getComputedStyle(e).display!=="inline"))if(![...hit].some(h=>h.contains(e)||e.contains(h)))hit.add(e)}
 const d=b.querySelector(".dlg"), a=b.querySelector(".app");if(d&&d.offsetHeight>a.offsetHeight)hit.add(d);
 for(const e of hit)bad.push(`${s.id} on ${c==="win"?"desktop":"phone"}: "${e.textContent.trim().slice(0,32)}" doesn't fit`);b.remove()}
if(document.documentElement.scrollWidth>innerWidth+1)bad.push("the page scrolls sideways");
document.documentElement.dataset.check=bad.length?bad.join("; "):"ok";
if(bad.length){const o=document.createElement("div");o.id="check";o.innerHTML=`<b>This page has ${bad.length} problem${bad.length>1?"s":""} to fix</b><ul>${bad.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`;document.body.prepend(o)}
});
</script>
<script type="text/plain" id="src">
