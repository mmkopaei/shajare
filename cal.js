/* شجره‌نامه من ـ ۸-الف: تقویم و مناسبت‌ها */
(function(g){
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const fa=n=>n.toLocaleString('fa-IR',{useGrouping:false});
const FMT=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'});
const parts=d=>{const o={};for(const p of FMT.formatToParts(d))o[p.type]=parseInt(p.value,10);return {y:o.year,m:o.month,d:o.day}};
/* شمسی به میلادی؛ تاریخ ناموجود: null */
function toG(y,m,d){if(!y||!m||!d)return null;
 const off=(m<=6?(m-1)*31:186+(m-7)*30)+d-1;
 for(const k of [0,-1,1,-2,2]){const x=new Date(2000,2,21+off+k,12);x.setFullYear(y+621,2,21+off+k);const p=parts(x);if(p.y===y&&p.m===m&&p.d===d)return x}
 return null}
const gText=x=>x.toLocaleDateString('fa-IR-u-ca-gregory',{year:'numeric',month:'long',day:'numeric'});
/* برای متن «۱۳۵۴/۰۵/۲۵» */
function greg(text){const a=String(text||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).match(/\d+/g);
 if(!a||a.length<3||+a[0]<1200||+a[0]>1500)return '';const x=toG(+a[0],+a[1],+a[2]);return x?gText(x):''}
function list(t){const out=[];let partial=0;
 for(const p of t.live('persons')){
  const add=(date,kind)=>{if(!date?.y)return;if(!date.m||!date.d){partial++;return}out.push({id:p.id,kind,y:date.y,m:date.m,d:date.d,life:p.life})};
  add(p.born,'birth');if(p.life==='d'||p.life==='s')add(p.died,'death')}
 return {out,partial}}
/* ۳۰ اسفند در سال غیرکبیسه: ۲۹ اسفند */
const inYear=(e,y)=>toG(y,e.m,e.d)||(e.m===12&&e.d===30?toG(y,12,29):null);
function next(e,now=new Date()){const today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);let y=parts(today).y,date=inYear(e,y);
 if(date&&date<today)date=inYear(e,++y);
 return date?{date,year:y,days:Math.round((date-today)/864e5)}:null}
function title(e,year){const n=year-e.y;if(n<1)return '';
 if(e.kind==='death')return 'سالگرد '+(e.life==='s'?'شهادت':'درگذشت')+' ـ '+fa(n)+' سال';
 return e.life==='a'?'تولد ـ '+fa(n)+' سالگی':'زادروز ـ '+fa(n)+' سال پیش'}
function row(t,say,e,year,date,when){const ttl=title(e,year);if(!ttl||!date)return '';
 const og=toG(e.y,e.m,e.d);
 return `<div class="ev ${e.kind}"><div><b>${esc(t.fullName(e.id,say))}</b><span>${e.kind==='death'?(e.life==='s'?'🌷':'🕯'):'🎂'} ${ttl}</span>
 <small>${fa(parts(date).d)} ${MONTHS[parts(date).m-1]} ${fa(year)} ـ ${gText(date)}${when?' ـ '+when:''}</small>
 <small>تاریخ ${e.kind==='birth'?'تولد':e.life==='s'?'شهادت':'درگذشت'}: ${fa(e.y)}/${fa(e.m)}/${fa(e.d)}${og&&e.y>=1200&&e.y<=1500?' ('+gText(og)+')':''}</small></div>
 <button type="button" data-p="${e.id}">صفحه شخص</button></div>`}
const bind=el=>el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{g.PersonStore.next=b.dataset.p;g.openPage('people')});
const when=n=>n===0?'امروز':n===1?'فردا':fa(n)+' روز دیگر';
function home(m,t){const {out}=list(t);if(!out.length)return;const say=t.sayyidSet();
 const soon=out.map(e=>({e,n:next(e)})).filter(x=>x.n&&x.n.days<=30&&title(x.e,x.n.year)).sort((a,b)=>a.n.days-b.n.days);
 const box=document.createElement('div');box.className='soon';
 box.innerHTML=`<h3>مناسبت‌های ۳۰ روز آینده</h3>${soon.map(x=>row(t,say,x.e,x.n.year,x.n.date,when(x.n.days))).join('')||'<p>مناسبتی در پیش نیست.</p>'}<button type="button" id="allcal">دیدن تقویم</button>`;
 m.querySelector('.box').append(box);bind(box);box.querySelector('#allcal').onclick=()=>g.openPage('cal')}
