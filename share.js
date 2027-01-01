/* شجره‌نامه من ـ مرحله ۵-الف: ساخت و دریافت فایل تبادل */
(function(g){
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const name=p=>[p.first,p.last,p.sfx].filter(Boolean).join(' ');
/* own: خانواده خود گیرنده (قابل ویرایش)؛ بقیه قفل + پر کردن جای خالی */
function groups(t,me,s){
 const L=t.live('parents'),up=i=>L.filter(l=>l.child===i).map(l=>l.parent),down=i=>L.filter(l=>l.parent===i).map(l=>l.child);
 const sp=i=>t.live('marriages').filter(m=>m.a===i||m.b===i).map(m=>m.a===i?m.b:m.a);
 const sib=i=>[...t.live('siblings').filter(r=>r.a===i||r.b===i).map(r=>r.a===i?r.b:r.a),...up(i).flatMap(down).filter(x=>x!==i)];
 const walk=(i,f,out=new Set())=>{for(const x of f(i))if(!out.has(x)){out.add(x);walk(x,f,out)}return out};
 const family=i=>[i,...walk(i,down)].flatMap(x=>[x,...sp(x)]);
 const own=new Set([...family(s),...up(s)]);own.delete(me);
 const keep=new Set([...own,me,...walk(s,up)]);
 const mine=family(me).filter(x=>!keep.has(x));
 const dad=L.find(l=>l.child===me&&l.role==='father')?.parent,mum=L.find(l=>l.child===me&&l.role==='mother')?.parent;
 /* هر طرف: والد، نیاکان، همسرانشان و خانواده خواهر و برادرهای والد */
 const side=p=>p?[p,...walk(p,up)].flatMap(x=>[x,...sp(x)]).concat(sib(p).flatMap(family)):[];
 const trim=(a,other)=>new Set(a.filter(x=>!keep.has(x)&&x!==other)),rp=side(dad),rm=side(mum);
 /* اگر گیرنده خودش از همان طرف باشد، گزینه کنار گذاشتن آن طرف نمایش داده نمی‌شود */
 const pat=rp.includes(s)&&!rm.includes(s)?new Set():trim(rp,mum),mat=rm.includes(s)&&!rp.includes(s)?new Set():trim(rm,dad);
 return {own,mine:new Set(mine),pat,mat}}
const parentsText=(t,i)=>t.live('parents').filter(l=>l.child===i&&t.person(l.parent)).map(l=>(l.role==='father'?'پدر: ':'مادر: ')+t.fullName(l.parent)).join('، ')||'والدین ثبت نشده';
const norm=s=>String(s||'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\s\u200c]/g,'');
function download(text,tag){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=`shajare-${tag}-${Date.now()%1000000}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
const options=`<label class="chk"><input type="checkbox" id="use" checked> فایل با رمز باشد</label><label class="pw">رمز فایل (دست‌کم ۶ نویسه)<input type="password" id="p1" autocomplete="new-password"></label>
<label class="chk"><input type="checkbox" id="ph" checked> عکس‌ها همراه باشند</label><label class="chk"><input type="checkbox" id="priv"> تلفن، نشانی، ایمیل، کد ملی و شبکه‌های اجتماعی هم ارسال شوند</label>`;
function page(m,t,say){
 const $=s=>m.querySelector(s),X=g.Shajare.Exchange,start=t.data.meta.get('start')?.value,people=t.live('persons').sort((a,b)=>t.fullName(a.id).localeCompare(t.fullName(b.id),'fa')),me=t.data.meta.get('root')?.value;
 const read=()=>{const use=$('#use').checked,pass=$('#p1').value;if(use&&pass.length<6)throw Error('رمز دست‌کم ۶ نویسه باشد');return {pass:use?pass:'',photos:$('#ph').checked,includePrivate:$('#priv').checked}};
 const send=async(opt,tag,note)=>{const {pass,...o}=read();download(await X.makeFile(t,pass,{...o,...opt}),tag);await Auth.log(note);say('فایل ساخته شد؛ پوشه Downloads را ببینید')};
 if(!people.length){
  m.innerHTML=`<div class="box"><h2>دریافت فایل شروع</h2><label>فایل<input type="file" id="f"></label><label>رمز فایل (اگر دارد)<input type="password" id="p3"></label><button id="go">باز کردن</button></div>`;
  $('#go').onclick=async()=>{try{const f=$('#f').files[0];if(!f)throw Error('فایل را انتخاب کنید');await X.importStart(t,await f.text(),$('#p3').value);await Auth.log('دریافت فایل شروع');say('فایل باز شد؛ از منوی «اشخاص» ادامه دهید');openPage('home')}catch(x){say(x.message,true)}};return}
 if(start){
  m.innerHTML=`<div class="box"><h2>ساخت فایل برگشتی</h2><p>پس از تکمیل اطلاعات، این فایل را برای فرستنده بفرستید.</p>${options}<button id="back">ساخت فایل برگشتی</button></div>`;
  $('#back').onclick=()=>send({startId:start},'return','ساخت فایل برگشتی').catch(x=>say(x.message,true))}
 else{
  m.innerHTML=`<div class="box"><h2>ساخت فایل شروع</h2><label>جستجوی گیرنده فایل (نقطه شروع)<input id="q" autocomplete="off" placeholder="نام یا نام خانوادگی"></label><div id="found"></div><div id="list"></div></div>`;
  const choose=s=>{const G=groups(t,me,s),n=k=>G[k].size.toLocaleString('fa-IR');$('#found').innerHTML='';$('#q').value=t.fullName(s);
   $('#list').innerHTML=`<p><b>${esc(t.fullName(s))}</b><br><small>${esc(parentsText(t,s))}</small></p><p>همه اطلاعات ارسال می‌شود. خانواده خود گیرنده قابل ویرایش است؛ در بقیه فقط جای خالی پر می‌شود و یادداشت اصلاح می‌گذارد.</p>
   <label class="chk"><input type="checkbox" id="x1"> همسر و فرزندان من ارسال نشوند (${n('mine')} نفر)</label>${G.pat.size?`<label class="chk"><input type="checkbox" id="x2"> خانواده پدری من ارسال نشود (${n('pat')} نفر)</label>`:''}${G.mat.size?`<label class="chk"><input type="checkbox" id="x3"> خانواده مادری من ارسال نشود (${n('mat')} نفر)</label>`:''}${options}<button id="make">ساخت فایل شروع</button>`;
   $('#make').onclick=()=>{const ids=t.live('persons').map(p=>p.id).filter(i=>!($('#x1').checked&&G.mine.has(i))&&!($('#x2')?.checked&&G.pat.has(i))&&!($('#x3')?.checked&&G.mat.has(i)));
    send({ids,view:ids.filter(i=>!G.own.has(i)),person:s},'start','ساخت فایل شروع').catch(x=>say(x.message,true))}};
  $('#q').oninput=()=>{$('#list').innerHTML='';const q=norm($('#q').value),l=q?people.filter(p=>p.id!==me&&norm(name(p)+t.fullName(p.id)+(p.nick||'')).includes(q)):[];
   $('#found').innerHTML=l.slice(0,30).map(p=>`<div class="row"><span><b>${esc(t.fullName(p.id))}</b><small>${esc(parentsText(t,p.id))}</small></span><button data-id="${p.id}">انتخاب</button></div>`).join('')+(q&&!l.length?'<p>کسی پیدا نشد.</p>':l.length>30?'<p>بقیه را با نوشتن نام کامل‌تر پیدا کنید.</p>':'');
   $('#found').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.id))}}
 if(!start)Merge.section(m,t,say);
 m.onchange=()=>{const u=$('#use');const w=$('.pw');if(u&&w)w.hidden=!u.checked}}
g.Share={page,groups};
})(window);
