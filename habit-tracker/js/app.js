const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const TABS={d:['يومية','علّم كل يوم أنجزت فيه العادة.'],w:['أسبوعية','اختر عند الإضافة: مرة في الأسبوع أو مرتين (أو أكثر). السنة ٥٢ أسبوعاً.'],m:['شهرية','خانة واحدة لكل شهر.'],y:['سنوية','اختر عند الإضافة كم مرة في السنة (مثل تنظيف الكنب ٣ أو ٤ مرات) وعلّم كل مرة تنجزها.'],g:['الأهداف','حدد عدد أيام العمل (مثل كورس ٣٠ يوم عمل) وأيام الأسبوع اللي تشتغل فيها، وعلّم كل يوم تنجزه.'],a:['الإنجازات','سجّل كل شيء أنجزته أو اشتريته أو حققته.']};
const now=new Date();
let S={habits:[],goals:[],ach:[],checks:{},year:now.getFullYear(),tab:'d',month:now.getMonth()};
try{const r=localStorage.getItem('habits-v1');if(r){const o=JSON.parse(r);S.habits=o.habits||[];S.checks=o.checks||{};S.goals=o.goals||[];S.ach=o.ach||[]}}catch(e){}
function save(){try{localStorage.setItem('habits-v1',JSON.stringify({habits:S.habits,checks:S.checks,goals:S.goals,ach:S.ach}))}catch(e){}}
const $=id=>document.getElementById(id);
let sure=null;
const tm=h=>h.times||(h.type==='y'?1:2);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
$('dt').value=iso(now);
const TL={d:'يومية',w:'أسبوعية',m:'شهرية',y:'سنوية'};
function yrStat(h){
  const y=S.year,id=h.id,t=new Date(now.getFullYear(),now.getMonth(),now.getDate());let done=0,total=0;
  if(h.type==='d')for(let m=0;m<12;m++){const n=new Date(y,m+1,0).getDate();for(let d=1;d<=n;d++){if(new Date(y,m,d)>t)continue;total++;if(S.checks[`${id}:${y}:d:${m}-${d}`])done++}}
  if(h.type==='w')for(let w=0;w<52;w++){if(new Date(y,0,1+w*7)>t)continue;for(let j=0;j<tm(h);j++){total++;if(S.checks[`${id}:${y}:w:${w}:${j}`])done++}}
  if(h.type==='m')for(let m=0;m<12;m++){if(new Date(y,m,1)>t)continue;total++;if(S.checks[`${id}:${y}:m:${m}`])done++}
  if(h.type==='y')for(let j=0;j<tm(h);j++){total++;if(S.checks[j?`${id}:${y}:y:${j}`:`${id}:${y}:y`])done++}
  return{done,total,p:total?Math.round(done/total*100):0};
}
function streaks(h){
  const y=S.year,id=h.id,cy=now.getFullYear(),t=new Date(cy,now.getMonth(),now.getDate());
  const end=y<cy?new Date(y,11,31):y===cy?t:new Date(y,0,0);
  let best=0,run=0,prev=0;
  for(let d=new Date(y,0,1);d<=end;d.setDate(d.getDate()+1)){prev=run;if(S.checks[`${id}:${y}:d:${d.getMonth()}-${d.getDate()}`]){run++;if(run>best)best=run}else run=0}
  const cur=y===cy?(S.checks[`${id}:${y}:d:${t.getMonth()}-${t.getDate()}`]?run:prev):null;
  return{best,cur};
}
function monAll(m){
  const cy=now.getFullYear();
  if(S.year>cy||(S.year===cy&&m>now.getMonth()))return null;
  let d=0,t=0;
  S.habits.forEach(h=>{if(h.type==='d'||h.type==='w'){const s=stat(h,m);d+=s[0];t+=s[1]}else if(h.type==='m'){t++;if(S.checks[`${h.id}:${S.year}:m:${m}`])d++}});
  return t?Math.round(d/t*100):0;
}
function gDone(g){const wd=g.wd||[0,1,2,3,4,5,6],st=new Date(g.start+'T00:00:00');for(let i=0,n=0;n<g.days&&i<3700;i++){const dt=new Date(st.getFullYear(),st.getMonth(),st.getDate()+i);if(!wd.includes(dt.getDay()))continue;n++;if(!S.checks[`${g.id}:g:${i}`])return false}return g.days>0}
function renderStats(){
  if(!S.habits.length&&!S.goals.length&&!S.ach.length)return;
  const rows=S.habits.map(h=>Object.assign({h},yrStat(h),h.type==='d'?streaks(h):{}));
  const ok=rows.filter(r=>r.total>0);
  const dn=rows.reduce((a,r)=>a+r.done,0),tt=rows.reduce((a,r)=>a+r.total,0),pa=tt?Math.round(dn/tt*100):0;
  const best=ok.reduce((a,r)=>!a||r.p>a.p?r:a,null),weak=ok.reduce((a,r)=>!a||r.p<a.p?r:a,null);
  const sk=rows.filter(r=>r.best!==undefined).reduce((a,r)=>!a||r.best>a.best?r:a,null);
  const gd=S.goals.filter(g=>g.fin||gDone(g)).length,an=S.ach.filter(a=>a.date.startsWith(S.year+'-')).length;
  const tile=(l,v,s)=>`<div class="tile"><small>${l}</small><b>${v}</b>${s?`<span>${s}</span>`:''}</div>`;
  let html=`<p class="msg">${tt?msg(pa):'علّم أول إنجاز وتبدأ النسب تطلع.'}</p><div class="tiles">`;
  html+=tile('نسبة الإنجاز العامة',pa+'٪',`${dn} من ${tt}`);
  if(best)html+=tile('أفضل عادة',esc(best.h.name),best.p+'٪');
  if(weak&&ok.length>1)html+=tile('تحتاج اهتمام',esc(weak.h.name),weak.p+'٪');
  if(sk&&sk.best>0)html+=tile('أطول سلسلة أيام',sk.best+' يوم',esc(sk.h.name));
  html+=tile('أهداف محققة',`${gd} من ${S.goals.length}`)+tile('إنجازات السنة',an)+'</div>';
  const ms=MN.map((_,m)=>monAll(m));
  html+=`<h2>نسبة إنجازك في كل شهر</h2><div class="card"><div class="chart">`+ms.map((p,m)=>`<div class="col"><small>${p===null?'':p+'٪'}</small><div class="track"><i style="height:${p||0}%"></i></div><small>${MN[m].slice(0,3)}</small></div>`).join('')+`</div></div>`;
  if(rows.length)html+=`<h2>تفاصيل كل عادة</h2><div class="cards">`+rows.map(r=>`<div class="card"><h3><span>${esc(r.h.name)}</span><span>${r.p}٪</span></h3><p class="hint">${TL[r.h.type]}، ${r.done} من ${r.total}</p><div class="bar"><i style="width:${r.p}%"></i></div>${r.best!==undefined?`<p class="hint" style="margin:10px 0 0">أطول سلسلة: ${r.best} يوم${r.cur!==null?`، الحالية: ${r.cur} يوم`:''}</p>`:''}</div>`).join('')+`</div>`;
  $('sum').insertAdjacentHTML('beforeend',`<h2 style="margin-top:32px">إحصائياتي لسنة ${S.year}</h2>`+html);
}
function renderGoals(){
  $('ttl').textContent='أهدافي';
  if(!S.goals.length){$('sum').innerHTML='<div class="empty">ما أضفت أهداف بعد. اكتب الهدف، حدد المدة بالأيام وتاريخ البداية، ثم اضغط أضف.</div>';return}
  const t0=new Date(),td=iso(t0),td0=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate());
  $('sum').innerHTML='<div class="cards one">'+S.goals.map(g=>{
    const st=new Date(g.start+'T00:00:00'),cells=[],wd=g.wd||[0,1,2,3,4,5,6];let done=0,tot=0,rem=0,last=st;
    for(let i=0;tot<g.days&&i<3700;i++){const dt=new Date(st.getFullYear(),st.getMonth(),st.getDate()+i),k=`${g.id}:g:${i}`;if(!wd.includes(dt.getDay()))continue;tot++;last=dt;if(dt>=td0)rem++;const on=!!S.checks[k];if(on)done++;cells.push(`<label class="dc ${iso(dt)===td?'today':''}"><span>${tot}</span>${cb(k)}<small>${WD[dt.getDay()]}</small><small>${dt.getDate()}/${dt.getMonth()+1}</small></label>`)}
    const p=Math.round(done/(tot||1)*100),end=last;
    const a=Math.round((st-td0)/864e5),b=Math.round((end-td0)/864e5);
    const status=a>0?`يبدأ بعد ${a} يوم`:b<0?'انتهت المدة':`باقي ${rem} يوم عمل`;
    const full=tot>0&&done===tot;
    const act=g.fin?'<p class="hint">تم تسجيله في الإنجازات ✓</p>':full?`<button class="fin" data-fin="${g.id}">سجّله في الإنجازات</button>`:'';
    return `<div class="card"><h3><span>${esc(g.name)}</span><span>${p}٪</span></h3><p class="hint">${done} من ${tot} يوم عمل${wd.length<7?' ('+wd.map(x=>WD[x]).join('، ')+')':''}، ينتهي ${end.getDate()} ${MN[end.getMonth()]} ${end.getFullYear()}، ${status}</p><div class="bar"><i style="width:${p}%"></i></div><div class="dcs">${cells.join('')}</div><p class="msg">${full?'حققت الهدف كامل! مبروك.':msg(p)}</p>${act}<button class="del ${sure===g.id?'sure':''}" data-dg="${g.id}">${sure===g.id?'تأكيد الحذف':'حذف الهدف'}</button></div>`;
  }).join('')+'</div>';
}
function renderAch(){
  $('ttl').textContent='إنجازاتي';
  if(!S.ach.length){$('sum').innerHTML='<div class="empty">ما سجلت إنجازات بعد. اكتب إنجازك، مثل: اشتريت الطاولة، ثم اضغط أضف.</div>';return}
  const list=[...S.ach].reverse().sort((x,y)=>y.date.localeCompare(x.date)),cm=iso(now).slice(0,7);
  let html=`<p class="msg">عدد إنجازاتك: ${list.length}، منها ${list.filter(x=>x.date.startsWith(cm)).length} هذا الشهر</p>`,last='';
  list.forEach(x=>{const [y,m,d]=x.date.split('-').map(Number),gk=y+'-'+m;if(gk!==last){html+=`<h3 class="ah">${MN[m-1]} ${y}</h3>`;last=gk}
    html+=`<div class="ach"><span class="tick">✓</span><div><b>${esc(x.name)}</b><small>${d} ${MN[m-1]} ${y}</small></div><button class="del ${sure===x.id?'sure':''}" data-da="${x.id}">${sure===x.id?'تأكيد الحذف':'حذف'}</button></div>`});
  $('sum').innerHTML=html;
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-dg]'),a=e.target.closest('[data-da]'),f=e.target.closest('[data-fin]');
  if(g||a){const el=g||a,id=el.dataset.dg||el.dataset.da;
    if(sure===id){if(g){S.goals=S.goals.filter(x=>x.id!==id);Object.keys(S.checks).forEach(k=>{if(k.startsWith(id+':'))delete S.checks[k]})}else S.ach=S.ach.filter(x=>x.id!==id);sure=null;save()}else sure=id;
    render()}
  if(f){const gl=S.goals.find(x=>x.id===f.dataset.fin);if(gl){gl.fin=true;S.ach.push({id:'a'+Date.now().toString(36),name:'أنجزت هدف: '+gl.name,date:iso(new Date())});save();S.tab='a';render()}}
});
const pad=n=>n;
function keys(h){ // list of check keys for the current view's full period
  const y=S.year,id=h.id,k=[];
  if(h.type==='d'){const n=new Date(y,S.month+1,0).getDate();for(let d=1;d<=n;d++)k.push(`${id}:${y}:d:${S.month}-${d}`)}
  if(h.type==='w')for(let w=0;w<52;w++){for(let j=0;j<tm(h);j++)k.push(`${id}:${y}:w:${w}:${j}`)}
  if(h.type==='m')for(let m=0;m<12;m++)k.push(`${id}:${y}:m:${m}`);
  if(h.type==='y')for(let j=0;j<tm(h);j++)k.push(j?`${id}:${y}:y:${j}`:`${id}:${y}:y`);
  return k;
}
function cb(k){return `<input type="checkbox" data-k="${k}" ${S.checks[k]?'checked':''} aria-label="تعليم">`}
function nameCell(h){
  const ks=keys(h),done=ks.filter(k=>S.checks[k]).length,p=Math.round(done/ks.length*100);
  const label=`${p}٪ — ${done} من ${ks.length}`;
  return `<td class="name"><div class="row"><span>${esc(h.name)}${(h.type==='w'||h.type==='y')?` <small style="color:var(--mute)">(${tm(h)===1?'مرة':tm(h)===2?'مرتين':tm(h)+' مرات'})</small>`:''}</span><button class="del ${sure===h.id?'sure':''}" data-del="${h.id}">${sure===h.id?'تأكيد الحذف':'حذف'}</button></div><span class="pct">${label}</span><div class="bar"><i style="width:${p}%"></i></div></td>`;
}
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function stat(h,m){
  const y=S.year,id=h.id;let done=0,total=0;
  if(h.type==='d'){const n=new Date(y,m+1,0).getDate();total=n;for(let d=1;d<=n;d++)if(S.checks[`${id}:${y}:d:${m}-${d}`])done++}
  if(h.type==='w'){for(let w=0;w<52;w++)if(new Date(y,0,1+w*7).getMonth()===m){total+=tm(h);for(let j=0;j<tm(h);j++)if(S.checks[`${id}:${y}:w:${w}:${j}`])done++}}
  return[done,total];
}
function msg(p){
  if(p===0)return 'ابدأ اليوم، أول علامة هي الأصعب.';
  if(p<30)return 'بداية طيبة، كمّل وكل يوم يفرق.';
  if(p<50)return 'تقدمك واضح، قرّبت من النص.';
  if(p<80)return 'أداء قوي، استمر على نفس الوتيرة.';
  if(p<100)return 'ممتاز، أنت على بعد خطوات من الإنجاز الكامل.';
  return 'إنجاز كامل! شهر مثالي.';
}
function renderSum(hs){
  if(S.tab!=='d'&&S.tab!=='w'){$('sum').innerHTML='';return}
  const ty=S.year===now.getFullYear();
  $('sum').innerHTML=`<h2>إنجازك في كل شهر</h2><div class="cards">`+hs.map(h=>{
    const st=MN.map((_,m)=>stat(h,m)),ps=st.map(([d,t])=>t?Math.round(d/t*100):0);
    const yd=st.reduce((a,s)=>a+s[0],0),yt=st.reduce((a,s)=>a+s[1],0),yp=Math.round(yd/yt*100);
    const m0=ty?now.getMonth():ps.indexOf(Math.max(...ps));
    const rows=MN.map((n,m)=>`<div class="mrow ${ty&&m>now.getMonth()?'dim':''}"><span>${n}</span><div class="bar"><i style="width:${ps[m]}%"></i></div><b>${ps[m]}٪<small>${st[m][0]}/${st[m][1]}</small></b></div>`).join('');
    return `<div class="card"><h3><span>${esc(h.name)}</span><span>السنة: ${yp}٪</span></h3>${rows}<p class="msg">${MN[m0]}: ${ps[m0]}٪. ${msg(ps[m0])}</p></div>`;
  }).join('')+`</div>`;
}
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function render(){
  $('yl').textContent=S.year;
  $('tabs').innerHTML=Object.keys(TABS).map(t=>`<button role="tab" data-t="${t}" aria-selected="${S.tab===t}">${TABS[t][0]}</button>`).join('');
  $('hint').textContent=TABS[S.tab][1];
  const T=S.tab;
  $('wt').style.display=T==='w'?'':'none';
  $('yt').style.display=T==='y'?'':'none';
  $('hk').style.display='dwmy'.includes(T)?'':'none';
  $('wdl').style.display=T==='g'?'':'none';
  $('gdl').style.display=T==='g'?'':'none';
  $('dtl').style.display=(T==='g'||T==='a')?'':'none';
  $('grid').style.display=(T==='g'||T==='a'||T==='s')?'none':'';
  $('f').style.display=T==='s'?'none':'';
  $('n').placeholder=T==='g'?'اسم الهدف، مثال: إنهاء كورس البرمجة':T==='a'?'إنجاز جديد، مثال: اشتريت الطاولة':'اسم العادة، مثال: قراءة ٢٠ صفحة';
  $('months').style.display=S.tab==='d'?'flex':'none';
  $('months').innerHTML=MN.map((m,i)=>`<button data-mo="${i}" aria-selected="${S.month===i}">${m}</button>`).join('');
  if(S.tab==='g'){renderGoals();renderStats();return}
  if(S.tab==='a'){renderAch();return}
  const hs=S.habits.filter(h=>h.type===S.tab);
  $('ttl').textContent=S.tab==='d'?`${MN[S.month]} ${S.year}`:`العادات ${TABS[S.tab][0]} لسنة ${S.year}`;
  if(!hs.length){$('grid').innerHTML=`<div class="empty">ما أضفت عادات ${TABS[S.tab][0]} بعد. اكتب اسم العادة فوق واضغط أضف.</div>`;$('sum').innerHTML='';return}
  const mk=hs=>{
  let head='',rows='',top='';
  const isThisYear=S.year===now.getFullYear();
  if(S.tab==='d'){
    const n=new Date(S.year,S.month+1,0).getDate();
    const tdy=isThisYear&&S.month===now.getMonth()?now.getDate():-1;
    const sun=d=>d>1&&new Date(S.year,S.month,d).getDay()===0?' wk':'';
    const ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس'],grp=[];
    for(let d=1;d<=n;d++){head+=`<th class="${d===tdy?'today':''}${sun(d)}">${d}<small>${WD[new Date(S.year,S.month,d).getDay()]}</small></th>`;if(d===1||sun(d))grp.push(1);else grp[grp.length-1]++}
    top=`<tr><th class="name"></th>${grp.map((c,i)=>`<th class="mh wk" colspan="${c}" title="الأسبوع ${ORD[i]}">${c>=4?'الأسبوع '+ORD[i]:i+1}</th>`).join('')}</tr>`;
    rows=hs.map(h=>`<tr>${nameCell(h)}${Array.from({length:n},(_,i)=>`<td class="${i+1===tdy?'today':''}${sun(i+1)}">${cb(`${h.id}:${S.year}:d:${S.month}-${i+1}`)}</td>`).join('')}</tr>`).join('');
  }
  if(S.tab==='w'){
    const start=new Date(S.year,0,1);
    const cur=isThisYear?Math.min(51,Math.floor((now-start)/(7*864e5))):-1;
    const grp=[];
    for(let w=0;w<52;w++){const dt=new Date(S.year,0,1+w*7),mo=dt.getMonth();head+=`<th class="${w===cur?'today':''}">${w+1}<small>${dt.getDate()}/${mo+1}</small></th>`;if(grp.length&&grp[grp.length-1][0]===mo)grp[grp.length-1][1]++;else grp.push([mo,1])}
    top=`<tr><th class="name"></th>${grp.map(([mo,c])=>`<th class="mh" colspan="${c}">${MN[mo]}</th>`).join('')}</tr>`;
    rows=hs.map(h=>`<tr>${nameCell(h)}${Array.from({length:52},(_,w)=>`<td class="${w===cur?'today':''}"><div class="pair">${Array.from({length:tm(h)},(_,j)=>cb(`${h.id}:${S.year}:w:${w}:${j}`)).join('')}</div></td>`).join('')}</tr>`).join('');
  }
  if(S.tab==='m'){
    const cm=isThisYear?now.getMonth():-1;
    head=MN.map((m,i)=>`<th class="${i===cm?'today':''}">${m}</th>`).join('');
    rows=hs.map(h=>`<tr>${nameCell(h)}${MN.map((m,i)=>`<td class="${i===cm?'today':''}">${cb(`${h.id}:${S.year}:m:${i}`)}</td>`).join('')}</tr>`).join('');
  }
  if(S.tab==='y'){
    head=`<th>${S.year}</th>`;
    rows=hs.map(h=>`<tr>${nameCell(h)}<td class="big"><div class="pair" style="justify-content:center">${Array.from({length:tm(h)},(_,j)=>cb(j?`${h.id}:${S.year}:y:${j}`:`${h.id}:${S.year}:y`)).join('')}</div></td></tr>`).join('');
  }
  return `<table><thead>${top}<tr><th class="name">العادة</th>${head}</tr></thead><tbody>${rows}</tbody></table>`;
  };
  const KD=[['old','عادات موجودة سابقاً'],['new','عادات جديدة'],['mod','عادات معدّلة']];
  $('grid').innerHTML=KD.map(([k,t])=>{const l=hs.filter(h=>(h.kind||'new')===k);return l.length?`<h3 class="gh">${t} <small>(${l.length})</small></h3><div class="wrap">${mk(l)}</div>`:''}).join('');
  renderSum(hs);
}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k)return;if(e.target.checked)S.checks[k]=1;else delete S.checks[k];save();const ws=[...document.querySelectorAll('.wrap')].map(w=>w.scrollLeft);render();document.querySelectorAll('.wrap').forEach((w,i)=>{w.scrollLeft=ws[i]||0})});
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-t]'),m=e.target.closest('[data-mo]'),d=e.target.closest('[data-del]');
  if(t){S.tab=t.dataset.t;sure=null;render()}
  else if(m){S.month=+m.dataset.mo;render()}
  else if(d){const id=d.dataset.del;if(sure===id){S.habits=S.habits.filter(h=>h.id!==id);Object.keys(S.checks).forEach(k=>{if(k.startsWith(id+':'))delete S.checks[k]});sure=null;save()}else sure=id;render()}
  else if(e.target.closest('[data-dg],[data-da],[data-fin]')){}else if(sure){sure=null;render()}
});
$('py').onclick=()=>{S.year--;render()};
$('ny').onclick=()=>{S.year++;render()};
$('ex').onclick=async()=>{const t=JSON.stringify({habits:S.habits,checks:S.checks,goals:S.goals,ach:S.ach});$('bt').value=t;$('bt').select();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}$('bm').textContent=ok?'تم النسخ. الصقه في ملاحظاتك واحتفظ به.':'انسخ النص الموجود في الصندوق واحتفظ به.'};
let imp=false;
$('im').onclick=()=>{let o;try{o=JSON.parse($('bt').value);if(!Array.isArray(o.habits)||!o.checks||typeof o.checks!=='object')throw 0}catch(e){$('bm').textContent='النص غير صحيح، الصق النسخة الاحتياطية كاملة.';imp=false;return}
  if(S.habits.length&&!imp){imp=true;$('im').textContent='تأكيد الاستيراد';$('bm').textContent='سيستبدل عاداتك الحالية. اضغط مرة ثانية للتأكيد.';return}
  S.habits=o.habits;S.checks=o.checks;S.goals=o.goals||[];S.ach=o.ach||[];imp=false;$('im').textContent='استيراد';save();render();$('bm').textContent='تم الاستيراد.'};
