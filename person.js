/* شجره‌نامه من ـ مرحله ۳-الف: صفحه شخص */
(function(g){
const {LIFE}=g.Shajare, COLOR={a:'#38e08a',d:'#8a9296',s:'#ff4d4d',u:'#e8d24a'};
const MONTHS='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const en=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
const date=d=>d?.y?[d.d,d.m&&MONTHS[d.m-1],d.y].filter(Boolean).join(' '):'';
const INFO=[['nick','لقب'],['bplace','محل تولد'],['job','شغل'],['city','محل سکونت'],['mobile','تلفن همراه'],['addr','نشانی'],['note','توضیحات']];
const GRAVE=[['dplace','محل فوت'],['grave','آرامگاه'],['plot','قطعه'],['grow','ردیف'],['gnum','شماره']];
let cur;
function page(m,t,say){
 const list=t.live('persons'); if(!t.person(cur))cur=list[0]?.id;
 const p=cur&&t.person(cur), ph=p&&t.data.photos.get(cur), img=ph&&!ph.deleted?ph.data:'';
 const again=()=>page(m,t,say), save=async msg=>{await t.save();again();say(msg)};
 const slot=x=>`<div class="slot">${x}<small>مرحله ۳-ب</small></div>`;
 m.innerHTML=`<div class="box"><div class="bar"><button id="new">+ شخص تازه</button>${p?`<select id="pick" aria-label="انتخاب شخص">${list.map(x=>`<option value="${x.id}" ${x.id===cur?'selected':''}>${esc(t.fullName(x.id))}</option>`).join('')}</select>`:''}</div>
 ${p?`<div class="tree" style="--ring:${COLOR[p.life]}">${slot('پدر')}${slot('مادر')}
 <div class="mid">${slot('خواهر و برادر')}<div><div class="frame"><button class="photo" id="shot" aria-label="انتخاب عکس" ${img?`style="background-image:url('${esc(img)}')"`:''}>${img?'':'افزودن عکس'}</button></div></div>${slot('همسر')}</div>
 <div class="all"><h2>${esc(t.fullName(cur))}</h2><p>${LIFE[p.life]}${p.born?.y?' ـ تولد '+date(p.born):''}</p>
 <button id="info">مشخصات</button> <button id="edit">ویرایش</button>${img?' <button id="nophoto">حذف عکس</button>':''}<input type="file" id="file" accept="image/*" hidden></div>
 <div class="all">${slot('فرزندان')}</div></div><div id="panel" hidden></div>`:'<p>هنوز شخصی ثبت نشده است. فعلاً فقط اطلاعات آزمایشی وارد کنید.</p>'}</div>`;
 const $=s=>m.querySelector(s);
 $('#new').onclick=()=>edit(m,t,say,null);
 if(!p)return;
 $('#pick').onchange=e=>{cur=e.target.value;again()};
 $('#edit').onclick=()=>edit(m,t,say,cur);
 $('#info').onclick=()=>{const d=$('#panel');d.hidden=!d.hidden;
  const rows=[['جنسیت',p.sex==='m'?'مرد':'زن'],['تاریخ تولد',date(p.born)],...INFO.map(([k,l])=>[l,p[k]]),
   ...('ds'.includes(p.life)?[['تاریخ فوت',date(p.died)],...GRAVE.map(([k,l])=>[l,p[k]])]:[]),
   ...(p.hist||[]).map(h=>['نام قبلی',[h.first,h.last,h.date].filter(Boolean).join(' ـ ')])];
  d.innerHTML='<table>'+rows.filter(r=>r[1]).map(([l,v])=>`<tr><td>${l}</td><td>${esc(v)}</td></tr>`).join('')+'</table>'};
 $('#shot').onclick=()=>$('#file').click();
 $('#file').onchange=async e=>{const f=e.target.files[0],id=cur;if(!f)return;
  try{const b=await createImageBitmap(f),k=Math.min(1,600/Math.max(b.width,b.height)),c=document.createElement('canvas');
   c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);
   t.put('photos',{id,person:id,data:c.toDataURL('image/jpeg',.82),deleted:null})}catch(x){return say('این فایل عکس قابل خواندن نیست',true)}
  await save('عکس ذخیره شد')};
 if(img)$('#nophoto').onclick=async()=>{if($('#nophoto').dataset.sure){t.put('photos',{id:cur,deleted:new Date().toISOString()});await save('عکس حذف شد')}else{$('#nophoto').dataset.sure=1;$('#nophoto').textContent='برای حذف دوباره بزنید'}};
}
function edit(m,t,say,id){
 const p=id?t.person(id):{sex:'m',life:'a'};
 const inp=([n,l],v=p[n])=>`<label>${l}<input name="${n}" value="${esc(v)}" autocomplete="off"></label>`;
 const sel=(n,l,o,v)=>`<label>${l}<select name="${n}">${o.map(([k,x])=>`<option value="${k}" ${String(v??'')===String(k)?'selected':''}>${x}</option>`).join('')}</select></label>`;
 const when=(n,l,d={})=>`<fieldset><legend>${l}</legend>${sel(n+'d','روز',[['','ـ'],...Array.from({length:31},(_,i)=>[i+1,(i+1).toLocaleString('fa-IR')])],d.d)}${sel(n+'m','ماه',[['','ـ'],...MONTHS.map((x,i)=>[i+1,x])],d.m)}${inp([n+'y','سال'],d.y??'')}</fieldset>`;
 m.innerHTML=`<form class="box" novalidate><h2>${id?'ویرایش مشخصات':'شخص تازه'}</h2>
 ${inp(['first','نام'])}${inp(['last','نام خانوادگی'])}${sel('sex','جنسیت',[['m','مرد'],['f','زن']],p.sex)}
 ${sel('sayyid','سید / سادات',[['','خیر'],['1','بله']],p.sayyid?'1':'')}${sel('title','محل عنوان برای زن',[['after','سادات پس از نام'],['before','سیده پیش از نام']],p.title||'after')}
 ${inp(['sfx','پسوند خانوادگی (خالی: از پدر)'])}${sel('nosfx','حذف قانونی پسوند',[['','خیر'],['1','بله']],p.sfx===''?'1':'')}
 ${when('b','تاریخ تولد',p.born||{})}${sel('life','وضعیت',Object.entries(LIFE),p.life)}
 <div id="dead">${when('x','تاریخ فوت',p.died||{})}${GRAVE.map(f=>inp(f)).join('')}</div>
 ${INFO.map(f=>inp(f)).join('')}
 <fieldset><legend>افزودن تغییر نام (اختیاری)</legend>${inp(['ofirst','نام قبلی'],'')}${inp(['olast','نام خانوادگی قبلی'],'')}${inp(['odate','تاریخ تعویض'],'')}</fieldset>
 <button>ذخیره</button> <button type="button" id="no">انصراف</button></form>`;
 const f=m.querySelector('form'), dead=()=>f.querySelector('#dead').hidden=!'ds'.includes(f.life.value);
 dead();f.life.onchange=dead;f.first.focus();
 f.querySelector('#no').onclick=()=>page(m,t,say);
 f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');if(b.disabled)return;
  const v=Object.fromEntries([...new FormData(f)].map(([k,x])=>[k,x.trim()]));
  if(!v.first)return say('نام لازم است',true);
  const when=n=>{const y=+en(v[n+'y']),mo=+v[n+'m'],d=+v[n+'d'];if(!v[n+'y']&&!mo&&!d)return null;
   if(!(y>=1000&&y<=1500))throw Error('سال را چهاررقمی و شمسی وارد کنید');
   if(d&&!mo)throw Error('برای روز، ماه را هم انتخاب کنید');
   if(d>(mo<7?31:30))throw Error('روز با ماه سازگار نیست');return {y,m:mo||null,d:d||null}};
  try{
   const r={first:v.first,last:v.last,sex:v.sex,life:v.life,sayyid:!!v.sayyid,title:v.title,sfx:v.nosfx?'':v.sfx||null,born:when('b')};
   for(const [k] of INFO)r[k]=v[k];
   if('ds'.includes(v.life)){r.died=when('x');for(const [k] of GRAVE)r[k]=v[k];
    const n=d=>d.y*10000+(d.m||0)*100+(d.d||0);if(r.born&&r.died&&r.died.y<r.born.y||r.born?.d&&r.died?.d&&n(r.died)<n(r.born))throw Error('تاریخ فوت پیش از تولد است')}
   if(v.ofirst||v.olast)r.hist=[...(p.hist||[]),{first:v.ofirst,last:v.olast,date:v.odate}];
   b.disabled=true;cur=id?(t.update(id,r),id):t.addPerson(r);
   await t.save();page(m,t,say);say('ذخیره شد')
  }catch(x){b.disabled=false;say(x.message,true)}};
}
g.PersonPage=page;
})(window);
