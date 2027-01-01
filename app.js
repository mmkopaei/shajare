(async()=>{
const $=s=>document.querySelector(s), VER='۰.۱۸.۰', A=Auth;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S, state='gate', last=Date.now(), timer, install;
function say(t,bad){const m=$('#msg');m.textContent=t;m.className=bad?'bad':'';m.hidden=false;clearTimeout(timer);timer=setTimeout(()=>m.hidden=true,5000)}
const inApp=/; wv\)|Instagram|Telegram|Eitaa|Bale|Rubika/i.test(navigator.userAgent);
if(!window.indexedDB||!crypto.subtle||!crypto.randomUUID){$('#gate').textContent='این مرورگر پشتیبانی نمی‌شود. برنامه را در نسخه تازه Google Chrome باز کنید.';return}
let tree;try{tree=await Shajare.Tree.open();await A.init(tree.db);S=await A.settings()}catch(e){$('#gate').textContent='پایگاه داده باز نشد. پنجره‌های دیگر برنامه را ببندید و دوباره باز کنید.';return}
tree.db.onversionchange=()=>{tree.db.close();location.reload()};
const fail=e=>{console.error(e);A.log('خطا',String(e?.message||e).slice(0,200));say('خطای غیرمنتظره رخ داد. برنامه را دوباره باز کنید.',true)};
addEventListener('error',e=>fail(e.error||e.message));addEventListener('unhandledrejection',e=>fail(e.reason));

function apply(){const r=document.documentElement;r.dataset.theme=S.theme;r.style.setProperty('--font',S.font);r.style.setProperty('--size',S.size+'px')}
/* فرم مشترک: fields = [name, label, type] */
function form(el,title,fields,button,run,extra=''){
 el.innerHTML=`<form class="box" novalidate><h2>${title}</h2>${fields.map(([n,l,t])=>`<label>${l}<input name="${n}" type="${t||'password'}" autocomplete="off"></label>`).join('')}<button>${button}</button> ${extra}</form>`;
 const f=el.querySelector('form');f.querySelector('input')?.focus();
 f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');if(b.disabled)return;const v=Object.fromEntries(new FormData(f));
  if('again'in v&&v.again!==v.pass)return say('تکرار گذرواژه یکسان نیست',true);
  b.disabled=true;try{await run(v)}catch(x){say(x.message,true)}b.disabled=false};
}
const NEW=[['pass','گذرواژه (دست‌کم ۸ نویسه)'],['again','تکرار گذرواژه']];
const link=(a,t)=>`<button type="button" data-act="${a}">${t}</button>`;
function view(s){state=s;const open=s==='app';$('#head').hidden=$('#main').hidden=!open;$('#gate').hidden=open;if(!open){$('#main').innerHTML='';$('#gate').innerHTML=''}last=Date.now()}
function showCode(code,then){view('code');$('#gate').innerHTML=`<div class="box"><h2>کد بازیابی</h2><p>این کد فقط همین یک بار نمایش داده می‌شود. آن را روی کاغذ بنویسید و جای امن نگه دارید. کدهای قبلی باطل شده‌اند.</p><p class="code">${code}</p><button id="ok">نوشتم، ادامه</button></div>`;$('#ok').onclick=then}
const exit=link('quit','خروج از برنامه');
async function gate(){const u=await A.user(),g=$('#gate');
 if(!u){view('setup');form(g,'ساخت حساب مدیر',[['name','نام کاربری','text'],...NEW],'ساخت حساب',async v=>showCode(await A.create(v.name,v.pass),enter),link('guide','راهنمای شروع')+' '+exit)}
 else{view('login');form(g,'ورود',[['name','نام کاربری','text'],['pass','گذرواژه']],'ورود',async v=>{await A.login(v.name,v.pass);enter()},link('forgot','گذرواژه را فراموش کرده‌ام')+' '+link('guide','راهنمای شروع')+' '+exit)}
 if(inApp)g.insertAdjacentHTML('afterbegin','<p class="box">برای نصب و نگهداری درست اطلاعات، این صفحه را در Google Chrome باز کنید.</p>')}
function forgot(){view('forgot');form($('#gate'),'بازیابی دسترسی',[['code','کد بازیابی','text'],...NEW],'تعیین گذرواژه تازه',async v=>showCode(await A.recover(v.code,v.pass),enter),link('back','بازگشت'))}
/* هنگام قفل، صفحه برنامه دست‌نخورده می‌ماند و فقط پنهان می‌شود */
function lock(){if(state!=='app')return;state='lock';$('#head').hidden=$('#main').hidden=true;$('#gate').hidden=false;
 form($('#gate'),'برنامه قفل است',[['pass','گذرواژه']],'باز کردن',async v=>{await A.login(null,v.pass);state='app';$('#gate').hidden=true;$('#gate').innerHTML='';$('#head').hidden=$('#main').hidden=false;last=Date.now()},link('logout','خروج از حساب')+' '+exit)}