let st={m:0,y:0,kind:''};
function page(m,t){const now=parts(new Date()),say=t.sayyidSet(),{out,partial}=list(t);if(!st.m){st.m=now.m;st.y=now.y}
 const draw=()=>{const rows=out.filter(e=>e.m===st.m&&(!st.kind||e.kind===st.kind)).sort((a,b)=>a.d-b.d||a.y-b.y).map(e=>row(t,say,e,st.y,inYear(e,st.y))).join('');
  const first=toG(st.y,st.m,1),last=toG(st.y,st.m,st.m<=6?31:30)||toG(st.y,st.m,29);
  m.innerHTML=`<div class="box cal"><h2>تقویم و مناسبت‌ها</h2><div class="cbar"><button type="button" id="prev">ماه قبل</button><select id="mon" aria-label="ماه">${MONTHS.map((x,i)=>`<option value="${i+1}">${x}</option>`).join('')}</select><button type="button" id="nxt">ماه بعد</button></div>
  <p><b>${MONTHS[st.m-1]} ${fa(st.y)}</b><br><small>از ${gText(first)} تا ${gText(last)}</small></p>
  <button type="button" id="nowm">این ماه</button><select id="kind" aria-label="نوع مناسبت"><option value="">همه مناسبت‌ها</option><option value="birth">تولدها</option><option value="death">درگذشت و شهادت</option></select>
  ${rows||'<p>در این ماه مناسبتی ثبت نشده است.</p>'}${partial?`<p><small>${fa(partial)} تاریخ بدون ماه یا روز است و در تقویم نمی‌آید.</small></p>`:''}</div>`;
  const $=s=>m.querySelector(s);$('#mon').value=st.m;$('#kind').value=st.kind;bind(m);
  const go=d=>{st.m+=d;if(st.m<1){st.m=12;st.y--}if(st.m>12){st.m=1;st.y++}draw()};
  $('#nowm').onclick=()=>{st.m=now.m;st.y=now.y;draw()};
  $('#prev').onclick=()=>go(-1);$('#nxt').onclick=()=>go(1);$('#mon').onchange=e=>{st.m=+e.target.value;draw()};$('#kind').onchange=e=>{st.kind=e.target.value;draw()}};
 draw()}
/* سن و فاصله از درگذشت به سال، ماه، روز */
const read=s=>(String(s||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).match(/\d+/g)||[]).map(Number);
const len=(y,m)=>m<=6?31:m<=11?30:toG(y,12,30)?30:29;
/* تاریخ ناقص: «حدود»؛ تاریخ نادرست یا وارونه: خالی */
function span(a,b){const [y,m,d]=a,[Y,M,D]=b;if(!y||!Y)return '';
 if(!m||!d||!M||!D){const n=m&&M?Math.floor(((Y-y)*12+M-m)/12):Y-y;return n>0?'حدود '+fa(n)+' سال':''}
 const end=toG(Y,M,D);if(!toG(y,m,d)||!end)return '';
 const at=n=>{const t=y*12+m-1+n,yy=Math.floor(t/12),mm=t%12+1;return toG(yy,mm,Math.min(d,len(yy,mm)))};
 let n=(Y-y)*12+M-m;if(at(n)>end)n--;if(n<0)return '';
 const days=Math.round((end-at(n))/864e5);
 return [[Math.floor(n/12),'سال'],[n%12,'ماه'],[days,'روز']].filter(x=>x[0]).map(x=>fa(x[0])+' '+x[1]).join(' و ')||'کمتر از یک روز'}
function age(born,died,life,now=new Date()){const b=read(born),x=read(died),t=parts(now),today=[t.y,t.m,t.d],out=[];
 if(b[0]&&(b[0]<1200||b[0]>1500))return out;
 if(life==='a'){const s=span(b,today);if(s)out.push('سن: '+s)}
 else if((life==='d'||life==='s')&&x[0]>=1200&&x[0]<=1500){const w=life==='s'?'شهادت':'درگذشت',s=span(b,x),g2=span(x,today);
  if(s)out.push('سن هنگام '+w+': '+s);if(g2)out.push('گذشته از '+w+': '+g2)}
 return out}
g.Cal={age,span,page,home,greg,toG,next,parts};
})(globalThis);
