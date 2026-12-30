const KEY='myRoutine', SUB=['Mathematics','Electronics Engineering','General Engineering and Applied Sciences','Electronics Systems and Technologies'];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const iso=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
const ago=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return iso(d)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PLAN='07:00 Wake up + Breakfast|07:30 Morning hygiene + Preparation|08:00 ECE Board Exam Review|10:00 Short Break|10:30 Continue Reviewing|12:00 Lunch|13:00 Afternoon Review|15:00 Snack + Short Break|15:30 Practice Problems|17:30 Exercise / Personal Time|19:00 Dinner|20:00 Light Review|21:30 Prepare for Tomorrow|22:30 Sleep';
const fresh=()=>({tpl:PLAN.split('|').map(x=>({id:uid(),t:x.slice(0,5),n:x.slice(6)})),days:{},sessions:[],topics:[],habits:['Drink water','Exercise','Reading','Personal hygiene','Enough sleep'].map(n=>({id:uid(),n})),timer:null});
let S;try{S=JSON.parse(localStorage.getItem(KEY))||fresh()}catch{S=fresh()}
let tab='Today',month=0,shown=iso();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{alert('Could not save. Free up storage and export a backup.')}};
function day(){const k=iso();if(!S.days[k]){S.days[k]={items:S.tpl.map(x=>({...x,s:'',note:''})),habits:S.habits.map(h=>({...h,done:false}))};save()}return S.days[k]}
const pct=d=>d&&d.items.length?Math.round(100*d.items.filter(i=>i.s==='done').length/d.items.length):0;
const mins=(from,sub,to=iso())=>S.sessions.filter(s=>s.d>=from&&s.d<=to&&(!sub||s.sub===sub)).reduce((a,s)=>a+s.min,0);
const hrs=m=>(m/60).toFixed(1)+' h';
const t12=t=>{const[h,m]=t.split(':');return (h%12||12)+':'+m+(h<12?' AM':' PM')};
function streak(){let n=0,i=pct(S.days[iso()])>=80?0:1;while(pct(S.days[ago(i)])>=80){n++;i++}return n}
const btn=(act,label,id='',cls='')=>`<button class="${cls}" data-a="${act}" data-id="${id}">${label}</button>`;
const row=(main,end='',start='',cls='')=>`<div class="row ${cls}">${start}<div class="grow">${main}</div>${end}</div>`;
const elapsed=()=>{const s=Math.floor((Date.now()-S.timer.start)/1000);return [s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')};

const views={
Today(){const d=day(),now=new Date(),h=now.getHours(),hm=String(h).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
const next=d.items.filter(i=>!i.s&&i.t>=hm).sort((a,b)=>a.t.localeCompare(b.t))[0];
return `<small>${now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</small><h1>Good ${h<12?'morning':h<18?'afternoon':'evening'}</h1>
<div class="card"><div class="big">${pct(d)}%</div><progress max="100" value="${pct(d)}"></progress>
<div>${d.items.filter(i=>i.s==='done').length} of ${d.items.length} done, ${hrs(mins(iso()))} studied</div><small>Next: ${next?esc(next.n)+' at '+t12(next.t):'nothing left today'}</small></div>`+
d.items.map(i=>row(`<small>${t12(i.t)}${i.s==='skip'?' (skipped)':''}</small><div>${esc(i.n)}</div><small>${esc(i.note)}</small>`,btn('edit','Edit',i.id),btn('done','✓',i.id,'check'),i.s)).join('')+btn('add','Add activity','','go')},
Study(){return `<h1>Study</h1><div class="card">${S.timer?`<div>${esc(S.timer.sub)}</div><div class="big" id="clock">${elapsed()}</div>${btn('stop','Stop and save','','go')}`:`<label>Subject<select id="sub">${SUB.map(s=>`<option>${s}</option>`).join('')}</select></label>${btn('start','Start timer','','go')} ${btn('log','Add manually')}`}</div>
<p>Today ${hrs(mins(iso()))}. Last 7 days ${hrs(mins(ago(6)))}.</p>`+
SUB.map((s,x)=>{const t=S.topics.filter(t=>t.sub===s),n=t.filter(t=>t.done).length;return `<h2>${s}</h2><small>${hrs(mins('0',s))} total, ${n} of ${t.length} topics done</small><progress max="${t.length||1}" value="${n}"></progress>`+t.map(t=>row(esc(t.n),btn('deltopic','Delete',t.id),btn('topic','✓',t.id,'check'),t.done?'done':'')).join('')+btn('newtopic','Add topic',x)}).join('')+
'<h2>Recent sessions</h2>'+(S.sessions.slice(-10).reverse().map(s=>row(`<small>${s.d}, ${s.min} min</small><div>${esc(s.sub)}</div><small>${esc([s.topic,s.note].filter(Boolean).join('. '))}</small>`,btn('session','Edit',s.id))).join('')||'<p class="m">No sessions yet. Start the timer or add one.</p>')},
Habits(){const d=day();return '<h1>Habits</h1>'+d.habits.map(h=>row(esc(h.n),btn('delhabit','Remove',h.id),btn('habit','✓',h.id,'check'),h.done?'done':'')).join('')+btn('newhabit','Add habit','','go')},
History(){const b=new Date();b.setDate(1);b.setMonth(b.getMonth()+month);const y=b.getFullYear(),m=b.getMonth(),len=new Date(y,m+1,0).getDate();
let cells='<span></span>'.repeat(b.getDay());for(let i=1;i<=len;i++){const k=iso(new Date(y,m,i)),d=S.days[k];cells+=btn('view',i+'<br>'+(d?pct(d)+'%':'–'),k,d&&pct(d)>=80?'go':'')}
return `<h1>History</h1><p>Streak: ${streak()} days at 80% or more</p><h2>Last 7 days</h2>`+[0,1,2,3,4,5,6].map(i=>{const k=ago(i);return row(k,`${S.days[k]?pct(S.days[k])+'%':'no record'}, ${hrs(mins(k,null,k))}`)}).join('')+
`<h2>${b.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2>${btn('prev','Previous')} ${btn('next','Next')}<p class="cal">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<small>${x}</small>`).join('')}${cells}</p><h2>Backup</h2>${btn('export','Export backup')} ${btn('import','Restore backup')}`}};

function render(){app.innerHTML=views[tab]();nav.innerHTML=Object.keys(views).map(v=>btn('tab',v,v,v===tab?'on':'')).join('')}
// fields: [name, label, value, type or options]
function form(title,fields,ok,del){dlg.innerHTML=`<form method="dialog"><h2>${esc(title)}</h2>${fields.map(([k,l,v='',t='text'])=>`<label>${l}${Array.isArray(t)?`<select name="${k}">${t.map(o=>`<option value="${o[0]}" ${o[0]==v?'selected':''}>${o[1]}</option>`).join('')}</select>`:`<input name="${k}" type="${t}" value="${esc(v)}" ${k==='note'||k==='topic'?'':'required'} ${t==='number'?'min="1" max="1440"':''}>`}</label>`).join('')}<button class="go">Save</button> <button type="button" id="x">Cancel</button> ${del?'<button type="button" id="del">Delete</button>':''}</form>`;
const f=dlg.querySelector('form');f.onsubmit=()=>{ok(Object.fromEntries(new FormData(f)));save();render()};
dlg.querySelector('#x').onclick=()=>dlg.close();if(del)dlg.querySelector('#del').onclick=()=>{if(confirm('Delete this?')){del();save();dlg.close();render()}};dlg.showModal()}

function activity(id){const d=day(),i=d.items.find(x=>x.id===id),at=i?d.items.indexOf(i):d.items.length;
form(i?'Edit activity':'Add activity',[['n','Name',i?.n],['t','Time',i?.t,'time'],['s','Status today',i?.s,[['','Not done'],['done','Completed'],['skip','Skipped']]],['note','Note for today',i?.note],['pos','Position in list',at+1,[...Array(d.items.length+(i?0:1))].map((_,k)=>[k+1,k+1])]],v=>{
const item={id:i?.id||uid(),n:v.n,t:v.t,s:v.s,note:v.note},base={id:item.id,n:v.n,t:v.t};
for(const [list,val] of [[d.items,item],[S.tpl,base]]){const old=list.findIndex(x=>x.id===item.id);if(old>=0)list.splice(old,1);list.splice(v.pos-1,0,val)}},
i&&(()=>{d.items=d.items.filter(x=>x.id!==id);S.tpl=S.tpl.filter(x=>x.id!==id)}))}
function session(id){const s=S.sessions.find(x=>x.id===id);
form('Study session',[['sub','Subject',s?.sub,SUB.map(x=>[x,x])],['d','Date',s?.d||iso(),'date'],['min','Minutes',s?.min||60,'number'],['topic','Topics covered',s?.topic],['note','Notes',s?.note]],v=>{v.min=+v.min;s?Object.assign(s,v):S.sessions.push({id:uid(),...v})},s&&(()=>S.sessions=S.sessions.filter(x=>x!==s)))}

const actions={
tab:v=>{tab=v;scrollTo(0,0)},add:()=>activity(),edit:activity,
done:id=>{const i=day().items.find(x=>x.id===id);i.s=i.s==='done'?'':'done'},
start:()=>{S.timer={sub:document.getElementById('sub').value,start:Date.now()}},
stop:()=>{const t=S.timer,id=uid();S.sessions.push({id,d:iso(new Date(t.start)),sub:t.sub,min:Math.max(1,Math.round((Date.now()-t.start)/60000)),topic:'',note:''});S.timer=null;save();render();session(id)},
log:()=>session(),session,
newtopic:x=>form('New topic',[['n','Topic']],v=>S.topics.push({id:uid(),sub:SUB[x],n:v.n,done:false})),
topic:id=>{const t=S.topics.find(x=>x.id===id);t.done=!t.done},
deltopic:id=>{if(confirm('Delete this topic?'))S.topics=S.topics.filter(x=>x.id!==id)},
habit:id=>{const h=day().habits.find(x=>x.id===id);h.done=!h.done},
newhabit:()=>form('New habit',[['n','Habit']],v=>{const h={id:uid(),n:v.n};S.habits.push(h);day().habits.push({...h,done:false})}),
delhabit:id=>{if(confirm('Remove this habit from today onward?')){S.habits=S.habits.filter(x=>x.id!==id);day().habits=day().habits.filter(x=>x.id!==id)}},
prev:()=>{month--},next:()=>{month++},
view:k=>{const d=S.days[k];dlg.innerHTML=`<h2>${k}: ${d?pct(d)+'%':'no checklist'}</h2>${(d?.items||[]).map(i=>`<p>${i.s==='done'?'✓':i.s==='skip'?'Skipped:':'○'} ${esc(i.n)} <small>${esc(i.note)}</small></p>`).join('')}<p>Habits: ${d?d.habits.filter(h=>h.done).length+' of '+d.habits.length:'–'}</p>${SUB.map(s=>`<p><small>${s}: ${hrs(mins(k,s,k))}</small></p>`).join('')}<form method="dialog"><button>Close</button></form>`;dlg.showModal()},
export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='my-routine-'+iso()+'.json';a.click()},
import:()=>{const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const x=JSON.parse(await f.files[0].text());if(!x.tpl||!x.days||!x.sessions)throw 0;if(confirm('Replace all current data?')){S=x;save();render()}}catch{alert('That is not a My Routine backup.')}};f.click()}};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;actions[b.dataset.a](b.dataset.id);save();render()});
const tick=()=>{if(iso()!==shown){shown=iso();dlg.close();day();render()}};
setInterval(()=>{tick();const c=document.getElementById('clock');if(c&&S.timer)c.textContent=elapsed()},1000);
setInterval(()=>{if(tab==='Today'&&!dlg.open)render()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();if(!dlg.open)render()}});
day();render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
