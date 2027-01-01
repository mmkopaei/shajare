/* شجره‌نامه من ـ ۷-الف: موتور نسبت
   مسیر = بالا(U)* ، خواهر و برادر(B)؟ ، پایین(D)* ؛ و برای سببی یک همسر(S) در ابتدا و/یا انتها */
(function(g){
const MAX=7;
const ez=x=>/[او]$/.test(x)?x+'ی':/ه$/.test(x)?x+'\u200cی':x;
const of=(x,y)=>ez(x)+' '+y;

function graph(t){
 const ids=t.live('persons').map(p=>p.id),sex={},U={},D={},B={},S={};
 for(const i of ids){sex[i]=t.person(i).sex;U[i]=[];D[i]=[];B[i]=[];S[i]=[]}
 for(const l of t.live('parents'))if(U[l.child]&&D[l.parent]){U[l.child].push({to:l.parent,type:l.type});D[l.parent].push({to:l.child,type:l.type})}
 const cand={};for(const i of ids)cand[i]=new Set(U[i].flatMap(p=>D[p.to].map(c=>c.to)));
 for(const s of t.live('siblings'))if(cand[s.a]&&cand[s.b]){cand[s.a].add(s.b);cand[s.b].add(s.a)}
 for(const i of ids)for(const x of cand[i]){const kind=x!==i&&t.sibling(i,x);if(kind)B[i].push({to:x,kind})}
 for(const m of t.live('marriages'))if(S[m.a]&&S[m.b])for(const [x,y] of [[m.a,m.b],[m.b,m.a]]){
  const old=S[x].find(e=>e.to===y);if(!old)S[x].push({to:y,status:m.status});else if(old.status==='d')old.status=m.status}
 return {sex,U,D,B,S}}

/* همه مسیرهای خونی ساده از a */
function blood(G,a,used){
 const out=[];
 const walk=(node,steps,seen,phase,up,down)=>{
  if(steps.length)out.push(steps);
  const go=(list,k,p,u,d)=>{for(const e of list)if(!seen.has(e.to)){seen.add(e.to);walk(e.to,[...steps,{...e,k}],seen,p,u,d);seen.delete(e.to)}};
  if(phase===0&&up<MAX)go(G.U[node],'U',0,up+1,down);
  if(phase===0)go(G.B[node],'B',1,up,down);
  if(down<MAX&&(phase===1||up===0))go(G.D[node],'D',phase===1?1:2,up,down+1)};
 walk(a,[],new Set([a,...used]),0,0,0);return out}

function paths(t,a,b){
 const G=graph(t),res=[];if(a===b||!G.sex[a]||!G.sex[b])return {G,res};
 const direct=(x,y,k)=>G[k][x].some(e=>e.to===y);
 for(const first of [null,...G.S[a]]){
  const start=first?first.to:a,head=first?[{...first,k:'S'}]:[],used=first?[a]:[];
  if(first&&start===b)res.push(head);
  for(const p of blood(G,start,used)){
   /* فرزندِ همسر که فرزند خود شخص است، مسیر تازه‌ای نیست */
   if(first&&direct(a,p[0].to,p[0].k))continue;
   const end=p[p.length-1],nodes=[a,...head.map(s=>s.to),...p.map(s=>s.to)];
   if(end.to===b){res.push([...head,...p]);continue}
   for(const m of G.S[end.to])if(m.to===b&&!nodes.includes(b)){
    const before=nodes[nodes.length-2];if(!direct(before,b,end.k))res.push([...head,...p,{...m,k:'S'}])}}}
 return {G,res}}

/* ---------- نام‌گذاری ---------- */
const parentWord=m=>m?'پدر':'مادر';
function ancestor(G,nodes){ /* nodes: والدها به ترتیب از نزدیک */
 const n=nodes.length,m=G.sex[nodes[n-1]]==='m',side=' '+(G.sex[nodes[0]]==='m'?'پدری':'مادری');
 if(n===1)return parentWord(m);
 if(n===2)return (m?'پدربزرگ':'مادربزرگ')+side;
 return (m?'جدّ':'جدّه')+(n>3?' نسل '+n.toLocaleString('fa-IR'):'')+side}
const DESC=['','','نوه','نتیجه','نبیره','ندیده'];
const desc=n=>DESC[n]||'نواده نسل '+n.toLocaleString('fa-IR');

/* نسبتِ آخرین نفر مسیر خونی نسبت به from */
function bloodWord(G,p){
 const U=p.filter(s=>s.k==='U'),B=p.find(s=>s.k==='B'),D=p.filter(s=>s.k==='D'),to=p[p.length-1].to,m=G.sex[to]==='m',n=U.length,d=D.length;
 if(!B)return n?ancestor(G,U.map(s=>s.to)):d===1?(m?'پسر':'دختر'):d===2?'نوه '+(G.sex[D[0].to]==='m'?'پسری':'دختری'):desc(d);
 const sibMale=G.sex[B.to]==='m';
 if(!n){
  if(!d)return (sibMale?'برادر':'خواهر')+({p:' ناتنی (پدری)',m:' ناتنی (مادری)',k:' ناتنی'}[B.kind]||'');
  const who=sibMale?'برادر':'خواهر';return d===1?who+'زاده':of(desc(d),who)}
 const father=G.sex[U[n-1].to]==='m',rel=father?(sibMale?'عمو':'عمه'):(sibMale?'دایی':'خاله');
 const base=!d?rel:d===1?(m?'پسر':'دختر')+rel:of(desc(d),rel);
 return n===1?base:of(base,ancestor(G,U.slice(0,-1).map(s=>s.to)))}

function word(G,a,p){
 const first=p[0].k==='S'?p[0]:null,last=p.length>1&&p[p.length-1].k==='S'?p[p.length-1]:null;
 const core=p.slice(first?1:0,last?-1:p.length),to=p[p.length-1].to,m=G.sex[to]==='m';
 const ex=(first?.status==='d'||last?.status==='d')?' (از ازدواج پیشین)':'';
 const k=core.map(s=>s.k).join(''),sx=i=>G.sex[core[i].to]==='m';
 if(!core.length)return (m?'شوهر':'همسر')+(first.status==='d'?' پیشین':'');
 const spouse=first&&(G.sex[first.to]==='m'?'شوهر':'زن'),base=bloodWord(G,core);
 let w;
 if(first&&last){
  if(k==='B'&&m&&G.sex[a]==='m'&&!sx(0)&&G.sex[first.to]==='f')w='باجناق';
  else if(k==='B'&&!m&&G.sex[a]==='f'&&sx(0)&&G.sex[first.to]==='m')w='جاری';
  else w=of('همسر',of(base,'همسر'))}
 else if(first){
  if(k==='U')w=(sx(0)?'پدر':'مادر')+spouse;
  else if(k==='B')w=(sx(0)?'برادر':'خواهر')+spouse;
  else if(k==='D')w=sx(0)?'ناپسری':'نادختری';
  else w=of(base,G.sex[first.to]==='m'?'شوهر':'همسر')}
 else if(last){
  if(k==='U')w=m?'ناپدری':'نامادری';
  else if(k==='D')w=m?'داماد':'عروس';
  else if(k==='B')w=sx(0)?'زن\u200cبرادر':'شوهرخواهر';
  else if(k==='UB')w=(m?'شوهر':'زن')+'\u200c'+base;
  else w=of('همسر',base)}
 else w=base;
 return w+ex}

const STEP=(G,s)=>{const m=G.sex[s.to]==='m';return s.k==='U'?parentWord(m):s.k==='D'?(m?'پسر':'دختر'):s.k==='B'?(m?'برادر':'خواهر'):(m?'شوهر':'همسر')+(s.status==='d'?' پیشین':'')};
const FLIP={U:'D',D:'U',B:'B',S:'S'};
function reverse(G,a,p){const nodes=[a,...p.map(s=>s.to)];
 return p.map((s,i)=>({...s,k:FLIP[s.k],to:nodes[i],kind:s.k==='B'?G.B[s.to].find(e=>e.to===nodes[i])?.kind:s.kind})).reverse()}

function find(t,a,b){
 const {G,res}=paths(t,a,b),seen=new Set(),out=[];
 const cost=p=>p.filter(s=>s.k==='S').length*100+p.length;
 for(const p of res.sort((x,y)=>cost(x)-cost(y))){
  const w=word(G,a,p),key=w+'|'+p.map(s=>s.to).join();if(seen.has(key))continue;seen.add(key);
  out.push({word:w,back:word(G,b,reverse(G,a,p)),blood:!p.some(s=>s.k==='S'),
   adopted:p.some(s=>s.type&&s.type!=='bio'||s.kind==='k'),steps:p.map(s=>({id:s.to,k:s.k,word:STEP(G,s)}))})}
 return out}

/* ---------- صفحه ---------- */
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065F\u0640\u200c\s]/g,'');
let sel=[null,null],from=null;
function open(id){from=id}
function page(m,t){
 const say=t.sayyidSet(),name=i=>t.fullName(i,say),people=t.live('persons');
 const parents=i=>t.parentsOf(i).map(l=>(l.role==='father'?'پدر: ':'مادر: ')+name(l.parent)).join('، ')||'والدین ثبت نشده';
 /* از صفحه شخص: همان شخص نفر اول؛ از منو: شخص اصلی */
 const back=from;from=null;sel=[back||t.data.meta.get('root')?.value,null];
 m.innerHTML=`<div class="box kin"><h2>چه نسبتی دارند؟</h2>${back?'<button id="toperson" type="button">بازگشت به صفحه شخص</button>':''}${['نفر اول','نفر دوم'].map((l,i)=>`<label>${l}<input type="search" data-q="${i}" autocomplete="off" placeholder="جستجوی نام…"></label><div data-f="${i}"></div>`).join('')}<button id="swap" type="button">جابه‌جا کردن</button><div id="res" aria-live="polite"></div></div>`;
 const q=i=>m.querySelector(`[data-q="${i}"]`),list=i=>m.querySelector(`[data-f="${i}"]`);
 const show=()=>{for(const i of [0,1]){q(i).value=t.person(sel[i])?name(sel[i]):'';list(i).innerHTML=''}
  const [a,b]=sel,res=m.querySelector('#res');
  if(!t.person(a)||!t.person(b)){res.innerHTML='<p>دو نفر را انتخاب کنید.</p>';return}
  if(a===b){res.innerHTML='<p>هر دو یک شخص هستند.</p>';return}
  const r=find(t,a,b),n=x=>x.toLocaleString('fa-IR');
  res.innerHTML=!r.length?'<p>در اطلاعات ثبت‌شده نسبتی پیدا نشد. ممکن است یک حلقه (والد، خواهر و برادر یا ازدواج) ثبت نشده باشد.</p>':
   (r.length>1?`<p>${n(r.length)} راه نسبت پیدا شد:</p>`:'')+r.slice(0,8).map(x=>`<section class="rel"><p><b>${esc(name(b))}</b> <em>${esc(ez(x.word))}</em> <b>${esc(name(a))}</b> است.</p><p><b>${esc(name(a))}</b> <em>${esc(ez(x.back))}</em> <b>${esc(name(b))}</b> است.</p>${x.adopted?'<small>بخشی از این مسیر از راه فرزندخواندگی یا سرپرستی است.</small>':''}<ol><li>${esc(name(a))}</li>${x.steps.map(s=>`<li><small>${esc(s.word)}:</small> ${esc(name(s.id))}</li>`).join('')}</ol><button type="button" data-path="${r.indexOf(x)}">نمایش روی نمودار</button></section>`).join('');
  res.querySelectorAll('[data-path]').forEach(el=>el.onclick=()=>g.Chart.showPath(a,r[+el.dataset.path].steps))};
 for(const i of [0,1]){q(i).onfocus=()=>q(i).select();
  q(i).oninput=()=>{sel[i]=null;m.querySelector('#res').innerHTML='';const v=norm(q(i).value),l=v?people.filter(p=>norm(name(p.id)+(p.nick||'')).includes(v)):[];
   list(i).innerHTML=l.slice(0,20).map(p=>`<div class="row"><span><b>${esc(name(p.id))}</b><small>${esc(parents(p.id))}</small></span><button type="button" data-id="${p.id}">انتخاب</button></div>`).join('')+(v&&!l.length?'<p>کسی پیدا نشد.</p>':'');
   list(i).querySelectorAll('button').forEach(x=>x.onclick=()=>{sel[i]=x.dataset.id;const other=sel[1-i];show();if(!other)q(1-i).focus()})}}
 if(back)m.querySelector('#toperson').onclick=()=>{g.PersonStore.next=back;g.openPage('people')};
 m.querySelector('#swap').onclick=()=>{sel.reverse();show()};show();if(back)q(1).focus()}
g.Kin={find,page,open};
})(globalThis);
