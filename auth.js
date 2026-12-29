/* ورود و امنیت پایه */
(function(g){
const MAX=5, WAIT=5*60000, DEF={lock:5,fx:true,theme:'dark',font:'VazirFD',size:16};
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let db;
const get=(s,k)=>req(db.transaction(s).objectStore(s).get(k));
const put=(s,v)=>new Promise((ok,no)=>{const t=db.transaction(s,'readwrite');t.objectStore(s).put(v);t.oncomplete=ok;t.onabort=t.onerror=()=>no(t.error)});
const all=s=>req(db.transaction(s).objectStore(s).getAll());
const hex=u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join('');
async function hash(text,salt){salt=salt||hex(crypto.getRandomValues(new Uint8Array(16)));
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(text),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:210000,hash:'SHA-256'},k,256);
 return {salt,h:hex(new Uint8Array(b))}}
const log=(type,note='')=>put('log',{id:crypto.randomUUID(),at:new Date().toISOString(),type,note}).catch(()=>{});
const newCode=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return [...crypto.getRandomValues(new Uint8Array(12))].map((b,i)=>(i&&i%4===0?'-':'')+a[b%32]).join('')};
const cleanCode=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,'');
function checkPass(p){if(p.length<8)throw Error('گذرواژه دست‌کم ۸ نویسه باشد')}
async function setPass(u,pass){checkPass(pass);const code=newCode();
 await put('users',{...u,pass:await hash(pass),code:await hash(cleanCode(code)),fails:0,until:0});return code}
/* شمارش تلاش ناموفق مشترک برای گذرواژه و کد بازیابی */
async function verify(field,value){const u=await get('users','admin');
 if(u.until>Date.now())throw Error('ورود موقتاً بسته است؛ '+Math.ceil((u.until-Date.now())/60000).toLocaleString('fa-IR')+' دقیقه دیگر تلاش کنید');
 const ok=(await hash(value,u[field].salt)).h===u[field].h;
 if(ok){u.fails=0;await put('users',u);return u}
 u.fails++;if(u.fails>=MAX){u.fails=0;u.until=Date.now()+WAIT}await put('users',u);await log('ورود ناموفق');
 throw Error(u.until>Date.now()?'پنج تلاش نادرست؛ ورود ۵ دقیقه بسته شد':(field==='code'?'کد بازیابی نادرست است':'نام کاربری یا گذرواژه نادرست است'))}
g.Auth={log,
 confirm:pass=>verify('pass',pass),
 async init(d){db=d},
 user:()=>get('users','admin'),
 async create(name,pass){if(await get('users','admin'))throw Error('مدیر قبلاً ساخته شده');if(!name.trim())throw Error('نام کاربری لازم است');
  const c=await setPass({id:'admin',name:name.trim()},pass);await log('ساخت حساب مدیر');return c},
 async login(name,pass){const u=await get('users','admin');
  /* نام نادرست هم جزو تلاش‌های ناموفق است */
  await verify('pass',name===null||name.trim()===u.name?pass:'\u0000');await log('ورود موفق')},
 async recover(code,pass){checkPass(pass);const u=await verify('code',cleanCode(code));const c=await setPass(u,pass);await log('بازنشانی گذرواژه با کد');return c},
 async change(old,pass){checkPass(pass);const u=await verify('pass',old);const c=await setPass(u,pass);await log('تغییر گذرواژه');return c},
 async logs(){return (await all('log')).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,100)},
 async settings(){return {...DEF,...await get('settings','main')}},
 save:s=>put('settings',{...s,id:'main'}),DEF};
})(globalThis);