function enter(){view('app');page('home')}

const MENU={'خانه':[['home','صفحه نخست']],'اشخاص':[['people','صفحه شخص و ثبت'],['kin','چه نسبتی دارند؟'],['chart','نمودار شجره‌نامه'],['cal','تقویم و مناسبت‌ها'],['timeline','خط زمانی']],'داده‌ها':[['backup','پشتیبان و بازیابی'],['share','تبادل با اقوام']],
 'امنیت':[['password','تغییر گذرواژه'],['logs','سوابق امنیتی']],'برنامه':[['settings','تنظیمات'],['guide','راهنما'],['about','درباره و پشتیبانی'],['quit','خروج از برنامه']]};
$('#nav').innerHTML=Object.entries(MENU).map(([t,i])=>`<details name="m"><summary>${t}</summary><div>${i.map(([a,l])=>link(a,l)).join('')}</div></details>`).join('');
window.openPage=page;
async function page(p){const m=$('#main'),u=await A.user();m.classList.toggle('wide',p==='people');document.body.classList.toggle('onperson',p==='people');
 if(p==='home'){m.innerHTML=`<div class="box"><h2>خوش آمدید، ${esc(u.name)}</h2><p>ثبت و ویرایش اشخاص از منوی «اشخاص» انجام می‌شود.</p>${!tree.data.persons.size?`<div class="start"><b>فایل شروع از اقوام دارید؟</b><p>پیش از ثبت هر شخص، آن را باز کنید.</p>${link('share','فایل دریافت کرده‌ام')} ${link('guide','راهنمای شروع')}</div>`:tree.data.meta.get('start')?`<div class="start"><p>پس از تکمیل اطلاعات، فایل برگشتی را برای فرستنده بفرستید.</p>${link('share','ساخت فایل برگشتی')}</div>`:''}${Backup.dashboard(tree)}${install?link('install','نصب برنامه روی این دستگاه'):''}</div>`;Cal.home(m,tree)}
 else if(p==='album'){Album.page(m,tree,say);scrollTo(0,0)}
 else if(p==='cal'){Cal.page(m,tree)}
 else if(p==='timeline'){Timeline.page(m,tree)}
 else if(p==='kin'){Kin.page(m,tree)}
 else if(p==='chart'){Chart.page(m,tree)}
 else if(p==='guide'){m.innerHTML=Guide();scrollTo(0,0)}
 else if(p.startsWith('stat:'))Lists.stat(m,tree,say,p.slice(5));
 else if(p==='share')Share.page(m,tree,say);
 else if(p==='bin')Lists.bin(m,tree,say);
 else if(p==='backup')Backup.page(m,tree,say);
 else if(p==='people')PersonPage(m,tree,say,S.fx);
 else if(p==='password')form(m,'تغییر گذرواژه',[['old','گذرواژه فعلی'],...NEW],'تغییر گذرواژه',async v=>{const c=await A.change(v.old,v.pass);showCode(c,()=>{enter();say('گذرواژه تغییر کرد')})});
 else if(p==='logs'){const L=await A.logs();m.innerHTML=`<div class="box scroll"><h2>سوابق فعالیت و خطاها</h2><table>${L.map(r=>`<tr><td>${new Date(r.at).toLocaleString('fa-IR')}</td><td>${esc(r.type)}</td><td>${esc(r.note)}</td></tr>`).join('')}</table></div>`}
 else if(p==='settings'){const sel=(n,l,o)=>`<label>${l}<select name="${n}">${o.map(([v,t])=>`<option value="${v}" ${String(S[n])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
  m.innerHTML=`<div class="box"><h2>تنظیمات</h2>${sel('lock','قفل خودکار پس از',[[1,'۱ دقیقه'],[5,'۵ دقیقه'],[10,'۱۰ دقیقه'],[30,'۳۰ دقیقه']])}${sel('fx','جلوه‌های متحرک',[[true,'روشن'],[false,'خاموش']])}${sel('theme','پوسته',[['dark','شب'],['light','روز']])}${sel('font','فونت',[['VazirFD','وزیرمتن'],['Tahoma','تاهوما']])}${sel('size','اندازه فونت',[[14,'کوچک'],[16,'متوسط'],[19,'بزرگ']])}${link('reset','بازگشت به حالت اولیه')}</div>`;
  m.querySelectorAll('select').forEach(e=>e.onchange=()=>set({[e.name]:e.name==='fx'?e.value==='true':['lock','size'].includes(e.name)?+e.value:e.value}))}
 else if(p==='about'){const id=tree.data.meta.get('install:'+tree.db.name)?.value||(()=>{const v=crypto.randomUUID();tree.put('meta',{id:'install:'+tree.db.name,value:v});tree.save();return v})();
  m.innerHTML=`<div class="box"><h2>شجره‌نامه من</h2><p>نسخه ${VER}، مرحله ۸-ج-۱</p><p>شناسه نصب: <bdi>${id}</bdi></p><p>پشتیبانی: مهدی محسنی کوپائی. برای گزارش خطا، تصویر صفحه «سوابق امنیتی» و شماره نسخه را بفرستید.</p><p>نصب: در Chrome دکمه «نصب برنامه» یا منوی ⋮ و گزینه نصب. حذف: در پنجره برنامه، منوی ⋮ و Uninstall. هنگام حذف، گزینه پاک کردن داده‌ها را علامت نزنید.</p></div>`}
}
async function set(x){Object.assign(S,x);apply();document.documentElement.dataset.fx=S.fx;await A.save(S);say('تنظیمات ذخیره شد')}
const ACT={lock,forgot,back:gate,
 guide:()=>{if(state==='app')return page('guide');view('guide');$('#gate').innerHTML=Guide()+'<p style="text-align:center">'+link('back','بازگشت')+'</p>';scrollTo(0,0)},
 logout:async()=>{await A.log('خروج از حساب');view('gate');gate()},
 quit:async()=>{if(state==='app')lock();window.close();setTimeout(()=>say('مرورگر اجازه بستن نداد؛ پنجره را ببندید.'),300)},
 reset:async()=>{await set(A.DEF);page('settings')},
 install:async()=>{install.prompt();install=null;page('home')},soon:()=>say('این بخش در مرحله‌های بعد ساخته می‌شود')};
document.addEventListener('click',e=>{const d=e.target.closest('#nav details');document.querySelectorAll('#nav details').forEach(x=>{if(x!==d)x.open=false});
 const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;if(d)d.open=false;menu(false);ACT[a]?ACT[a]():page(a)});
const menu=o=>{$('#head').classList.toggle('open',o);$('#menu').setAttribute('aria-expanded',o)};
$('#menu').onclick=()=>menu(!$('#head').classList.contains('open'));
addEventListener('resize',()=>{const f=$('#pp');if(f)f.style.height=innerHeight-$('#head').offsetHeight+'px'});
$('#theme').onclick=()=>set({theme:S.theme==='dark'?'light':'dark'});
/* حرکت با Enter: تا آخرین فیلد به فیلد بعد، سپس ثبت */
addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT'||!e.target.form)return;const all=[...e.target.form.querySelectorAll('input')],n=all[all.indexOf(e.target)+1];if(n){e.preventDefault();n.focus()}});
/* قفل خودکار؛ پس از خواب رایانه هم اعمال می‌شود */
const idle=()=>{if(state==='app'&&Date.now()-last>S.lock*60000)lock()};
['pointerdown','keydown','pointermove','wheel'].forEach(n=>addEventListener(n,()=>{idle();last=Date.now()},{passive:true,capture:true}));
setInterval(idle,5000);document.addEventListener('visibilitychange',idle);
const still=matchMedia('(prefers-reduced-motion: reduce)'),C='const tree = root ; 0101 if (node) link(); {} =>'.split(' ');
setInterval(()=>{$('#rain').hidden=!S.fx;if(!S.fx||still.matches||document.hidden)return;document.querySelectorAll('#rain pre').forEach(p=>{p.textContent=(p.textContent+(Math.random()<.15?'\n':' ')+C[Math.random()*C.length|0]).split('\n').slice(-5).join('\n').slice(-150)})},150);
const day=()=>$('#today').textContent=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(new Date());day();setInterval(day,60000);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;if(state==='app')page('home')});
if('serviceWorker'in navigator&&location.protocol!=='file:'){const sw=navigator.serviceWorker;let had=!!sw.controller;
 /* نسخه تازه: کاربر خودش زمان باز شدن دوباره را انتخاب می‌کند */
 sw.addEventListener('controllerchange',()=>{if(had)$('#update').hidden=false;had=true});
 sw.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>A.log('خطا','کار بدون اینترنت آماده نشد'));
 $('#reload').onclick=()=>location.reload()}
navigator.storage?.persist?.().catch(()=>{});
apply();document.documentElement.dataset.fx=S.fx;gate();
})();
