/* شجره‌نامه من ـ ۷-ب: نمودار اجداد، نوادگان و مسیر نسبت */
(function(g){
const W=140,H=84,GX=14,GY=46,NS='http://www.w3.org/2000/svg';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065F\u0640\u200c\s]/g,'');
let st={mode:'down',root:null,gen:3},path=null,from=null;
function open(id){from=id;path=null}

/* ---------- چیدمان: x واحدِ ستون، y شماره نسل ---------- */
function tree(t,root,gen,up){
 const nodes=[],edges=[],seen=new Set();let col=0;
 const next=i=>up?['father','mother'].map(r=>t.parent(i,r)).filter(Boolean):t.byAge([...new Set(t.childrenOf(i))]);
 const walk=(i,d)=>{const n={id:i,y:up?-d:d};nodes.push(n);
  const again=seen.has(i);seen.add(i);const kids=next(i);
  if(again){n.again=true;n.x=col++;return n}
  if(!kids.length||d+1>=gen){n.more=kids.length>0;n.x=col++;return n}
  const c=kids.map(k=>walk(k,d+1));n.x=(c[0].x+c[c.length-1].x)/2;for(const k of c)edges.push(up?[k,n]:[n,k]);return n};
 walk(root,0);return {nodes,edges}}

/* مسیر نسبت: هر نسل یک ردیف؛ والد مشترکِ خواهر و برادرها هم نشان داده می‌شود */
function route(t,start,steps){
 const nodes=[{id:start,y:0,x:0,on:true}],edges=[];let prev=nodes[0],x=0;
 for(const s of steps){const k=s.k,n={id:s.id,on:true,y:prev.y+(k==='U'?-1:k==='D'?1:0)};
  x+=k==='U'||k==='D'?.6:1;n.x=x;
  if(k==='B'){const common=['father','mother'].map(r=>t.parent(prev.id,r)).filter(p=>p&&(t.parent(s.id,'father')===p||t.parent(s.id,'mother')===p));
   if(common.length){common.forEach((p,j)=>{const c={id:p,y:prev.y-1,x:x-.5+(common.length>1?(j-.5)*1.05:0),on:false};nodes.push(c);edges.push([c,prev,'on'],[c,n,'on'])})}
   else edges.push([prev,n,'side'])}
  else if(k==='S')edges.push([prev,n,'wed']);
  else edges.push(k==='U'?[n,prev,'on']:[prev,n,'on']);
  nodes.push(n);prev=n}
 return {nodes,edges}}

function lines(text,max){const out=[''];for(const w of text.split(' ')){const l=out[out.length-1];if(!l)out[out.length-1]=w;else if((l+' '+w).length<=max)out[out.length-1]=l+' '+w;else out.push(w)}
 if(out.length>3){out.length=3;out[2]+='…'}return out}

