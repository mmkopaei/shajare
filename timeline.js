/* شجره‌نامه من ـ ۸-ب: خط زمانی */
(function(g){
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fa=n=>n.toLocaleString('fa-IR',{useGrouping:false});
const norm=s=>String(s||'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065F\u0640\u200c\s]/g,'');
const digits=s=>(String(s||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).match(/\d+/g)||[]).map(Number);
const TYPES={birth:['🎂','تولد'],death:['🕯','درگذشت'],martyr:['🌷','شهادت'],name:['✎','تغییر نام']};
const dateText=e=>!e.y?'':fa(e.y)+(e.m?'/'+fa(e.m)+(e.d?'/'+fa(e.d):''):'');
/* رویدادهای یک شخص؛ تاریخ تغییر نام متن آزاد است */
function events(p){const out=[],add=(type,y,m,d,note)=>out.push({id:p.id,type,y:y||0,m:m||0,d:d||0,note});
 if(p.born?.y)add('birth',p.born.y,p.born.m,p.born.d);
 if((p.life==='d'||p.life==='s')&&p.died?.y)add(p.life==='s'?'martyr':'death',p.died.y,p.died.m,p.died.d);
 for(const h of p.hist||[]){let [y,m,d]=digits(h.date);if(!(y>=1200&&y<=1500))y=m=d=0;
  const old=[h.first,h.last].filter(Boolean).join(' ');if(old||y)add('name',y,m,d,old?'نام پیشین: '+old:'')}
 return out}
let st={who:null,type:'',from:'',to:'',desc:false};
function page(m,t){
 const say=t.sayyidSet(),name=i=>t.fullName(i,say),people=t.live('persons');
 const parents=i=>t.parentsOf(i).map(l=>(l.role==='father'?'پدر: ':'مادر: ')+name(l.parent)).join('، ')||'والدین ثبت نشده';
 const all=people.flatMap(events);if(!t.person(st.who))st.who=null;
 m.innerHTML=`<div class="box tl"><h2>خط زمانی</h2><input type="search" id="tq" autocomplete="off" placeholder="جستجوی یک شخص (خالی: همه)"><div id="tfound"></div>
 <button type="button" id="tall" hidden>نمایش همه خانواده</button>
 <div class="cbar"><select id="ttype" aria-label="نوع رویداد"><option value="">همه رویدادها</option>${Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('')}</select><button type="button" id="tsort"></button></div>
 <div class="cbar"><label>از سال<input id="tfrom" inputmode="numeric" autocomplete="off"></label><label>تا سال<input id="tto" inputmode="numeric" autocomplete="off"></label></div><div id="tlist"></div></div>`;
 const $=s=>m.querySelector(s);
 const draw=()=>{
  /* برای یک شخص: رویدادهای خودش، همسران و فرزندانش */
  let rel=null;if(st.who){rel=new Map([[st.who,'']]);
   for(const c of t.childrenOf(st.who))rel.set(c,'فرزند');
   for(const x of t.marriagesOf(st.who))rel.set(x.a===st.who?x.b:x.a,'همسر')}
  const from=digits(st.from)[0]||0,to=digits(st.to)[0]||0;
  const list=all.filter(e=>(!rel||rel.has(e.id))&&(!st.type||e.type===st.type)&&(!from||e.y>=from)&&(!to||(e.y&&e.y<=to)));
  const dated=list.filter(e=>e.y).sort((a,b)=>(a.y-b.y||a.m-b.m||a.d-b.d)*(st.desc?-1:1)),undated=list.filter(e=>!e.y);
  const row=e=>`<li class="${e.type}"><button type="button" data-p="${e.id}"><small>${dateText(e)||'بدون تاریخ'}</small><b>${TYPES[e.type][0]} ${TYPES[e.type][1]} ـ ${esc(name(e.id))}</b>${rel?.get(e.id)?`<small>${rel.get(e.id)}</small>`:''}${e.note?`<small>${esc(e.note)}</small>`:''}</button></li>`;
  let year=0,html='';for(const e of dated){if(e.y!==year){year=e.y;html+=`<li class="year">${fa(year)}</li>`}html+=row(e)}
  $('#tlist').innerHTML=(st.who?`<p>رویدادهای «${esc(name(st.who))}»، همسر و فرزندان</p>`:'')+`<p><small>${fa(list.length)} رویداد</small></p>`+(html?`<ol>${html}</ol>`:'')+(undated.length?`<h3>بدون تاریخ</h3><ol>${undated.map(row).join('')}</ol>`:'')+(list.length?'':'<p>رویدادی پیدا نشد.</p>');
  $('#tlist').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{g.PersonStore.next=b.dataset.p;g.openPage('people')});
  $('#tq').value=st.who?name(st.who):'';$('#tfound').innerHTML='';$('#tall').hidden=!st.who;$('#tsort').textContent=st.desc?'از جدید به قدیم':'از قدیم به جدید'};
 $('#ttype').value=st.type;$('#tfrom').value=st.from;$('#tto').value=st.to;
 $('#ttype').onchange=e=>{st.type=e.target.value;draw()};$('#tsort').onclick=()=>{st.desc=!st.desc;draw()};
 $('#tfrom').oninput=e=>{st.from=e.target.value;if(!st.from||digits(st.from)[0]>999)draw()};
 $('#tto').oninput=e=>{st.to=e.target.value;if(!st.to||digits(st.to)[0]>999)draw()};
 $('#tall').onclick=()=>{st.who=null;draw()};$('#tq').onfocus=()=>$('#tq').select();
 $('#tq').oninput=()=>{const q=norm($('#tq').value),l=q?people.filter(p=>norm(name(p.id)+(p.nick||'')).includes(q)):[];
  $('#tfound').innerHTML=l.slice(0,12).map(p=>`<div class="row"><span><b>${esc(name(p.id))}</b><small>${esc(parents(p.id))}</small></span><button type="button" data-w="${p.id}">انتخاب</button></div>`).join('')+(q&&!l.length?'<p>کسی پیدا نشد.</p>':'');
  $('#tfound').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.who=b.dataset.w;draw()})};
 draw()}
g.Timeline={page,events};
})(globalThis);
