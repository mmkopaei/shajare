/* شجره‌نامه من ـ مرحله ۳-ب: اتصال صفحه تأییدشده شخص (person.html) به پایگاه داده */
(function(g){
const F='first last sex life nick job edu city addr mobile tel email telegram whatsapp eitaa insta ncode note dplace grave plot grow gnum'.split(' ');
const fa='۰۱۲۳۴۵۶۷۸۹', pad=n=>String(n).padStart(2,'0');
const toText=d=>d?.y?d.y+(d.m?'/'+pad(d.m)+(d.d?'/'+pad(d.d):''):''):'';
const toDate=t=>{const m=String(t||'').replace(/[۰-۹]/g,c=>fa.indexOf(c)).match(/\d+/g);return m?{y:+m[0],m:+m[1]||null,d:+m[2]||null}:null};
const norm=v=>JSON.stringify(v===undefined||v===false||v===''?null:v);
const pair=(a,b)=>[a,b].sort().join('|');
let t,say,root,chain=Promise.resolve();
const real=i=>i==='1'?root:i, demo=i=>i===root?'1':i;
function load(){
 const live=t.live('persons');root=t.data.meta.get('root')?.value;
 if(!t.person(root))root=[...live].sort((a,b)=>String(a.createdAt).localeCompare(String(b.createdAt)))[0]?.id||crypto.randomUUID();
 const db={};
 for(const p of live){const o=db[demo(p.id)]={sp:[],kids:[],sib:[],rel:{}};
  for(const k of F)if(p[k]!=null)o[k]=p[k];
  if(p.sfx!=null)o.sfx=p.sfx;
  Object.assign(o,{sy:!!p.sayyid,tt:p.title==='before'?'b':'a',chg:p.hist||[],born:toText(p.born),died:toText(p.died),place:p.bplace||''});
  const ph=t.data.photos.get(p.id);if(ph&&!ph.deleted)o.img=ph.data}
 if(!db['1'])db['1']={first:'شخص',last:'اصلی',sex:'m',life:'a',sp:[],kids:[],sib:[],rel:{}};
 const D=i=>db[demo(i)];
 for(const l of t.live('parents'))if(D(l.child)&&D(l.parent)){D(l.child)[l.role]=demo(l.parent);D(l.child)[l.role==='father'?'ft':'mt']=l.type;D(l.parent).kids.push(demo(l.child))}
 for(const m of t.live('marriages'))if(D(m.a)&&D(m.b)){const st=m.status==='d'?'v':m.status;D(m.a).sp.push({id:demo(m.b),st});D(m.b).sp.push({id:demo(m.a),st})}
 for(const s of t.live('siblings'))if(D(s.a)&&D(s.b))for(const [x,y] of [[s.a,s.b],[s.b,s.a]]){D(x).sib.push(demo(y));D(x).rel[demo(y)]=s.kind}
 return db}
function put(store,rec){const old=t.data[store].get(rec.id);
 if(!old||Object.keys(rec).some(k=>k==='sfx'?old[k]!==rec[k]&&!(old[k]==null&&rec[k]==null):norm(old[k])!==norm(rec[k])))t.put(store,rec)}
function links(store,want,key,alive){const have=new Map(t.live(store).map(r=>[key(r),r]));
 for(const [k,w] of want){put(store,{...w,id:have.get(k)?.id||crypto.randomUUID()});have.delete(k)}
 for(const r of have.values())if(alive(r))t.put(store,{id:r.id,deleted:new Date().toISOString()})}
function write(db){
 const ids=new Set(),P=new Map(),M=new Map(),S=new Map();
 for(const [i,o] of Object.entries(db)){const id=real(i);ids.add(id);
  const r={id,sayyid:!!o.sy,title:o.tt==='b'?'before':'after',hist:o.chg?.length?o.chg:null,born:toDate(o.born),died:toDate(o.died),bplace:o.place||'',sfx:o.sfx??null,deleted:null};
  for(const k of F)r[k]=o[k]||'';
  for(const k of locks(id))delete r[({sy:'sayyid',tt:'title',chg:'hist',place:'bplace'})[k]||k];
  put('persons',r);
  const ph=t.data.photos.get(id);if(!locks(id).includes('img')&&o.img&&(ph?.data!==o.img||ph.deleted))t.put('photos',{id,person:id,data:o.img,deleted:null});
  for(const [role,tk] of [['father','ft'],['mother','mt']])if(db[o[role]]){const parent=real(o[role]);P.set(id+'|'+parent,{child:id,parent,role,type:o[tk]||'bio'})}
  for(const s of o.sp)if(db[s.id]){const b=real(s.id),k=pair(id,b);if(!M.has(k))M.set(k,{a:id,b,status:s.st==='v'?'d':s.st})}
  for(const x of o.sib)if(db[x]){const b=real(x),k=pair(id,b);if(!S.has(k))S.set(k,{a:id,b,kind:o.rel[x]||'f'})}}
 for(const p of t.live('persons'))if(!ids.has(p.id)&&!isViewId(p.id)){Auth.log('حذف شخص',[p.first,p.last].join(' '));t.remove(p.id)}
 const both=(a,b)=>ids.has(a)&&ids.has(b);
 /* جفت‌ها بدون توجه به ترتیب مقایسه می‌شوند */
 const have=(store)=>new Map(t.live(store).map(r=>[pair(r.a,r.b),r]));
 for(const [map,store] of [[M,'marriages'],[S,'siblings']]){const h=have(store);for(const [k,w] of map){const old=h.get(k);if(old){w.a=old.a;w.b=old.b}}}
 links('parents',P,r=>r.child+'|'+r.parent,r=>both(r.child,r.parent)&&!(isViewId(r.child)&&isViewId(r.parent)));
 links('marriages',M,r=>pair(r.a,r.b),r=>both(r.a,r.b));
 links('siblings',S,r=>pair(r.a,r.b),r=>both(r.a,r.b));
 put('meta',{id:'root',value:root})}
function setRoot(db,i){db[i]&&write(db);root=real(i);t.put('meta',{id:'root',value:root});chain=chain.then(()=>t.save()).catch(()=>say('ذخیره نشد؛ برنامه را دوباره باز کنید.',true))}
const persist=()=>{chain=chain.then(()=>t.save()).catch(()=>say('ذخیره نشد؛ برنامه را دوباره باز کنید.',true))};
const deleted=()=>[...t.data.persons.values()].filter(p=>p.deleted).sort((a,b)=>b.deleted.localeCompare(a.deleted)).map(p=>({id:p.id,name:[p.first,p.last,p.sfx].filter(Boolean).join(' '),when:new Date(p.deleted).toLocaleDateString('fa-IR')}));
function restore(id){t.restore(id);
 /* اگر پس از حذف، والد دیگری ثبت شده، همان والد جدید می‌ماند */
 const alive=t.live('parents').filter(l=>t.person(l.child)&&t.person(l.parent));
 for(const l of alive)if((l.parent===id||l.child===id)&&alive.some(x=>x!==l&&!x.deleted&&x.child===l.child&&x.role===l.role&&!t.data.parents.get(x.id).deleted))t.put('parents',{id:l.id,deleted:new Date().toISOString()});
 persist()}
const isViewId=id=>!!t.data.meta.get('viewonly')?.value?.includes(id);
const ALLK=[...F,'born','died','place','sy','tt','chg','sfx','img','ft','mt'];
const locks=id=>{if(!isViewId(id))return [];const l=t.data.meta.get('locked')?.value?.[id]||ALLK;
 /* پسوند ارثی هم جزو نام خانوادگیِ قفل‌شده است */
 return l.includes('last')&&!l.includes('sfx')&&t.person(id)&&t.suffix(id)?[...l,'sfx']:l};
g.PersonStore={locks:i=>locks(real(i)),isView:i=>isViewId(real(i)),note:i=>t.data.meta.get('note:'+real(i))?.value||'',setNote(i,v){t.put('meta',{id:'note:'+real(i),value:v});persist()},init(tree,s){t=tree;say=s},goto(){const i=this.next;this.next=null;return i&&t.person(i)?demo(i):null},
 /* داده عکس هم پاک می‌شود تا در فایل‌های بعدی ارسال نشود */
 delPhoto(i){t.put('photos',{id:real(i),deleted:new Date().toISOString(),data:''});persist()},
 chart(i){g.Chart.open(real(i));g.openPage('chart')},
 album(i){g.Album.open(real(i));g.openPage('album')},
 kin(i){g.Kin.open(real(i));g.openPage('kin')},take(){const i=this.target;this.target=null;return i&&t.person(i)?demo(i):null},deleted,restore,setRoot,load,save(db){write(db);chain=chain.then(()=>t.save()).catch(e=>{console.error(e);say('ذخیره نشد؛ برنامه را دوباره باز کنید.',true)})}};
g.PersonPage=(m,tree,s,fx)=>{t=tree;say=s;m.classList.add('wide');
 m.innerHTML=`<iframe id="pp" title="صفحه شخص" src="person.html${fx?'':'#still'}" allowfullscreen></iframe>`;
 const f=m.firstChild;f.style.height=innerHeight-document.querySelector('#head').offsetHeight+'px'};
})(window);
