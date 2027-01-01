/* شجره‌نامه من ـ مرحله ۴: پشتیبان‌گیری و بازیابی (رمز اختیاری) */
(function(g){
const STORES=['persons','parents','marriages','siblings','photos','docs','meta'],ITER=210000;
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const fa=n=>n.toLocaleString('fa-IR');
const key=async(pass,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function make(t,pass){
 const records={};for(const s of STORES)records[s]=[...t.data[s].values()].filter(r=>s!=='meta'||!/^(install:|lastBackup)/.test(r.id));
 const body=JSON.stringify({date:new Date().toISOString(),records}),head={app:'shajare',kind:'backup',format:records.docs.length?2:1};
 if(!pass)return JSON.stringify({...head,body});
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pass,salt),enc.encode(body));
 return JSON.stringify({...head,salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(data))})}
function parse(text){let f;try{f=JSON.parse(text)}catch(e){}
 if(f?.app!=='shajare'||f.kind!=='backup')throw Error('این فایل، پشتیبان این برنامه نیست');
 if(f.format>2)throw Error('فایل با نسخه جدیدتر ساخته شده است');return f}
async function open(text,pass){const f=parse(text);let body=f.body;
 if(f.data){if(!pass)throw Error('این فایل رمز دارد؛ رمز را وارد کنید');
  try{body=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bin(f.iv)},await key(pass,bin(f.salt)),bin(f.data)))}catch(e){throw Error('رمز نادرست است یا فایل خراب شده')}}
 let o;try{o=JSON.parse(body);o.records.docs||=[];/* پشتیبان‌های پیشین آلبوم ندارند */
  if(!o.records.docs.every(r=>!r.data||/^data:(image\/|application\/pdf)/.test(r.data)))throw 0;for(const s of STORES)if(!o.records[s].every(r=>typeof r.id==='string'))throw 0;
  if(!o.records.photos.every(r=>!r.data||r.data.startsWith('data:image/')))throw 0}catch(e){throw Error('فایل خراب است')}
 return o}
/* همه در یک تراکنش: یا کامل انجام می‌شود یا هیچ تغییری نمی‌کند */
function replace(t,records){return new Promise((ok,no)=>{const x=t.db.transaction(STORES,'readwrite');
 x.oncomplete=ok;x.onabort=x.onerror=()=>no(Error('بازیابی انجام نشد؛ اطلاعات قبلی دست نخورد'));
 try{for(const s of STORES){const st=x.objectStore(s);st.clear();
  for(const r of records[s])st.put(r);
  if(s==='meta')for(const r of t.data.meta.values())if(/^(install:|lastBackup)/.test(r.id))st.put(r)}}catch(e){x.abort()}})}
/* همان نام قبلی با تاریخ شمسی و ساعت و دقیقه */
function fileName(tag){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 return `shajare-${tag}-${p.year}-${p.month}-${p.day}-${p.hour}-${p.minute}.json`}
function download(text,tag){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 a.download=fileName(tag);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
const last=t=>{const v=t.data.meta.get('lastBackup')?.value;return v?new Date(v).toLocaleDateString('fa-IR'):''};
function dashboard(t){const l=t.live('persons'),n=f=>fa(l.filter(f).length),v=t.data.meta.get('lastBackup')?.value;
 const rows=[['کل افراد',()=>true],['زنده',p=>p.life==='a'],['درگذشته',p=>p.life==='d'],['شهید',p=>p.life==='s'],['نامشخص',p=>p.life==='u'],['مرد',p=>p.sex==='m'],['زن',p=>p.sex==='f']];
 return `<div class="stats">${rows.map(([x,f],i)=>{const k=['all','a','d','s','u','m','f'][i];return `<button data-act="stat:${k}"><b>${n(f)}</b>${x}</button>`}).join('')}</div>`+
  `<p>آخرین پشتیبان: ${last(t)||'هنوز تهیه نشده'}</p>`+(l.length&&(!v||Date.now()-new Date(v)>30*864e5)?'<p><b>یادآوری: از منوی «داده‌ها» پشتیبان تهیه کنید.</b></p>':'')}
function page(m,t,say){
 m.innerHTML=`<div class="box"><h2>پشتیبان‌گیری</h2><p id="last">آخرین پشتیبان: ${last(t)||'هنوز تهیه نشده'}</p>
 <label class="chk"><input type="checkbox" id="use" checked> فایل با رمز باشد</label>
 <div id="pw"><label>رمز (دست‌کم ۶ نویسه)<input type="password" id="p1" autocomplete="new-password"></label><label>تکرار رمز<input type="password" id="p2" autocomplete="new-password"></label><p>اگر رمز فراموش شود، فایل باز نمی‌شود.</p></div>
 <button id="save">ذخیره فایل پشتیبان</button></div>
 <div class="box"><h2>بازیابی</h2><p>همه اطلاعات شجره‌نامه با محتوای فایل جایگزین می‌شود. حساب ورود تغییر نمی‌کند.</p>
 <label>فایل پشتیبان<input type="file" id="f" accept=".json"></label><label>رمز فایل (اگر دارد)<input type="password" id="p3" autocomplete="off"></label>
 <button id="check">بررسی فایل</button><div id="res"></div></div>`;
 const $=s=>m.querySelector(s);
 $('#use').onchange=()=>$('#pw').hidden=!$('#use').checked;
 $('#save').onclick=async()=>{const use=$('#use').checked,a=$('#p1').value;
  if(use&&a.length<6)return say('رمز دست‌کم ۶ نویسه باشد',true);
  if(use&&a!==$('#p2').value)return say('رمز و تکرار آن یکسان نیستند',true);
  download(await make(t,use?a:''),'backup');await Auth.log('تهیه پشتیبان',use?'با رمز':'بدون رمز');t.put('meta',{id:'lastBackup',value:new Date().toISOString()});await t.save();$('#last').textContent='آخرین پشتیبان: '+last(t);$('#p1').value=$('#p2').value='';say('فایل پشتیبان '+(use?'با رمز':'بدون رمز')+' ساخته شد؛ پوشه Downloads را ببینید')};
 $('#f').onchange=()=>$('#res').innerHTML='';
 $('#check').onclick=async()=>{const file=$('#f').files[0],pass=$('#p3').value;$('#res').innerHTML='';
  if(!file)return say('فایل را انتخاب کنید',true);
  try{const o=await open(await file.text(),pass),live=o.records.persons.filter(p=>!p.deleted).length;
   $('#res').innerHTML=`<p>تاریخ فایل: ${new Date(o.date).toLocaleDateString('fa-IR')} ـ تعداد اشخاص: ${fa(live)}</p><p>پیش از جایگزینی، از اطلاعات فعلی هم یک فایل احتیاطی (${pass?'با همین رمز':'بدون رمز'}) دانلود می‌شود.</p><button id="go">تأیید و بازیابی</button>`;
   $('#go').onclick=async()=>{$('#go').disabled=true;try{if(t.data.persons.size)download(await make(t,pass),'before-restore');await replace(t,o.records);await Auth.log('بازیابی پشتیبان');say('بازیابی شد؛ برنامه دوباره باز می‌شود');setTimeout(()=>location.reload(),2500)}catch(x){say(x.message,true)}};
  }catch(x){say(x.message,true)}};
}
g.Backup={fileName,page,dashboard,make,open};
})(window);
