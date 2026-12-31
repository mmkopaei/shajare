/* شجره‌نامه من ـ مرحله ۵-ب: مقایسه و ادغام فایل برگشتی */
(function(g){
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const L={first:'نام',last:'نام خانوادگی',sex:'جنسیت',life:'وضعیت',nick:'لقب',born:'تولد',died:'فوت',bplace:'محل تولد',job:'شغل',edu:'تحصیلات',city:'محل سکونت',sfx:'پسوند',sayyid:'سید',title:'عنوان',hist:'نام قبلی',note:'توضیحات',dplace:'محل فوت',grave:'آرامگاه',plot:'قطعه',grow:'ردیف',gnum:'شماره قبر',mobile:'تلفن همراه',tel:'تلفن',addr:'نشانی',email:'ایمیل',ncode:'کد ملی',telegram:'تلگرام',whatsapp:'واتساپ',eitaa:'ایتا',insta:'اینستاگرام'};
const empty=(k,v)=>v==null||v===''||v===false||(Array.isArray(v)&&!v.length)||(k==='life'&&v==='u')||(k==='title'&&v==='after');
const val=(k,v)=>empty(k,v)?'':k==='born'||k==='died'?[v.y,v.m,v.d].filter(Boolean).join('/'):k==='hist'?v.map(h=>[h.first,h.last,h.date].filter(Boolean).join(' ')).join('، '):k==='sex'?(v==='m'?'مرد':'زن'):k==='life'?g.Shajare.LIFE[v]||v:v===true?'بله':String(v);
const norm=s=>String(s||'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'');
const pair=(s,r)=>s==='parents'?r.child+'|'+r.parent:[r.a,r.b].sort().join('|');
const ATTR={parents:'type',marriages:'status',siblings:'kind'};
/* فقط گزارش؛ چیزی تغییر نمی‌کند */
async function plan(t,text,pass){
 const o=await g.Shajare.Exchange.openFile(text,pass),R=o.records;
 if(o.info.dataset!==t.data.meta.get('dataset')?.value)throw Error('این فایل مربوط به این شجره‌نامه نیست');
 const base=t.data.meta.get('start:'+o.info.startId)?.value;if(!base)throw Error('فایل شروعِ این فایل در این برنامه ساخته نشده است');
 const was=s=>new Map(base[s].map(r=>[r.id,r])),B=was('persons'),BP=was('photos');
 const map=new Map(),P={news:[],dups:[],fields:[],dels:[],links:[],notes:o.info.notes||[],purged:0,map};
 const mapped=i=>map.get(i)||t.data.meta.get('map:'+i)?.value||i;
 const diff=(id,r)=>{const m=t.data.persons.get(id),b=B.get(r.id)||{};const out=[];
  for(const k in L){if(!(k in r))continue;const h=val(k,r[k]),x=val(k,m[k]);if(h===x||(B.has(r.id)&&h===val(k,b[k])))continue;out.push({id,k,value:r[k],mine:x,their:h,fill:!x})}return out};
 for(const r of R.persons){const id=mapped(r.id),m=t.data.persons.get(id);
  if(t.data.meta.has('purged:'+id)){P.purged++;continue}
  if(!m){if(r.deleted)continue;const twin=t.live('persons').filter(p=>norm(p.first)===norm(r.first)&&norm(p.last)===norm(r.last)&&(!p.born?.y||!r.born?.y||p.born.y===r.born.y)).map(p=>p.id);
   (twin.length?P.dups:P.news).push({r,twin});continue}
  if(m.deleted)continue;
  if(r.deleted){if(B.has(r.id))P.dels.push(id)}else P.fields.push(...diff(id,r))}
 const inFile=new Set(R.persons.map(r=>r.id));
 for(const id of B.keys())if(!inFile.has(id)&&t.person(id))P.dels.push(id);
 for(const f of R.photos){const id=mapped(f.person||f.id);if(f.deleted||!String(f.data).startsWith('data:image/')||!t.person(id))continue;
  const m=t.data.photos.get(id),mine=m&&!m.deleted?m.data:'';if(f.data!==mine&&f.data!==BP.get(f.id)?.data)P.fields.push({id,k:'img',value:f.data,mine:mine?'عکس فعلی':'',their:'عکس تازه',fill:!mine})}
 P.diff=diff;P.records=R;P.base=base;return P}
/* رابطه‌ها پس از مشخص شدن افراد تازه و هم‌ارز */
function links(t,P,known){const out=[],mapped=i=>P.map.get(i)||t.data.meta.get('map:'+i)?.value||i;
 for(const s in ATTR){const have=new Map(t.live(s).map(r=>[pair(s,r),r])),B=new Map(P.base[s].map(r=>[r.id,r])),seen=new Set();
  for(const r of P.records[s]){seen.add(r.id);if(r.deleted)continue;
   const n={...r};for(const k of ['child','parent','a','b'])if(k in n)n[k]=mapped(n[k]);
   const ends=s==='parents'?[n.child,n.parent]:[n.a,n.b];if(!ends.every(i=>known.has(i))||ends[0]===ends[1])continue;
   const m=have.get(pair(s,n)),a=ATTR[s];
   if(m){if(m[a]!==n[a]&&B.get(r.id)?.[a]!==n[a])out.push({s,n:{...n,id:m.id},kind:'change',ends,old:null});continue}
   if(B.has(r.id))continue; /* خودتان برداشته‌اید */
   const old=s==='parents'&&t.live(s).find(x=>x.child===n.child&&x.role===n.role&&t.person(x.parent));
   out.push({s,n,kind:old?'conflict':'add',ends,old:old?.id})}
  for(const b of B.values()){const m=t.data[s].get(b.id);if(!seen.has(b.id)&&m&&!m.deleted){const ends=s==='parents'?[m.child,m.parent]:[m.a,m.b];if(ends.every(i=>t.person(i)&&known.has(i)))out.push({s,n:m,kind:'remove',ends})}}}
 return out}
function section(m,t,say){
 const box=document.createElement('div');box.className='box';m.append(box);
 box.innerHTML=`<h2>دریافت فایل برگشتی</h2><label>فایل<input type="file" id="rf" accept=".json"></label><label>رمز فایل (اگر دارد)<input type="password" id="rp"></label><button id="cmp">مقایسه</button><div id="res"></div>`;
 const $=s=>box.querySelector(s),fa=n=>n.toLocaleString('fa-IR');
 $('#rf').onchange=()=>$('#res').innerHTML='';
 $('#cmp').onclick=async()=>{try{const f=$('#rf').files[0],pass=$('#rp').value;if(!f)throw Error('فایل را انتخاب کنید');show(await plan(t,await f.text(),pass),pass)}catch(x){$('#res').innerHTML='';say(x.message,true)}};
 function show(P,pass){
  const recName=new Map(P.records.persons.map(r=>[r.id,[r.first,r.last,r.sfx].filter(Boolean).join(' ')]));
  const nm=i=>t.person(i)?t.fullName(i):recName.get(i)||'ناشناس';
  const theirs=i=>P.records.parents.filter(l=>l.child===i&&!l.deleted).map(l=>(l.role==='father'?'پدر: ':'مادر: ')+nm(l.parent)).join('، ');
  const mineP=i=>t.live('parents').filter(l=>l.child===i&&t.person(l.parent)).map(l=>(l.role==='father'?'پدر: ':'مادر: ')+nm(l.parent)).join('، ');
  const az=(a,b)=>a.localeCompare(b,'fa');
  P.news.sort((a,b)=>az(recName.get(a.r.id),recName.get(b.r.id)));P.fields.sort((a,b)=>az(nm(a.id),nm(b.id)));
  const tick=(attr,i,on,html)=>`<label class="chk"><input type="checkbox" ${attr}="${i}" ${on?'checked':''}><span>${html}</span></label>`;
  const every=new Set([...t.live('persons').map(p=>p.id),...P.news.map(x=>x.r.id),...P.dups.map(x=>x.r.id)]);
  const LK=links(t,P,every).filter(l=>l.kind!=='add'||l.ends.every(i=>t.person(i)));
  const what=l=>(l.s==='parents'?'والد و فرزند: ':l.s==='marriages'?'ازدواج: ':'خواهر / برادر: ')+esc(l.ends.map(nm).join(' و '));
  const TXT={add:'رابطه تازه',change:'تغییر نوع رابطه',conflict:'تعارض: والد دیگری ثبت است',remove:'برداشتن رابطه (پیشنهاد)'};
  const sec=(title,a)=>a.length?`<h3>${title} (${fa(a.length)})</h3>${a.join('')}`:'';
  const field=(x,i)=>tick('data-f',i,x.fill,`<b>${esc(nm(x.id))}</b> ـ ${x.k==='img'?'عکس':L[x.k]}<small>${x.fill?'جای خالی: ':'شما: '+esc(x.mine)+' ← او: '}${esc(x.their||'(خالی)')}</small>`);
  const all=P.fields.map((x,i)=>[x,field(x,i)]);
  const html=sec('افراد تازه',P.news.map((x,i)=>tick('data-n',i,true,`<b>${esc(recName.get(x.r.id))}</b><small>${esc(theirs(x.r.id))}</small>`)))
   +sec('احتمالاً تکراری',P.dups.map((x,i)=>`<div class="row"><span><b>${esc(recName.get(x.r.id))}</b><small>${esc(theirs(x.r.id))}</small></span><select data-d="${i}"><option value="">انتخاب کنید</option>${x.twin.map(id=>`<option value="${esc(id)}">همان ${esc(nm(id))} است${mineP(id)?' ـ '+esc(mineP(id)):''}</option>`).join('')}<option value="new">شخص دیگری است</option><option value="skip">وارد نشود</option></select></div><div data-diff="${i}"></div>`))
   +sec('جای خالی پرشده',all.filter(a=>a[0].fill).map(a=>a[1]))+sec('تعارض (بدون تیک: مقدار شما می‌ماند)',all.filter(a=>!a[0].fill).map(a=>a[1]))
   +sec('رابطه‌ها',LK.map((l,i)=>tick('data-l',i,l.kind==='add',`${TXT[l.kind]}<small>${what(l)}</small>`)))
   +sec('حذف‌های پیشنهادی',P.dels.map((id,i)=>tick('data-x',i,false,`<b>${esc(nm(id))}</b><small>${esc(mineP(id))}</small>`)))
   +sec('یادداشت‌های اصلاح',P.notes.map(n=>`<p><b>${esc(nm(n.id))}</b>: ${esc(n.text)}</p>`));
  $('#res').innerHTML=(html||'<p>تغییر تازه‌ای در این فایل نیست.</p>')+(P.purged?`<p>${fa(P.purged)} شخصِ حذف دائم شده نادیده گرفته شد.</p>`:'')+(html?'<p>پیش از اعمال، یک فایل پشتیبان دانلود می‌شود.</p><button id="apply">اعمال</button>':'');
  /* با انتخاب «همان شخص»، اختلاف‌ها همین‌جا دیده می‌شوند */
  box.querySelectorAll('[data-d]').forEach(s=>s.onchange=()=>{const i=s.dataset.d,out=box.querySelector(`[data-diff="${i}"]`);
   const list=s.value&&s.value!=='new'&&s.value!=='skip'?P.diff(s.value,P.dups[i].r):[];s.diffs=list;
   out.innerHTML=list.map((x,j)=>tick('data-dd',j,x.fill,`${L[x.k]}<small>${x.fill?'جای خالی: ':'تعارض ـ شما: '+esc(x.mine)+' ← او: '}${esc(x.their||'(خالی)')}</small>`)).join('')});
  if($('#apply'))$('#apply').onclick=()=>apply(P,LK,pass).catch(x=>say(x.message,true))}
 async function apply(P,LK,pass){
  const on=a=>[...box.querySelectorAll(`[${a}]:checked`)].map(e=>+e.getAttribute(a));
  const picks=[...box.querySelectorAll('[data-d]')];if(picks.some(s=>!s.value))throw Error('برای هر مورد تکراری یک گزینه انتخاب کنید');
  const fields=on('data-f').map(i=>P.fields[i]).concat(picks.flatMap(s=>[...box.querySelectorAll(`[data-diff="${s.dataset.d}"] [data-dd]:checked`)].map(e=>s.diffs[+e.dataset.dd]))),links1=on('data-l').map(i=>LK[i]),dels=on('data-x').map(i=>P.dels[i]),news=on('data-n').map(i=>P.news[i].r),same=[];
  $('#apply').disabled=true;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await Backup.make(t,pass)]));a.download=Backup.fileName('before-merge');a.click();
  picks.forEach(s=>{const r=P.dups[+s.dataset.d].r;if(s.value==='new')news.push(r);else if(s.value!=='skip'){P.map.set(r.id,s.value);same.push([r,s.value])}});
  const photo=(id,data)=>t.put('photos',{id,person:id,data,deleted:null});
  for(const r of news){const {rev,by,at,...x}=r;t.put('persons',x);const f=P.records.photos.find(f=>f.person===r.id&&!f.deleted&&String(f.data).startsWith('data:image/'));if(f)photo(r.id,f.data)}
  for(const [r,id] of same){t.put('meta',{id:'map:'+r.id,value:id});const f=P.records.photos.find(f=>f.person===r.id&&!f.deleted&&String(f.data).startsWith('data:image/')),m=t.data.photos.get(id);if(f&&(!m||m.deleted))photo(id,f.data)}
  for(const x of fields)x.k==='img'?photo(x.id,x.value):t.put('persons',{id:x.id,[x.k]:x.value});
  const known=new Set(t.live('persons').map(p=>p.id));
  const fresh=links(t,P,known).filter(l=>l.kind==='add'&&l.ends.some(i=>news.some(r=>r.id===i)||same.some(s=>s[1]===i)));
  const done=new Set();
  for(const l of [...fresh,...links1]){const k=l.s+l.n.id;if(done.has(k))continue;done.add(k);
   if(l.kind==='remove')t.put(l.s,{id:l.n.id,deleted:new Date().toISOString()});else{if(l.old)t.put(l.s,{id:l.old,deleted:new Date().toISOString()});t.put(l.s,{...l.n,deleted:null})}}
  const root=t.data.meta.get('root')?.value;
  for(const id of dels)if(id!==root)t.put('persons',{id,deleted:new Date().toISOString()});
  await t.save();await Auth.log('ادغام فایل برگشتی',`تازه ${news.length}، تغییر ${fields.length}، رابطه ${done.size}، حذف ${dels.length}`);
  $('#res').innerHTML=`<p>ادغام انجام شد: ${fa(news.length)} شخص تازه، ${fa(fields.length)} تغییر.</p>${P.notes.map(n=>`<div class="row"><span><b>${esc(t.person(n.id)?t.fullName(n.id):'')}</b><small>${esc(n.text)}</small></span>${t.person(n.id)?`<button data-go="${esc(n.id)}">ویرایش</button>`:''}</div>`).join('')}`;
  box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{PersonStore.target=b.dataset.go;openPage('people')});say('ادغام انجام شد')}
}
g.Merge={section,plan};
})(window);
