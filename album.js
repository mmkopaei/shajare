/* شجره‌نامه من ـ ۸-ج-۱: آلبوم و اسناد هر شخص (فقط روی همین دستگاه و در پشتیبان) */
(function(g){
const MAX_ITEMS=20,MAX_PDF=2*1048576,KIND={photo:'عکس‌ها',doc:'اسناد'};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:1});
const bytes=d=>Math.round((d?d.length-d.indexOf(',')-1:0)*.75);
const sizeText=n=>n<1048576?fa(Math.max(1,Math.round(n/1024)))+' کیلوبایت':fa(n/1048576)+' مگابایت';
const asURL=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error('فایل خوانده نشد'));r.readAsDataURL(f)});
/* تصویر: کوچک‌سازی و JPEG؛ سند بزرگ‌تر می‌ماند تا خوانا باشد */
async function shrink(file,kind){
 const url=URL.createObjectURL(file),img=new Image();
 try{await new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(Error('این تصویر باز نمی‌شود'));img.src=url})}finally{setTimeout(()=>URL.revokeObjectURL(url),0)}
 let side=kind==='doc'?2000:1600,q=kind==='doc'?.85:.82,out;
 for(let i=0;i<5;i++){const k=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
  out=c.toDataURL('image/jpeg',q);if(bytes(out)<=(kind==='doc'?900:600)*1024)break;side=Math.round(side*.85);q-=.05}
 return out}
async function read(file,kind){
 if(file.type==='application/pdf'){if(kind!=='doc')throw Error('PDF را در بخش «اسناد» اضافه کنید');
  if(file.size>MAX_PDF)throw Error('حجم PDF بیش از ۲ مگابایت است');return asURL(file)}
 if(!file.type.startsWith('image/'))throw Error('فقط تصویر یا PDF پذیرفته می‌شود');
 return shrink(file,kind)}
