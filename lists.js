/* شجره‌نامه من ـ ۰.۷.۰: فهرست کارت‌های آمار و مدیریت حذف‌شده‌ها */
(function(g){
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065F\u0640\u200c\s]/g,'');
const KINDS={all:['کل افراد',()=>true],a:['زنده',p=>p.life==='a'],d:['درگذشته',p=>p.life==='d'],s:['شهید',p=>p.life==='s'],u:['نامشخص',p=>p.life==='u'],m:['مرد',p=>p.sex==='m'],f:['زن',p=>p.sex==='f']};
const name=(t,id)=>{if(t.person(id))return t.fullName(id);let p=t.data.persons.get(id);if(!p)return 'ناشناس';let s=p.sfx;
 for(let c=id,n=0;s==null&&n<20;n++){const l=[...t.data.parents.values()].find(x=>x.child===c&&x.role==='father'&&!x.deleted);if(!l)break;c=l.parent;s=t.data.persons.get(c)?.sfx}
 return [p.first,p.last,s].filter(Boolean).join(' ')||'بی‌نام'};
const parents=(t,id)=>t.live('parents').filter(l=>l.child===id&&t.person(l.parent)).map(l=>(l.role==='father'?'پدر: ':'مادر: ')+name(t,l.parent)).join('، ');
function relations(t,id){const r=[];
 for(const l of t.live('parents')){if(l.child===id)r.push((l.role==='father'?'پدر: ':'مادر: ')+name(t,l.parent));if(l.parent===id)r.push('فرزند: '+name(t,l.child))}
 for(const [s,label] of [['marriages','همسر: '],['siblings','خواهر / برادر: ']])for(const x of t.live(s))if(x.a===id||x.b===id)r.push(label+name(t,x.a===id?x.b:x.a));
 return r}
function stat(m,t,say,k){const [title,fit]=KINDS[k],root=t.data.meta.get('root')?.value,l=t.live('persons').filter(fit).sort((a,b)=>name(t,a.id).localeCompare(name(t,b.id),'fa'));
 m.innerHTML=`<div class="box"><div class="lhead"><div><h2>${title} (${l.length.toLocaleString('fa-IR')})</h2><button data-act="home">بازگشت</button></div><input type="search" class="find" placeholder="جستجوی نام…" aria-label="جستجوی نام" autocomplete="off"></div>${l.map(p=>`<div class="row" data-id="${p.id}"><span><b>${esc(name(t,p.id))}</b><small>${esc(parents(t,p.id))}</small></span><button class="ed">ویرایش</button>${PersonStore.isView&&t.data.meta.get('viewonly')?.value?.includes(p.id)?'<small>قفل</small>':p.id===root?'<small>شخص اصلی</small>':'<button class="rm">حذف</button>'}</div>`).join('')||'<p>کسی در این گروه نیست.</p>'}<p class="none" hidden>کسی با این نام پیدا نشد.</p></div>`;
 m.querySelector('.lhead').style.top=document.querySelector('#head').offsetHeight+'px';
 const find=m.querySelector('.find'),filter=()=>{const q=norm(find.value);let n=0;m.querySelectorAll('.row').forEach(row=>{const p=t.data.persons.get(row.dataset.id);
   const text=[name(t,p.id),p.nick,...(p.hist||[]).map(c=>(c.first||'')+' '+(c.last||''))].join('|');row.hidden=!norm(text).includes(q);if(!row.hidden)n++});
  m.querySelector('.none').hidden=n>0||!l.length};
 find.oninput=filter;
 m.querySelectorAll('.row').forEach(row=>{const id=row.dataset.id,rm=row.querySelector('.rm');
  row.querySelector('.ed').onclick=()=>{PersonStore.target=id;openPage('people')};
  if(rm)rm.onclick=async()=>{if(!rm.dataset.sure){rm.dataset.sure=1;rm.textContent='برای حذف دوباره بزنید';return}
   rm.disabled=true;const n=name(t,id);t.remove(id);await t.save();await Auth.log('حذف شخص',n);const q=find.value;stat(m,t,say,k);const again=m.querySelector('.find');again.value=q;again.oninput();say('به حذف‌شده‌ها رفت')}})}
