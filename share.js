/* شجره‌نامه من ـ مرحله ۵-الف: ساخت و دریافت فایل تبادل */
(function(g){
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const name=p=>[p.first,p.last,p.sfx].filter(Boolean).join(' ');
/* پیش‌فرض: اجداد مشترک و فرزندانشان و خانواده گیرنده قابل ویرایش؛ خود فرستنده فقط دیدن */
function defaults(t,me,s){
 const L=t.live('parents'),up=i=>L.filter(l=>l.child===i).map(l=>l.parent),down=i=>L.filter(l=>l.parent===i).map(l=>l.child);
 const sp=i=>t.live('marriages').filter(m=>m.a===i||m.b===i).map(m=>m.a===i?m.b:m.a);
 const walk=(i,f,out=new Set())=>{for(const x of f(i))if(!out.has(x)){out.add(x);walk(x,f,out)}return out};
 const mine=walk(me,up),his=walk(s,up),edit=new Set([s,...his,...walk(s,down),...up(s).flatMap(down)]);
 for(const a of his)if(mine.has(a))for(const x of [a,...sp(a),...down(a)])edit.add(x);
 for(const x of [s,...walk(s,down)])for(const y of sp(x))edit.add(y);
 /* خواهر و برادرِ ثبت‌شده بدون والد هم حساب می‌شود (دایی، خاله، عمو، عمه) */
 const sib=i=>t.live('siblings').filter(r=>r.a===i||r.b===i).map(r=>r.a===i?r.b:r.a);
 for(const x of [s,...up(s)].flatMap(sib))edit.add(x);
 edit.delete(me);return i=>i===me?'view':edit.has(i)?'edit':'no'}
function download(text,tag){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=`shajare-${tag}-${Date.now()%1000000}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
const options=`<label class="chk"><input type="checkbox" id="use" checked> فایل با رمز باشد</label><label class="pw">رمز فایل (دست‌کم ۶ نویسه)<input type="password" id="p1" autocomplete="new-password"></label>
<label class="chk"><input type="checkbox" id="ph" checked> عکس‌ها همراه باشند</label><label class="chk"><input type="checkbox" id="priv"> تلفن، نشانی، ایمیل، کد ملی و شبکه‌های اجتماعی هم ارسال شوند</label>`;
function page(m,t,say){
 const $=s=>m.querySelector(s),X=g.Shajare.Exchange,start=t.data.meta.get('start')?.value,people=t.live('persons'),me=t.data.meta.get('root')?.value;
 const read=()=>{const use=$('#use').checked,pass=$('#p1').value;if(use&&pass.length<6)throw Error('رمز دست‌کم ۶ نویسه باشد');return {pass:use?pass:'',photos:$('#ph').checked,includePrivate:$('#priv').checked}};
 const send=async(opt,tag,note)=>{const {pass,...o}=read();download(await X.makeFile(t,pass,{...o,...opt}),tag);await Auth.log(note);say('فایل ساخته شد؛ پوشه Downloads را ببینید')};
 if(!people.length){
  m.innerHTML=`<div class="box"><h2>دریافت فایل شروع</h2><label>فایل<input type="file" id="f" accept=".json"></label><label>رمز فایل (اگر دارد)<input type="password" id="p3"></label><button id="go">باز کردن</button></div>`;
  $('#go').onclick=async()=>{try{const f=$('#f').files[0];if(!f)throw Error('فایل را انتخاب کنید');await X.importStart(t,await f.text(),$('#p3').value);await Auth.log('دریافت فایل شروع');say('فایل باز شد؛ از منوی «اشخاص» ادامه دهید');openPage('home')}catch(x){say(x.message,true)}};return}
 if(start){
  m.innerHTML=`<div class="box"><h2>ساخت فایل برگشتی</h2><p>پس از تکمیل اطلاعات، این فایل را برای فرستنده بفرستید.</p>${options}<button id="back">ساخت فایل برگشتی</button></div>`;
  $('#back').onclick=()=>send({startId:start},'return','ساخت فایل برگشتی').catch(x=>say(x.message,true))}
 else{
  m.innerHTML=`<div class="box"><h2>ساخت فایل شروع</h2><label>گیرنده فایل (نقطه شروع)<select id="who"><option value="">انتخاب کنید</option>${people.filter(p=>p.id!==me).map(p=>`<option value="${p.id}">${esc(name(p))}</option>`).join('')}</select></label><div id="list"></div></div>`;
  $('#who').onchange=()=>{const s=$('#who').value;if(!s)return $('#list').innerHTML='';const d=defaults(t,me,s);
   $('#list').innerHTML=`<p>برای هر نفر مشخص کنید:</p>${people.map(p=>`<div class="row"><span>${esc(name(p))}</span><select data-id="${p.id}" ${p.id===s?'disabled':''}>${[['edit','قابل ویرایش'],['view','فقط دیدن'],['no','ارسال نشود']].map(([v,l])=>`<option value="${v}" ${d(p.id)===v?'selected':''}>${l}</option>`).join('')}</select></div>`).join('')}${options}<p>هر چه در فایل باشد به دست گیرنده می‌رسد.</p><button id="make">ساخت فایل شروع</button>`;
   $('#make').onclick=()=>{const sel=[...m.querySelectorAll('select[data-id]')],pick=v=>sel.filter(x=>x.value===v).map(x=>x.dataset.id);
    send({ids:[...pick('edit'),...pick('view')],view:pick('view'),person:s},'start','ساخت فایل شروع').catch(x=>say(x.message,true))}}}
 m.onchange=()=>{const u=$('#use');if(u)$('.pw').hidden=!u.checked}}
g.Share={page,defaults};
})(window);