const KL={new:'عادة جديدة',old:'عادة موجودة سابقاً',mod:'عادة معدّلة'};
const fmt=d=>`${d.getDate()} ${MN[d.getMonth()]} ${d.getFullYear()}`;
function reportHTML(){
  const y=S.year,cy=now.getFullYear(),cm=now.getMonth(),fut=m=>y>cy||(y===cy&&m>cm);
  const bar=p=>`<div class="rbar"><i style="width:${p}%"></i></div>`;
  const rows=S.habits.map(h=>Object.assign({h},yrStat(h),h.type==='d'?streaks(h):{}));
  const ok=rows.filter(r=>r.total>0),dn=rows.reduce((a,r)=>a+r.done,0),tt=rows.reduce((a,r)=>a+r.total,0),pa=tt?Math.round(dn/tt*100):0;
  const best=ok.reduce((a,r)=>!a||r.p>a.p?r:a,null),weak=ok.reduce((a,r)=>!a||r.p<a.p?r:a,null);
  const sk=rows.filter(r=>r.best!==undefined).reduce((a,r)=>!a||r.best>a.best?r:a,null);
  const al=S.ach.filter(a=>a.date.startsWith(y+'-')).sort((a,b)=>b.date.localeCompare(a.date));
  const gd=S.goals.filter(g=>g.fin||gDone(g)).length;
  const tile=(l,v,s)=>`<div class="rtile"><small>${l}</small><b>${v}</b>${s?`<span>${s}</span>`:''}</div>`;
  let out=`<div class="rw"><div class="rb rh"><h2>تقرير العادات والأهداف</h2><p>سنة ${y} — تاريخ التقرير: ${fmt(new Date())}</p></div></div>`;
  if(!S.habits.length&&!S.goals.length&&!al.length)return out+`<div class="rw"><div class="rb">ما فيه بيانات لهذه السنة بعد.</div></div>`;
  let tl=tile('نسبة الإنجاز العامة',pa+'٪',`${dn} من ${tt}`);
  if(best)tl+=tile('أفضل عادة',esc(best.h.name),best.p+'٪');
  if(weak&&ok.length>1)tl+=tile('تحتاج اهتمام',esc(weak.h.name),weak.p+'٪');
  if(sk&&sk.best>0)tl+=tile('أطول سلسلة أيام',sk.best+' يوم',esc(sk.h.name));
  tl+=tile('عدد العادات',S.habits.length)+tile('أهداف محققة',`${gd} من ${S.goals.length}`)+tile('إنجازات السنة',al.length);
  out+=`<div class="rw"><div class="rb"><h3 class="rh3">ملخص السنة</h3><p class="rmsg">${tt?msg(pa):'علّم أول إنجاز وتبدأ النسب تطلع.'}</p><div class="rtiles">${tl}</div></div></div>`;
  const ms=MN.map((_,m)=>monAll(m));
  out+=`<div class="rw"><div class="rb"><h3 class="rh3">نسبة الإنجاز في كل شهر</h3><div class="rchart">${ms.map((p,m)=>`<div class="rcol"><small>${p===null?'':p+'٪'}</small><div class="rtr"><i style="height:${p||0}%"></i></div><small>${MN[m].slice(0,3)}</small></div>`).join('')}</div></div></div>`;
  const ord={d:0,w:1,m:2,y:3};
  [...rows].sort((a,b)=>ord[a.h.type]-ord[b.h.type]||a.h.name.localeCompare(b.h.name,'ar')).forEach((r,i)=>{
    const h=r.h;let grid='';
    if(h.type!=='y')grid='<div class="rg">'+MN.map((n,m)=>{const s=h.type==='m'?[S.checks[`${h.id}:${y}:m:${m}`]?1:0,1]:stat(h,m),p=s[1]?Math.round(s[0]/s[1]*100):0;return fut(m)?`<div class="rc rf"><small>${n.slice(0,3)}</small><b>—</b></div>`:`<div class="rc"><small>${n.slice(0,3)}</small><b>${p}٪</b><span>${s[0]}/${s[1]}</span></div>`}).join('')+'</div>';
    const times=(h.type==='w'||h.type==='y')?` (${tm(h)===1?'مرة':tm(h)===2?'مرتين':tm(h)+' مرات'})`:'';
    const strk=r.best!==undefined?`<p class="rsub" style="margin:8px 0 0">أطول سلسلة: ${r.best} يوم${r.cur!==null?`، الحالية: ${r.cur} يوم`:''}</p>`:'';
    out+=`<div class="rw">${i===0?'<h3 class="rsec">العادات</h3>':''}<div class="rb"><div class="rrow"><b>${esc(h.name)}</b><b class="rp">${r.p}٪</b></div><p class="rsub">${TL[h.type]}${times} — ${KL[h.kind||'new']} — ${r.done} من ${r.total}</p>${bar(r.p)}${grid}${strk}</div></div>`;
  });
  S.goals.forEach((g,i)=>{
    const wd=g.wd||[0,1,2,3,4,5,6],st=new Date(g.start+'T00:00:00');let done=0,tot=0,last=st;
    for(let k=0;tot<g.days&&k<3700;k++){const dt=new Date(st.getFullYear(),st.getMonth(),st.getDate()+k);if(!wd.includes(dt.getDay()))continue;tot++;last=dt;if(S.checks[`${g.id}:g:${k}`])done++}
    const p=Math.round(done/(tot||1)*100);
    out+=`<div class="rw">${i===0?'<h3 class="rsec">الأهداف</h3>':''}<div class="rb"><div class="rrow"><b>${esc(g.name)}</b><b class="rp">${p}٪</b></div><p class="rsub">${done} من ${tot} يوم عمل${wd.length<7?' ('+wd.map(x=>WD[x]).join('، ')+')':''}</p><p class="rsub">من ${fmt(st)} إلى ${fmt(last)}${tot>0&&done===tot?' — تم تحقيق الهدف':''}</p>${bar(p)}</div></div>`;
  });
  if(al.length){const gm={};al.forEach(a=>{const m=+a.date.slice(5,7);(gm[m]=gm[m]||[]).push(a)});
    Object.keys(gm).map(Number).sort((a,b)=>b-a).forEach((m,i)=>{out+=`<div class="rw">${i===0?`<h3 class="rsec">الإنجازات (${al.length})</h3>`:''}<div class="rb"><h3 class="rh3">${MN[m-1]} ${y}</h3>${gm[m].map(a=>`<div class="rach"><span class="rtick">✓</span><div><b>${esc(a.name)}</b><small>${+a.date.slice(8,10)} ${MN[m-1]}</small></div></div>`).join('')}</div></div>`})}
  return out;
}
const H2C='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',JSPDF='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const loadJS=u=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>rej(new Error('load'));document.head.appendChild(s)});
let DL=null;
async function makePdf(){
  const btn=$('pdf'),pm=$('pm'),lbl=btn.textContent;
  btn.disabled=true;pm.textContent='';
  try{
    btn.textContent='جارٍ تجهيز التقرير...';
    if(!window.html2canvas)await loadJS(H2C);
    if(!window.jspdf)await loadJS(JSPDF);
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    const rep=$('rep');rep.innerHTML=reportHTML();
    const pdf=new window.jspdf.jsPDF({unit:'pt',format:'a4'});
    const PW=pdf.internal.pageSize.getWidth(),PH=pdf.internal.pageSize.getHeight(),M=26,W=PW-2*M,H=PH-2*M;
    const paint=()=>{pdf.setFillColor(244,236,225);pdf.rect(0,0,PW,PH,'F')};
    paint();let y=M,pages=1;
    for(const el of rep.querySelectorAll('.rw')){
      const c=await window.html2canvas(el,{scale:2,backgroundColor:'#f4ece1',logging:false});
      const h=c.height*W/c.width;
      if(h<=H){
        if(y+h>PH-M){pdf.addPage();paint();pages++;y=M}
        pdf.addImage(c.toDataURL('image/jpeg',.92),'JPEG',M,y,W,h);y+=h+8;
      }else{
        if(y>M){pdf.addPage();paint();pages++}
        const sh=Math.floor(H*c.width/W);let off=0,lh=0;
        while(off<c.height){const t=document.createElement('canvas');t.width=c.width;t.height=Math.min(sh,c.height-off);t.getContext('2d').drawImage(c,0,off,c.width,t.height,0,0,c.width,t.height);lh=t.height*W/t.width;pdf.addImage(t.toDataURL('image/jpeg',.92),'JPEG',M,M,W,lh);off+=sh;if(off<c.height){pdf.addPage();paint();pages++}}
        y=M+lh+8;
      }
    }
    for(let p=1;p<=pages;p++){pdf.setPage(p);pdf.setFontSize(9);pdf.setTextColor(133,105,108);pdf.text(p+' / '+pages,PW/2,PH-10,{align:'center'})}
    const name='تقرير-العادات-'+S.year+'.pdf';
    if(DL)await DL.save({filename:name,data:pdf.output('blob')});else pdf.save(name);
    pm.textContent='تم تجهيز التقرير.';
  }catch(e){
    pm.textContent=e&&e.code==='declined'?'':'تعذّر تجهيز التقرير، جرّب مرة ثانية.';
  }finally{
    $('rep').innerHTML='';btn.disabled=false;btn.textContent=lbl;
  }
}
$('pdf').onclick=makePdf;
if(window.claude&&claude.use)claude.use('downloads').then(d=>{if(d){DL=d;$('pdf').hidden=false}}).catch(()=>{});
else $('pdf').hidden=false;
$('f').onsubmit=e=>{e.preventDefault();const v=$('n').value.trim();if(!v)return;
  if(S.tab==='g'){const dd=Math.max(1,Math.min(365,Math.round(+$('gd').value)||30));S.goals.push({id:'g'+Date.now().toString(36),name:v,days:dd,wd:(()=>{const w=[...document.querySelectorAll('#wdl input:checked')].map(i=>+i.value);return w.length?w:[0,1,2,3,4,5,6]})(),start:$('dt').value||iso(new Date())});$('n').value='';save();render();return}
  if(S.tab==='a'){S.ach.push({id:'a'+Date.now().toString(36),name:v,date:$('dt').value||iso(new Date())});$('n').value='';save();render();return}
  S.habits.push({id:'h'+Date.now().toString(36),name:v,type:S.tab,kind:$('hk').value,times:S.tab==='w'?+$('wt').value:S.tab==='y'?+$('yt').value:undefined});$('n').value='';save();render()};
render();