async function purge(t,id){await t.save();
 const gone={persons:[id],photos:[id],docs:[...t.data.docs.values()].filter(x=>x.person===id).map(x=>x.id)};
 for(const s of ['parents','marriages','siblings'])gone[s]=[...t.data[s].values()].filter(x=>[x.child,x.parent,x.a,x.b].includes(id)).map(x=>x.id);
 await new Promise((ok,no)=>{const x=t.db.transaction(Object.keys(gone),'readwrite');x.oncomplete=ok;x.onabort=x.onerror=()=>no(Error('حذف دائم انجام نشد'));
  for(const s in gone)for(const key of gone[s])x.objectStore(s).delete(key)});
 for(const s in gone)for(const key of gone[s])t.data[s].delete(key);
 /* نشان حذف دائم (فقط شناسه) تا ادغام‌های بعدی شخص را برنگرداند */
 t.put('meta',{id:'purged:'+id,value:new Date().toISOString()});await t.save()}
function bin(m,t,say){PersonStore.init(t,say);const l=PersonStore.deleted().sort((a,b)=>name(t,a.id).localeCompare(name(t,b.id),'fa'));
 m.innerHTML=`<div class="box"><h2>حذف‌شده‌ها</h2>${l.map(x=>`<div class="row" data-id="${x.id}"><span><b>${esc(name(t,x.id))}</b><small>${esc(parents(t,x.id))}</small><small>حذف در ${x.when}</small></span><button data-k="back">بازیابی</button><button data-k="purge">حذف دائم</button></div>`).join('')||'<p>شخص حذف‌شده‌ای نیست.</p>'}<button data-act="people">بازگشت</button></div>`;
 m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>steps(m,t,say,b.parentNode.dataset.id,b.dataset.k==='purge'))}
/* چهار مرحله: انتخاب (۱)، دیدن مشخصات (۲)، تأیید (۳)، گذرواژه (۴) */
function steps(m,t,say,id,del){const p=t.data.persons.get(id),n=name(t,id),title=del?'حذف دائم':'بازیابی',r=relations(t,id);
 const show=(no,html)=>{m.innerHTML=`<div class="box"><h2>${title}: ${esc(n)}</h2><p>مرحله ${no.toLocaleString('fa-IR')} از ۴</p>${html} <button id="no">انصراف</button></div>`;m.querySelector('#no').onclick=()=>bin(m,t,say)};
 const $=s=>m.querySelector(s);
 const four=()=>{show(4,'<label>گذرواژه ورود<input type="password" id="pw" autocomplete="off"></label><button id="ok">'+title+'</button>');
  $('#ok').onclick=async()=>{const b=$('#ok');b.disabled=true;try{await Auth.confirm($('#pw').value);
   if(del)await purge(t,id);else PersonStore.restore(id);
   await Auth.log(title+' شخص',n);bin(m,t,say);say(title+' انجام شد')}catch(x){b.disabled=false;say(x.message,true)}}};
 const three=()=>{if(del){show(3,'<p>این کار برگشت ندارد. برای ادامه بنویسید: <b>حذف</b></p><input id="word" autocomplete="off"><button id="ok">ادامه</button>');$('#ok').onclick=()=>$('#word').value.trim()==='حذف'?four():say('کلمه «حذف» را بنویسید',true)}
  else{show(3,'<p>این شخص با عکس و روابطش برگردانده شود؟</p><button id="ok">بله، تأیید می‌کنم</button>');$('#ok').onclick=four}};
 show(2,`<p>${p.sex==='m'?'مرد':'زن'}${p.born?.y?' ـ تولد '+p.born.y:''}${p.died?.y?' ـ فوت '+p.died.y:''}</p><p>${del?'روابطی که پاک می‌شوند':'روابط ثبت‌شده'}:</p><ul>${r.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>ندارد</li>'}</ul><button id="ok">ادامه</button>`);
 $('#ok').onclick=three}
g.Lists={stat,bin};
})(window);