function draw(t,box,data){
 const say=t.sayyidSet(),{nodes,edges}=data,minX=Math.min(...nodes.map(n=>n.x)),maxX=Math.max(...nodes.map(n=>n.x)),minY=Math.min(...nodes.map(n=>n.y));
 /* راست به چپ: نفر نخست سمت راست */
 for(const n of nodes){n.px=(maxX-n.x)*(W+GX);n.py=(n.y-minY)*(H+GY)}
 const width=(maxX-minX)*(W+GX)+W,height=Math.max(...nodes.map(n=>n.py))+H;
 const link=([a,b,kind])=>{const cls=kind?' class="'+kind+'"':'';
  if(kind==='wed'||kind==='side'){const [l,r]=a.px<b.px?[a,b]:[b,a];return `<path${cls} d="M${l.px+W} ${l.py+H/2}L${r.px} ${r.py+H/2}"/>`}
  const x1=a.px+W/2,y1=a.py+H,x2=b.px+W/2,y2=b.py,m=y2-GY/2;return `<path${cls} d="M${x1} ${y1}V${m}H${x2}V${y2}"/>`};
 const node=n=>{const p=t.person(n.id),name=lines(t.fullName(n.id,say),17);
  const wed=st.mode==='down'&&!path&&!n.again?t.marriagesOf(n.id).map(m=>m.a===n.id?m.b:m.a):[];
  const small=n.again?'(بالاتر آمده است)':wed.length?'همسر: '+t.person(wed[0]).first+(wed.length>1?' +'+(wed.length-1).toLocaleString('fa-IR'):''):'';
  const cls=['n',p.sex==='m'?'m':'f','ds'.includes(p.life)?'dead':'',n.on?'on':'',n.id===st.root&&!path?'main':''].join(' ');
  return `<g class="${cls}" data-id="${n.id}" transform="translate(${n.px} ${n.py})" tabindex="0" role="button"><title>${esc(t.fullName(n.id,say))}</title><rect width="${W}" height="${H}" rx="10"/>${name.map((l,i)=>`<text x="${W/2}" y="${21+i*17}">${esc(l)}</text>`).join('')}${small?`<text class="sub" x="${W/2}" y="${H-8}">${esc(lines(small,24)[0])}</text>`:''}${n.more?`<text class="sub" x="${W/2}" y="${H+14}">▼ ادامه دارد</text>`:''}</g>`};
 box.innerHTML=`<svg xmlns="${NS}" width="100%" height="100%" direction="rtl"><g class="edges">${edges.map(link).join('')}</g>${nodes.map(node).join('')}</svg>`;
 return {svg:box.firstChild,width,height:height+20,focus:nodes.find(n=>n.id===st.root)||nodes[0]}}

/* ---------- جابه‌جایی و بزرگ‌نمایی ---------- */
function viewer(box,d,open){
 const v={x:0,y:0,k:1},r=()=>box.getBoundingClientRect();
 const apply=()=>{const b=r();d.svg.setAttribute('viewBox',`${v.x} ${v.y} ${b.width/v.k} ${b.height/v.k}`)};
 const zoom=(f,cx,cy)=>{const b=r(),px=(cx??b.left+b.width/2)-b.left,py=(cy??b.top+b.height/2)-b.top,k=Math.min(2.5,Math.max(.15,v.k*f));
  v.x+=px/v.k-px/k;v.y+=py/v.k-py/k;v.k=k;apply()};
 const show=all=>{const b=r(),fit=Math.min(b.width/(d.width+20),b.height/(d.height+20));v.k=Math.min(1,all?fit:Math.max(fit,.9));
  const w=b.width/v.k,h=b.height/v.k;
  v.x=d.width<=w?(d.width-w)/2:Math.max(-10,Math.min(d.width+10-w,d.focus.px+W/2-w/2));
  v.y=d.height<=h?(d.height-h)/2:Math.max(-10,Math.min(d.height+10-h,d.focus.py+H/2-h/2));apply()};
 const pts=new Map();let moved=0,down=null;
 box.onpointerdown=e=>{if(!pts.size){moved=0;down=e.target.closest('g.n')?.dataset.id}pts.set(e.pointerId,e);box.setPointerCapture(e.pointerId)};
 box.onpointermove=e=>{const old=pts.get(e.pointerId);if(!old)return;
  if(pts.size===1){const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;moved+=Math.abs(dx)+Math.abs(dy);v.x-=dx/v.k;v.y-=dy/v.k;pts.set(e.pointerId,e);apply()}
  else{const o=[...pts.values()].find(p=>p.pointerId!==e.pointerId),before=Math.hypot(old.clientX-o.clientX,old.clientY-o.clientY),after=Math.hypot(e.clientX-o.clientX,e.clientY-o.clientY);
   moved+=99;pts.set(e.pointerId,e);if(before)zoom(after/before,(e.clientX+o.clientX)/2,(e.clientY+o.clientY)/2)}};
 box.onpointerup=e=>{pts.delete(e.pointerId);if(!pts.size&&down&&moved<8)open(down);if(!pts.size)down=null};
 box.onpointercancel=e=>{pts.delete(e.pointerId);down=null};
 box.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,e.clientX,e.clientY)};
 box.onkeydown=e=>{const id=e.target.closest('g.n')?.dataset.id;if(id&&e.key==='Enter')open(id)};
 show();return {zoom,show}}

