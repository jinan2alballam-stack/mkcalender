'use strict';
/* ---------- dates: always 'YYYY-MM-DD' strings, computed in UTC so no timezone surprises ---------- */
const $=(s,r=document)=>r.querySelector(s),FIRST='2027-01-01',LAST='2027-12-31',DAY=864e5;
const T=d=>Date.parse(d+'T00:00:00Z'),S=t=>new Date(t).toISOString().slice(0,10),add=(d,n)=>S(T(d)+n*DAY),dow=d=>new Date(T(d)).getUTCDay();
const pad=n=>String(n).padStart(2,'0'),clamp=d=>d<FIRST?FIRST:d>LAST?LAST:d,diff=(a,b)=>Math.round((T(b)-T(a))/DAY);
const today=()=>{const n=new Date();return`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}`};
const isDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(T(s))&&S(T(s))===s;
const ar=x=>String(x).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],WS=['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
const HUE=[255,15,150,340,75,50,30,205,300,60,180,275];
const HM=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
let HF=null;try{HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'})}catch(_){}
const hijri=d=>{if(!HF)return null;const p={};HF.formatToParts(T(d)).forEach(x=>p[x.type]=x.value);return{d:+p.day,m:+p.month,y:parseInt(p.year)}};
const hText=d=>{const h=hijri(d);return h?ar(`${h.d} ${HM[h.m-1]} ${h.y}`)+'هـ':''};
const dText=d=>ar(+d.slice(8))+' '+MON[+d.slice(5,7)-1],full=d=>WD[dow(d)]+' '+dText(d);
const time=t=>{if(!t)return'';let[h,m]=t.split(':');h=+h;return ar(`${h%12||12}:${m}`)+(h<12?' ص':' م')};
const inDays=n=>n===0?'اليوم':n===1?'باچر':n===2?'بعد يومين':n<=10?`بعد ${ar(n)} أيام`:`بعد ${ar(n)} يوم`;

/* ---------- official holidays. ok = announced or fixed; the rest are calculated and may shift by a day ---------- */
const HOL=[
{id:'ny',n:'عطلة رأس السنة الميلادية',d:'2027-01-03',l:1,ok:1},{id:'isra',n:'عطلة الإسراء والمعراج',d:'2027-01-07',l:1,ok:1},
{id:'nat',n:'العيد الوطني',d:'2027-02-25',l:1,ok:1},{id:'lib',n:'عيد التحرير',d:'2027-02-26',l:1,ok:1},
{id:'fitr',n:'عيد الفطر',d:'2027-03-09',l:3},{id:'araf',n:'وقفة عرفة',d:'2027-05-15',l:1},{id:'adha',n:'عيد الأضحى',d:'2027-05-16',l:3},
{id:'hij',n:'رأس السنة الهجرية',d:'2027-06-06',l:1},{id:'mawl',n:'المولد النبوي',d:'2027-08-14',l:1},{id:'isra2',n:'الإسراء والمعراج',d:'2027-12-25',l:1}];
const CAT={work:['الدوام','#2f6fd0'],me:['شخصي','#8a56c9'],fit:['صحة ورياضة','#1d8a5b'],fam:['أهل وربع','#d0457c'],pay:['فواتير ومصاريف','#b7791f'],buy:['مشتريات','#14889a']};
const REP={'':'ما يتكرر',daily:'كل يوم',work:'أيام الدوام (أحد–خميس)',weekly:'كل أسبوع',monthly:'كل شهر',yearly:'كل سنة'};
const REM={'':'بدون تنبيه','0':'بوقته','10':'قبل ١٠ دقايق','30':'قبل نص ساعة','60':'قبل ساعة','1440':'قبل يوم'};

/* ---------- storage: this device only ---------- */
const KEY='razname27';
function clean(o){
  const r={items:[],notes:{},hol:{},hint:!!(o&&o.hint)};if(!o||typeof o!=='object')return r;
  for(const x of Array.isArray(o.items)?o.items:[]){
    if(!x||typeof x.t!=='string'||!x.t.trim())continue;
    const date=isDate(x.date)?x.date:'';
    r.items.push({id:/^[\w-]{1,40}$/.test(x.id)?x.id:uid(),t:x.t.slice(0,300),cat:Object.hasOwn(CAT,x.cat)?x.cat:'me',date,time:date&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)?x.time:'',
      rep:date&&Object.hasOwn(REP,x.rep)?x.rep:'',until:isDate(x.until)?x.until:'',rem:date&&Object.hasOwn(REM,x.rem)?String(x.rem):'',note:String(x.note||'').slice(0,5000),
      done:Array.isArray(x.done)?x.done.filter(d=>d==='x'||isDate(d)):[],skip:Array.isArray(x.skip)?x.skip.filter(isDate):[]});
  }
  for(const k in o.notes||{})if(isDate(k)&&typeof o.notes[k]==='string')r.notes[k]=o.notes[k].slice(0,20000);
  for(const h of HOL)if(o.hol&&isDate(o.hol[h.id]))r.hol[h.id]=o.hol[h.id];
  return r;
}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
let db;
try{db=clean(JSON.parse(localStorage.getItem(KEY)))}catch(_){db=clean(null)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(_){toast('ما قدرت أحفظ — مساحة التخزين مقفلة أو ممتلئة');return false}}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

/* ---------- queries ---------- */
function occurs(x,d){
  if(!x.date||d<x.date||(x.until&&x.rep&&d>x.until)||x.skip.includes(d))return false;
  if(!x.rep)return d===x.date;
  const w=dow(d),a=+x.date.slice(8),b=+d.slice(8),end=add(d,1).slice(8)==='01';
  switch(x.rep){case'daily':return true;case'work':return w<5;case'weekly':return w===dow(x.date);
    case'monthly':return a===b||(end&&a>b);case'yearly':return x.date.slice(5)===d.slice(5)||(x.date.slice(5)==='02-29'&&end&&d.slice(5)==='02-28')}
}
const isDone=(x,d)=>x.done.includes(x.rep?d:'x');
const on=d=>db.items.filter(x=>occurs(x,d)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
const hStart=h=>db.hol[h.id]||h.d,holOn=d=>HOL.filter(h=>d>=hStart(h)&&d<add(hStart(h),h.l));
const nextOcc=(x,from)=>{let d=x.date>from?x.date:from;for(;d<=LAST;d=add(d,1))if(occurs(x,d)&&!isDone(x,d))return d;return''};

/* ---------- views ---------- */
let tab='day',cur=clamp(today()),filter='',q='';
const GEAR='<button class="ic" data-a="more" aria-label="الإعدادات والنسخ الاحتياطي"><svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></button>';
const ARR=(a,l,p)=>`<button class="ic" data-a="${a}" aria-label="${l}"><svg viewBox="0 0 24 24"><path d="${p}"/></svg></button>`;
const PREV=(a,l)=>ARR(a,l,'M9 5l7 7-7 7'),NEXT=(a,l)=>ARR(a,l,'M15 5l-7 7 7 7');
function item(x,d,showDate){
  const dn=isDone(x,d),m=[showDate&&d?full(d):'',time(x.time),CAT[x.cat][0],x.rep?REP[x.rep]:'',x.note?x.note.split('\n')[0].slice(0,60):''].filter(Boolean).join('، ');
  return`<div class="it ${dn?'done':''}" style="--c:${CAT[x.cat][1]}"><button class="ck" role="checkbox" aria-checked="${dn}" aria-label="${esc(x.t)}" data-a="tick" data-id="${x.id}" data-d="${d}"><i></i></button><button class="bd" data-a="edit" data-id="${x.id}" data-d="${d}"><b>${esc(x.t)}</b><small>${esc(m)}</small></button></div>`;
}
const holBox=d=>holOn(d).map(h=>`<div class="note h"><b>${h.n}</b>${h.ok||db.hol[h.id]?'':' — تاريخ متوقع، ممكن يفرق يوم'}</div>`).join('');
const dayList=(d,e)=>{const l=on(d);return`<div class="list">${l.length?l.map(x=>item(x,d)).join(''):`<p class="empty">${e}</p>`}</div>`};
const quick=()=>`<form class="quick" data-f="quick"><input name="t" maxlength="300" placeholder="مهمة سريعة لهاليوم" aria-label="مهمة سريعة" autocomplete="off" enterkeyhint="done"><button class="btn">إضافة</button></form>`;
function hint(){
  if(db.hint||matchMedia('(display-mode:standalone)').matches||navigator.standalone)return'';
  const ios=/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  return`<div class="note"><b>أول خطوة: تثبيت الرزنامة، والكتابة بعدها</b><br>${ios?'من سفاري: زر المشاركة، بعدين «إضافة إلى الشاشة الرئيسية». اللي ينكتب هني بالمتصفح ما ينتقل للأيقونة.':'من كروم: القائمة ⋮، بعدين «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».'}<br><button data-a="nohint">فهمت</button></div>`;
}
function vDay(){
  const now=today(),d=cur,st=add(d,-dow(d));let w='';
  for(let i=0;i<7;i++){const k=add(st,i),o=k<FIRST||k>LAST;w+=o?'<span></span>':`<button data-a="go" data-d="${k}" class="${k===d?'on':''} ${holOn(k).length?'hol':''}" aria-label="${full(k)}" ${k===d?'aria-current="date"':''}>${WS[i]}<b>${ar(+k.slice(8))}</b>${on(k).some(x=>!isDone(x,k))?'•':''}</button>`}
  const nh=HOL.map(h=>[h,hStart(h)]).filter(x=>x[1]>now).sort((a,b)=>a[1]<b[1]?-1:1)[0];
  return`<header class="top">${PREV('dprev','اليوم اللي قبل')}<h1>${dText(d)}<small>${WD[dow(d)]}${d===now?' (اليوم)':''}، ${hText(d)}</small></h1>${NEXT('dnext','اليوم اللي بعد')}${GEAR}</header>
${hint()}<div class="week">${w}</div>${now>=FIRST&&now<=LAST&&d!==now?'<p class="row" style="margin-bottom:14px"><button class="btn s" data-a="today">رجوع لليوم</button></p>':''}${holBox(d)}${quick()}${dayList(d,'ما في شي مسجل بهاليوم')}
<label>ملاحظات اليوم<textarea id="dn" rows="4" placeholder="أي شي للتذكير">${esc(db.notes[d]||'')}</textarea></label>
${nh?`<p class="hint">العطلة الياية: ${nh[0].n}، ${full(nh[1])} (${inDays(diff(now,nh[1]))})${nh[0].ok||db.hol[nh[0].id]?'':'، متوقعة'}</p>`:''}`;
}
function vMonth(){
  const m=+cur.slice(5,7),a=`2027-${pad(m)}-01`,n=new Date(Date.UTC(2027,m,0)).getUTCDate(),now=today();
  let g=WS.map(x=>`<div class="wd">${x}</div>`).join('')+'<span></span>'.repeat(dow(a));
  for(let i=0;i<n;i++){const d=add(a,i),l=on(d),h=hijri(d),ho=holOn(d);
    g+=`<button class="day ${dow(d)>4?'we':''} ${ho.length?'hol':''} ${d===cur?'sel':''} ${d===now?'now':''}" data-a="sel" data-d="${d}" aria-pressed="${d===cur}" aria-label="${full(d)}${ho.map(x=>'، '+x.n).join('')}${l.length?'، '+ar(l.length)+' مسجل':''}"><b>${ar(i+1)}</b><small>${h?ar(h.d):''}</small><span class="dots">${l.slice(0,4).map(x=>`<i style="--c:${CAT[x.cat][1]}"></i>`).join('')}</span></button>`}
  const h1=hijri(a),h2=hijri(add(a,n-1));
  return`<header class="top">${m>1?PREV('mprev','الشهر اللي قبل'):''}<h1>${MON[m-1]}<small>${h1?HM[h1.m-1]+(h1.m!==h2.m?' – '+HM[h2.m-1]:'')+' '+ar(h2.y)+'هـ':ar(2027)}</small></h1>${m<12?NEXT('mnext','الشهر اللي بعد'):''}${GEAR}</header><div class="grid">${g}</div>
<h2 class="sec">${full(cur)}</h2>${holBox(cur)}${dayList(cur,'ما في شي بهاليوم، الإضافة من زر +')}${db.notes[cur]?`<div class="note" style="white-space:pre-wrap">${esc(db.notes[cur])}</div>`:''}`;
}
function vYear(){
  const now=today();let o='';
  for(let m=1;m<=12;m++){const a=`2027-${pad(m)}-01`,n=new Date(Date.UTC(2027,m,0)).getUTCDate();let g='<i></i>'.repeat(dow(a));
    for(let i=0;i<n;i++){const d=add(a,i);g+=`<span class="${holOn(d).length?'hol':''} ${d===now?'now':on(d).length?'has':''}">${ar(i+1)}</span>`}
    o+=`<button class="mon" style="--h:${HUE[m-1]};--acc:oklch(var(--yl) .12 ${HUE[m-1]});--soft:oklch(var(--ys) .05 ${HUE[m-1]})" data-a="mon" data-m="${m}" aria-label="${MON[m-1]}"><h2>${MON[m-1]}</h2><div class="mg" aria-hidden="true">${g}</div></button>`}
  const left=now<FIRST?`باقي ${ar(diff(now,FIRST))} يوم على السنة اليديدة`:now>LAST?'خلصت السنة':`باقي ${ar(diff(now,LAST))} يوم على نهاية السنة`;
  return`<header class="top"><h1>${ar(2027)}<small>${left}</small></h1>${GEAR}</header><div class="year">${o}</div>`;
}
function vTasks(){
  return`<header class="top"><h1>مهامي</h1>${GEAR}</header><input id="q" type="search" value="${esc(q)}" placeholder="بحث بالمهام" aria-label="بحث"><div class="chips"><button data-a="fil" data-c="" class="${filter?'':'on'}" aria-pressed="${!filter}">الكل</button>${Object.entries(CAT).map(([k,v])=>`<button data-a="fil" data-c="${k}" class="${filter===k?'on':''}" aria-pressed="${filter===k}">${v[0]}</button>`).join('')}</div><div id="tl">${taskList()}</div>`;
}
function taskList(){
  const now=today(),wk=add(now,7),G={late:[],week:[],later:[],none:[],done:[]};
  for(const x of db.items){
    if((filter&&x.cat!==filter)||(q&&!(x.t+' '+x.note).toLowerCase().includes(q.toLowerCase())))continue;
    if(!x.rep&&isDone(x))G.done.push([x,x.date]);else if(!x.date)G.none.push([x,'']);
    else{const d=x.rep?nextOcc(x,now):x.date;if(!d)G.done.push([x,x.date]);else(d<now?G.late:d<=wk?G.week:G.later).push([x,d])}
  }
  const o=(k,t)=>G[k].length?`<h2 class="sec ${k}">${t}<span>${ar(G[k].length)}</span></h2><div class="list">${G[k].sort((a,b)=>(a[1]+a[0].time).localeCompare(b[1]+b[0].time)).map(([x,d])=>item(x,d,1)).join('')}</div>`:'';
  return o('late','متأخرة')+o('week','خلال أسبوع')+o('later','بعدين')+o('none','بدون تاريخ')+o('done','خلصت')||`<div class="list"><p class="empty">${q||filter?'ما لقيت شي بهالبحث':'القائمة فاضية، الإضافة من زر +'}</p></div>`;
}
function render(){
  document.documentElement.style.setProperty('--h',HUE[+cur.slice(5,7)-1]);
  $('#view').innerHTML={day:vDay,month:vMonth,year:vYear,tasks:vTasks}[tab]();
  document.querySelectorAll('nav button').forEach(b=>{const s=b.dataset.tab===tab;b.classList.toggle('on',s);s?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
}

/* ---------- add / edit ---------- */
const dlg=$('#dlg'),opts=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}" ${k===String(v)?'selected':''}>${Array.isArray(t)?t[0]:t}</option>`).join('');
const head=t=>`<div class="hd"><h2>${t}</h2><button type="button" class="ic" data-a="close" aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
let ed=null,edDay='';
function openForm(x,d){
  ed=x||null;edDay=d||'';
  const v=x||{t:'',cat:filter&&tab==='tasks'?filter:'me',date:tab==='tasks'?'':cur,time:'',rep:'',until:'',rem:'',note:''};
  dlg.innerHTML=`<form class="in" data-f="item">${head(x?'تعديل':'إضافة')}
<label>العنوان<input name="t" required maxlength="300" value="${esc(v.t)}" autocomplete="off"></label>
<label>النوع<select name="cat">${opts(CAT,v.cat)}</select></label>
<div class="two"><label>التاريخ (اختياري)<input type="date" name="date" min="${v.date&&v.date<FIRST?v.date:FIRST}" max="${LAST}" value="${v.date}"></label><label>الوقت (اختياري)<input type="time" name="time" value="${v.time}"></label></div>
<div class="two"><label>التكرار<select name="rep">${opts(REP,v.rep)}</select></label><label>التنبيه<select name="rem">${['','0','10','30','60','1440'].map(k=>`<option value="${k}" ${k===v.rem?'selected':''}>${REM[k]}</option>`).join('')}</select></label></div>
<label id="ul">يتكرر لين (اختياري)<input type="date" name="until" min="${FIRST}" max="${LAST}" value="${v.until}"></label>
<p class="hint" id="rh">التنبيه يوصلج من تقويم التلفون: بعد الحفظ يطلع زر «إضافة لتقويم التلفون».</p>
<label>تفاصيل<textarea name="note" rows="3">${esc(v.note)}</textarea></label>
<div class="row"><button class="btn">حفظ</button>${x?`${x.date?'<button type="button" class="btn s" data-a="ics1">لتقويم التلفون</button>':''}${x.rep&&d?'<button type="button" class="btn d" data-a="skip">حذف هاليوم بس</button>':''}<button type="button" class="btn d" data-a="del">${x.rep?'حذف كل التكرار':'حذف'}</button>`:''}</div></form>`;
  sync();dlg.showModal();if(!x)$('[name=t]',dlg).focus();
}
function sync(){const f=$('form[data-f=item]',dlg);if(!f)return;$('#ul').hidden=!f.rep.value;$('#rh').hidden=!f.rem.value;
  for(const k of['date','time'])f[k].setCustomValidity('');}
function submitItem(f){
  const v=Object.fromEntries(new FormData(f));v.t=v.t.trim();if(!v.t){f.t.value='';f.t.reportValidity();return}
  if(!v.date&&(v.time||v.rep||v.rem)){f.date.setCustomValidity('لازم تاريخ أول');f.date.reportValidity();return}
  if(!v.rep)v.until='';if(v.until&&v.until<v.date){f.until.setCustomValidity('لازم يكون بعد تاريخ البداية');f.until.reportValidity();f.until.setCustomValidity('');return}
  let x=ed;
  if(x){if(!!x.rep!==!!v.rep)x.done=[];if(x.rep!==v.rep||x.date!==v.date)x.skip=[];Object.assign(x,v)}else{x={id:uid(),done:[],skip:[],...v};db.items.push(x)}
  const ok=save();dlg.close();if(x.date&&tab!=='tasks'&&!x.rep)cur=clamp(x.date);render();
  if(ok)x.rem?toast('انحفظت','إضافة لتقويم التلفون',()=>ics([x])):toast('انحفظت');
}
function remove(x){const i=db.items.indexOf(x);db.items.splice(i,1);save();dlg.close();render();toast('انحذفت','تراجع',()=>{db.items.splice(i,0,x);save();render()})}

/* ---------- settings ---------- */
function openMore(){
  dlg.innerHTML=`<div class="in">${head('الإعدادات')}
<section class="set"><h3>نسخة احتياطية</h3><p class="hint">كل شي محفوظ بهالتلفون بس. الأفضل أخذ نسخة كل فترة، خصوصاً قبل تغيير التلفون أو مسح الأيقونة.</p><div class="row"><button class="btn" data-a="backup">حفظ نسخة</button><button class="btn s" data-a="restore">استرجاع نسخة</button></div><input type="file" id="rf" accept=".json,application/json" hidden></section>
<section class="set"><h3>تقويم التلفون</h3><p class="hint">ينزل ملف فيه كل المهام المؤرخة مع تنبيهاتها، ولما ينفتح تنضاف لتقويم التلفون. أي تعديل بعدها هني ما يتحدث هناك.</p><button class="btn s" data-a="icsall">تنزيل ملف التقويم</button></section>
<section class="set"><h3>العطل الرسمية</h3><p class="hint">العطل الدينية متوقعة وتعتمد على الإعلان الرسمي. إذا تغيّر التاريخ، التعديل من هني.</p>${HOL.map(h=>`<div class="hr"><div>${h.n}<small>${h.l>1?ar(h.l)+' أيام، ':''}${db.hol[h.id]?'معدّل':h.ok?'مؤكد':'متوقع'}</small></div><input type="date" data-h="${h.id}" min="${FIRST}" max="${LAST}" value="${hStart(h)}" aria-label="${h.n}"></div>`).join('')}</section></div>`;
  dlg.showModal();
}
function download(name,type,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function backup(){
  const n=`razname-2027-${today()}.json`,t=JSON.stringify(db),f=new File([t],n,{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  download(n,'application/json',t);
}
async function restore(file){
  let o;try{o=JSON.parse(await file.text());if(!o||!Array.isArray(o.items))throw 0}catch(_){dlg.close();toast('هالملف مو نسخة من الرزنامة');return}
  const n=clean(o);if(!confirm(`النسخة فيها ${ar(n.items.length)} مهمة، وراح تحل محل ${ar(db.items.length)} الموجودة الحين. نكمل؟`))return;
  const old=db;db=n;save();dlg.close();render();toast('رجعت النسخة','تراجع',()=>{db=old;save();render()});
}
/* iCalendar export (RFC 5545), floating local times */
function icsText(items){
  const E=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1'),D=d=>d.replace(/-/g,''),enc=new TextEncoder();
  const fold=l=>{let o='',n=0;for(const c of l){const b=enc.encode(c).length;if(n+b>74){o+='\r\n ';n=1}o+=c;n+=b}return o};
  const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Razname 2027//AR','CALSCALE:GREGORIAN'];
  for(const x of items){if(!x.date)continue;
    let first=x.date;if(x.rep==='work')while(dow(first)>4)first=add(first,1);
    const tm=x.time?'T'+x.time.replace(':','')+'00':'',val=d=>tm?`:${D(d)}${tm}`:`;VALUE=DATE:${D(d)}`;
    L.push('BEGIN:VEVENT',`UID:${x.id}@razname27`,`DTSTAMP:${stamp}`,'DTSTART'+val(first));
    if(tm)L.push('DURATION:PT30M');
    if(x.rep){const n=+x.date.slice(8);let r={daily:'FREQ=DAILY',work:'FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH',weekly:'FREQ=WEEKLY',yearly:'FREQ=YEARLY',monthly:'FREQ=MONTHLY'}[x.rep];
      if(x.rep==='monthly'&&n>28)r+=`;BYMONTHDAY=${Array.from({length:n-27},(_,i)=>28+i).join(',')};BYSETPOS=-1`;
      L.push(`RRULE:${r};UNTIL=${D(x.until||LAST)}${tm?'T235959':''}`);x.skip.forEach(d=>L.push('EXDATE'+val(d)))}
    L.push('SUMMARY:'+E(x.t));if(x.note)L.push('DESCRIPTION:'+E(x.note));
    if(x.rem){const n=+x.rem,tr=tm?`-PT${n}M`:n===1440?'-PT15H':'PT9H';L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+E(x.t),'TRIGGER:'+tr,'END:VALARM')}
    L.push('END:VEVENT')}
  L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n';
}
function ics(items){items=items.filter(x=>x.date);if(!items.length){dlg.close();return toast('ما في مهام لها تاريخ')}download('razname-2027.ics','text/calendar;charset=utf-8',icsText(items))}

/* ---------- events ---------- */
let tt;function toast(m,b,fn){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${b?`<button>${esc(b)}</button>`:''}`;t.hidden=false;clearTimeout(tt);if(b)$('button',t).onclick=()=>{t.hidden=true;fn()};tt=setTimeout(()=>t.hidden=true,b?8000:2800)}
const shiftM=n=>{const m=+cur.slice(5,7)+n;if(m<1||m>12)return;const l=new Date(Date.UTC(2027,m,0)).getUTCDate();cur=`2027-${pad(m)}-${pad(Math.min(+cur.slice(8),l))}`;render()};
const A={
 new:()=>openForm(),more:openMore,close:()=>dlg.close(),edit:e=>openForm(db.items.find(x=>x.id===e.id),e.d),
 tick:e=>{const x=db.items.find(x=>x.id===e.id),k=x.rep?e.d:'x',i=x.done.indexOf(k);i<0?x.done.push(k):x.done.splice(i,1);save();render()},
 go:e=>{cur=e.d;render()},sel:e=>{cur=e.d;render()},dprev:()=>{cur=clamp(add(cur,-1));render()},dnext:()=>{cur=clamp(add(cur,1));render()},today:()=>{cur=clamp(today());render()},
 mprev:()=>shiftM(-1),mnext:()=>shiftM(1),mon:e=>{const n=today();cur=n.startsWith(`2027-${pad(+e.m)}`)?n:`2027-${pad(+e.m)}-01`;tab='month';render();scrollTo(0,0)},
 fil:e=>{filter=e.c;render()},nohint:()=>{db.hint=true;save();render()},del:()=>remove(ed),
 skip:()=>{const x=ed,d=edDay;x.skip.push(d);save();dlg.close();render();toast('انحذف هاليوم','تراجع',()=>{x.skip=x.skip.filter(y=>y!==d);save();render()})},
 ics1:()=>ics([ed]),icsall:()=>ics(db.items),backup,restore:()=>$('#rf').click()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab],[data-a]');if(!b){if(e.target===dlg)dlg.close();return}
  if(b.dataset.tab){tab=b.dataset.tab;render();scrollTo(0,0)}else A[b.dataset.a](b.dataset)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(f.dataset.f==='item')submitItem(f);
  else{const t=f.t.value.trim();if(!t)return;db.items.push({id:uid(),t,cat:'me',date:cur,time:'',rep:'',until:'',rem:'',note:'',done:[],skip:[]});save();render();$('.quick input').focus()}});
document.addEventListener('input',e=>{if(e.target.id==='dn'){const v=e.target.value;if(v.trim())db.notes[cur]=v;else delete db.notes[cur];save()}
  else if(e.target.id==='q'){q=e.target.value.trim();$('#tl').innerHTML=taskList()}else sync()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='rf'&&t.files[0]){restore(t.files[0]);t.value=''}
  else if(t.dataset.h){const h=HOL.find(x=>x.id===t.dataset.h);if(t.value&&t.value!==h.d)db.hol[h.id]=t.value;else{delete db.hol[h.id];t.value=h.d}save();render()}});
/* another day has started since the app was last open: move to it */
let seen=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&seen!==today()){if(cur===clamp(seen))cur=clamp(today());seen=today();if(!dlg.open)render()}});
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