const itemsOf=(t,id)=>t.live('docs').filter(d=>d.person===id);
const blobURL=async d=>URL.createObjectURL(await (await fetch(d)).blob());
let who=null,tab='photo';
function open(id){who=id;tab='photo'}
function page(m,t,say){
 const p=who&&t.person(who);if(!p){m.innerHTML='<div class="box"><p>ابتدا از صفحه شخص، آلبوم او را باز کنید.</p></div>';return}
 const id=who,name=t.fullName(id,t.sayyidSet()),ro=(t.data.meta.get('viewonly')?.value||[]).includes(id);
 const back=()=>{g.PersonStore.next=id;g.openPage('people')};
 const save=async rec=>{const old=t.data.docs.get(rec.id);const r=t.put('docs',rec);
  try{await t.save()}catch(e){t.dirty.delete('docs|'+r.id);old?t.data.docs.set(r.id,old):t.data.docs.delete(r.id);throw Error('ذخیره نشد؛ شاید حافظه دستگاه پر است')}return r};
 const draw=()=>{const all=itemsOf(t,id),list=all.filter(d=>d.kind===tab),total=t.live('docs').reduce((s,d)=>s+bytes(d.data),0)+t.live('photos').reduce((s,d)=>s+bytes(d.data),0);
  m.innerHTML=`<div class="box album"><button type="button" id="toperson">بازگشت به صفحه شخص</button><h2>آلبوم و اسناد «${esc(name)}»</h2>
  <div class="cbar">${Object.entries(KIND).map(([k,v])=>`<button type="button" data-tab="${k}" aria-pressed="${k===tab}">${v} (${fa(all.filter(d=>d.kind===k).length)})</button>`).join('')}</div>
  ${ro?'<p>این شخص فقط دیدنی است؛ نمی‌توان موردی افزود.</p>':`<details id="addbox"><summary>＋ افزودن ${tab==='photo'?'عکس':'سند'}</summary>
  <label>${tab==='photo'?'تصویر':'تصویر یا PDF'}<input type="file" id="af" accept="image/*${tab==='doc'?',application/pdf':''}"></label>
  <label>عنوان<input id="at" autocomplete="off" maxlength="80" placeholder="${tab==='doc'?'مثلاً شناسنامه':'مثلاً سفر مشهد'}"></label>
  <label>تاریخ (اختیاری)<input id="ad" autocomplete="off" maxlength="20" placeholder="۱۳۷۵/۰۳/۲۰"></label>
  <label>توضیح (اختیاری)<textarea id="an" maxlength="500"></textarea></label><button type="button" id="aadd">ذخیره</button></details>`}
  <div class="grid">${list.map(d=>`<button type="button" class="thumb" data-id="${d.id}">${d.mime==='application/pdf'?'<span class="pdf">PDF</span>':`<img src="${d.data}" alt="">`}<b>${esc(d.title)}</b><small>${esc(d.date)}</small></button>`).join('')||'<p>هنوز موردی ثبت نشده است.</p>'}</div>
  <p><small>${fa(all.length)} از ${fa(MAX_ITEMS)} مورد این شخص ـ حجم همه عکس‌ها و اسناد برنامه: ${sizeText(total)}</small></p>
  <p><small>این موارد در فایل پشتیبان هستند و در فایل شروع اقوام ارسال نمی‌شوند.${t.data.meta.get('start')?' ارسال آن‌ها با فایل برگشتی در نسخه بعد افزوده می‌شود.':''}</small></p></div>
  <dialog id="viewer"></dialog>`;
  const $=s=>m.querySelector(s);$('#toperson').onclick=back;
  m.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});
  m.querySelectorAll('.thumb').forEach(b=>b.onclick=()=>view(b.dataset.id));
  if(!ro)$('#aadd').onclick=async()=>{const file=$('#af').files[0],b=$('#aadd');
   if(!file)return say('فایل را انتخاب کنید',true);
   if(itemsOf(t,id).length>=MAX_ITEMS)return say('برای هر شخص حداکثر '+fa(MAX_ITEMS)+' مورد ثبت می‌شود',true);
   b.disabled=true;
   try{const data=await read(file,tab);navigator.storage?.persist?.().catch(()=>{});
    await save({id:crypto.randomUUID(),person:id,kind:tab,data,mime:data.slice(5,data.indexOf(';')),title:$('#at').value.trim()||file.name.replace(/\.[^.]+$/,''),date:$('#ad').value.trim(),note:$('#an').value.trim(),deleted:null});
    say('ذخیره شد');draw()}catch(e){b.disabled=false;say(e.message,true)}}};
 const view=docId=>{const d=t.data.docs.get(docId),v=m.querySelector('#viewer'),pdf=d.mime==='application/pdf';
  v.innerHTML=`<div class="cbar"><button type="button" id="vc">بستن</button><button type="button" id="vd">دانلود</button>${ro?'':'<button type="button" id="vx">حذف</button>'}</div>
  ${pdf?'<p><button type="button" id="vo">باز کردن PDF</button></p>':`<img src="${d.data}" alt="${esc(d.title)}">`}
  <label>عنوان<input id="vt" value="${esc(d.title)}" autocomplete="off" maxlength="80" ${ro?'disabled':''}></label><label>تاریخ<input id="vda" value="${esc(d.date)}" autocomplete="off" maxlength="20" ${ro?'disabled':''}></label>
  <label>توضیح<textarea id="vn" maxlength="500" ${ro?'disabled':''}>${esc(d.note)}</textarea></label><p><small>حجم: ${sizeText(bytes(d.data))}</small></p>${ro?'':'<button type="button" id="vs">ذخیره تغییرات</button>'}`;
  const $=s=>v.querySelector(s);$('#vc').onclick=()=>v.close();
  $('#vd').onclick=async()=>{const a=document.createElement('a');a.href=await blobURL(d.data);a.download=(d.title||'shajare').replace(/[\\/:*?"<>|]/g,'-')+(pdf?'.pdf':'.jpg');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)};
  if(pdf)$('#vo').onclick=async()=>{const u=await blobURL(d.data);window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)};
  if(!ro){$('#vs').onclick=async()=>{try{await save({id:d.id,title:$('#vt').value.trim()||d.title,date:$('#vda').value.trim(),note:$('#vn').value.trim()});v.close();draw();say('ذخیره شد')}catch(e){say(e.message,true)}};
   $('#vx').onclick=async()=>{if(!confirm('«'+d.title+'» برای همیشه حذف شود؟'))return;
    try{await save({id:d.id,deleted:new Date().toISOString(),data:''});await g.Auth.log('حذف از آلبوم',d.title);v.close();draw();say('حذف شد')}catch(e){say(e.message,true)}}}
  v.showModal()};
 draw()}
g.Album={open,page};
})(window);