/* ---------- صفحه ---------- */
function showPath(start,steps){path={start,steps};g.openPage('chart')}
function page(m,t){
 const say=t.sayyidSet(),name=i=>t.fullName(i,say),people=t.live('persons');
 const parents=i=>t.parentsOf(i).map(l=>(l.role==='father'?'پدر: ':'مادر: ')+name(l.parent)).join('، ')||'والدین ثبت نشده';
 const route_=path;path=null;let onPath=route_;
 /* از صفحه شخص: همان شخص محور نمودار است و دکمه بازگشت دارد */
 const back=from;from=null;if(back)st.root=back;
 if(!t.person(st.root))st.root=t.data.meta.get('root')?.value;
 if(!t.person(st.root))st.root=people[0]?.id;
 if(!st.root){m.innerHTML='<div class="box"><p>هنوز شخصی ثبت نشده است.</p></div>';return}
 m.innerHTML=`<div class="box chart">${back?'<button type="button" id="toperson">بازگشت به صفحه شخص</button>':''}<div class="cbar"><select id="cmode" aria-label="نوع نمودار"><option value="down">نوادگان</option><option value="up">اجداد</option></select>
 <select id="cgen" aria-label="تعداد نسل">${[2,3,4,5,6,8,30].map(n=>`<option value="${n}">${n===30?'همه نسل‌ها':n.toLocaleString('fa-IR')+' نسل'}</option>`).join('')}</select>
 <button type="button" id="cin" aria-label="بزرگ‌تر">＋</button><button type="button" id="cout" aria-label="کوچک‌تر">－</button><button type="button" id="cfit">کل نمودار</button></div>
 <input type="search" id="cq" autocomplete="off" placeholder="شخص محور نمودار…"><div id="cfound"></div><div id="cnote"></div><div id="cview"></div></div>`;
 scrollTo(0,0);
 const $=s=>m.querySelector(s),box=$('#cview');let view;
 const open_=i=>{g.PersonStore.next=i;g.openPage('people')};
 const render=()=>{
  $('#cmode').value=st.mode;$('#cgen').value=st.gen;$('#cq').value=name(st.root);$('#cfound').innerHTML='';
  $('#cmode').disabled=$('#cgen').disabled=!!onPath;
  $('#cnote').innerHTML=onPath?`<p>مسیر نسبت «${esc(name(onPath.start))}» و «${esc(name(onPath.steps[onPath.steps.length-1].id))}» <button type="button" id="cend">بستن مسیر</button></p>`:'';
  if(onPath)$('#cend').onclick=()=>{onPath=null;render()};
  box.style.height=Math.max(320,innerHeight-(box.getBoundingClientRect().top+scrollY)-24)+'px';
  path=onPath; /* فقط برای رسم */
  view=viewer(box,draw(t,box,onPath?route(t,onPath.start,onPath.steps):tree(t,st.root,st.gen,st.mode==='up')),open_);path=null;
  if(onPath)view.show(true)};
 if(back)$('#toperson').onclick=()=>open_(back);
 $('#cmode').onchange=e=>{st.mode=e.target.value;render()};$('#cgen').onchange=e=>{st.gen=+e.target.value;render()};
 $('#cin').onclick=()=>view.zoom(1.25);$('#cout').onclick=()=>view.zoom(.8);$('#cfit').onclick=()=>view.show(true);
 $('#cq').onfocus=()=>$('#cq').select();
 $('#cq').oninput=()=>{const q=norm($('#cq').value),l=q?people.filter(p=>norm(name(p.id)+(p.nick||'')).includes(q)):[];
  $('#cfound').innerHTML=l.slice(0,12).map(p=>`<div class="row"><span><b>${esc(name(p.id))}</b><small>${esc(parents(p.id))}</small></span><button type="button" data-p="${p.id}">انتخاب</button></div>`).join('')+(q&&!l.length?'<p>کسی پیدا نشد.</p>':'');
  $('#cfound').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.root=b.dataset.p;onPath=null;render()})};
 render()}
g.Chart={open,page,showPath,tree,route};
})(globalThis);
