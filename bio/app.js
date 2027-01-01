/* Pages, progress and keys. No framework. Everything the student does stays in localStorage under "bio1". */
(()=>{
const{h,load}=SEE,IX=BIO.data.index,ALL=IX.lessons,COURSES=IX.courses,CH={},ORDER=[];
for(const l in ALL)ALL[l].id=l;
// The current course decides the chapters, their order and what "School" means. Progress is kept by idea, so changing the course loses nothing.
let C;const has=(c,l)=>c.units.some(u=>u.chapters.some(x=>x.lessons.includes(l)));
function setCourse(id){C=COURSES.find(c=>c.id===id)||COURSES[0];ORDER.length=0;for(const k in CH)delete CH[k];C.units.forEach(u=>u.chapters.forEach(c=>{CH[c.id]=c;c.unit=u.title;c.lessons.forEach(l=>{ALL[l].c=c.id;ORDER.push(l)})}))}
const tier=l=>C.tiers[l]||C.tier||ALL[l].t;
const $=s=>document.querySelector(s),main=$('#main');
const PG=window.PROGRESS||null,topic=l=>'b-'+l;
const TAG={school:['School','S'],ap_ib:['AP · IB','A'],extra:['Extra','+']};
const NAME={school:'school tests this',ap_ib:'only AP or IB ask for this',extra:'not on any test'};

/* ---------- progress ---------- */
const FRESH=()=>({v:1,done:{},at:{},cards:{},plan:null,set:{steps:2},last:null});
let S=FRESH(),saveOK=true;
const fine=o=>{const r=FRESH();if(!o||typeof o!=='object'||o.v!==1)throw Error('not a progress file');
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  for(const[k,v]of Object.entries(obj(o.done)))if(Number.isInteger(v))r.done[k]=v;
  for(const[k,v]of Object.entries(obj(o.at)))if(Number.isInteger(v))r.at[k]=v;
  for(const[k,v]of Object.entries(obj(o.cards)))if(v&&Number.isInteger(v.b)&&Number.isInteger(v.d))r.cards[k]={b:Math.max(0,Math.min(5,v.b)),d:v.d};
  const s=obj(o.set);if(['light','dark'].includes(s.theme))r.set.theme=s.theme;if(s.big)r.set.big=1;if(s.school)r.set.school=1;if(s.clock)r.set.clock=1;if(typeof s.course==='string')r.set.course=s.course.slice(0,20);if(s.shared)r.set.shared=1;
  // before steps:2 a lesson had one step more; -n-1 marks an old place until the lesson is opened
  if(s.steps!==2)for(const k in r.at)r.at[k]=-r.at[k]-1;if(Number.isInteger(o.rev))r.rev=o.rev;
  const p=o.plan;if(p&&/^\d{4}-\d\d-\d\d$/.test(p.date)&&Array.isArray(p.days))r.plan={date:p.date,days:p.days.filter(d=>d>=0&&d<7)};
  if(typeof o.last==='string')r.last=o.last;return r};
const read=()=>{try{if(localStorage.bio1)S=fine(JSON.parse(localStorage.bio1))}catch{}};
const save=()=>{try{localStorage.bio1=JSON.stringify(S);saveOK=true}catch{saveOK=false}};
read();setCourse(S.set.course);
const dayOf=d=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),today=()=>dayOf(new Date);
const dateOf=n=>new Date(n*864e5),fmt=(n,o={weekday:'short',month:'short',day:'numeric'})=>dateOf(n).toLocaleDateString('en-CA',{timeZone:'UTC',...o});
const GAP=[1,3,7,16,35,90];
const later=(id,b,extra=0)=>{S.cards[id]={b,d:today()+GAP[b]+extra}};
/* ---------- one mistake book. Beside the daily pages (PROGRESS is there) choice and number questions live in it; bio1 keeps words, places and the rest ---------- */
const flat=(q,given)=>{if(q.kind==='mcq')return{q:q.question,o:q.choices,a:q.choices.indexOf(q.answer),h:q.hints?.[0]||'',w:q.why||''};if(q.kind!=='number')return null;
  const u=x=>String(+x.toPrecision(4))+(q.unit?' '+q.unit:''),a=+q.answer,o=[a],g=parseFloat(given);for(const x of[g,a*2,a/2,a+1,a+2])if(Number.isFinite(x)&&o.length<3&&!o.some(y=>u(y)===u(x)))o.push(x);return{q:q.question,o:o.map(u),a:0,h:q.hints?.[0]||'',w:q.why||'',g:Number.isFinite(g)?u(g):''}};
function record(q,l,f,ok,given,wait){const k=`q:${q.id}|${f}`,b=PG&&flat(q,given);
  if(b){const v=BIO.data[f]?.lessons[l]?.questions.find(x=>x.kind==='mcq'&&x.id!==q.id);if(v)b.v=flat(v);if(!ok||PG.has(b)){PG.answer({topic:topic(l),name:ALL[l].n,q:b,c:ok?b.o[b.a]:b.g||String(given||''),ok});delete S.cards[k];return save()}PG.answer({topic:topic(l),name:ALL[l].n,q:b,c:b.o[b.a],ok})}
  if(!ok)later(k,0);else if(!S.cards[k])later(k,wait);save()}
// Once: what this browser knew before the two books became one
async function share(){if(!PG||S.set.shared)return;for(const l in S.done)if(ALL[l]&&!(PG.state.t[topic(l)]?.s>0))PG.touch(topic(l),2);
  for(const k of Object.keys(S.cards).filter(k=>k[0]==='q'&&S.cards[k].b===0&&IX_FILES.has(fileOf(k)))){const it=card(k,{[fileOf(k)]:await get(fileOf(k))}),b=it?.q&&flat(it.q);if(b&&ALL[it.lesson]){if(!PG.has(b))PG.answer({topic:topic(it.lesson),name:ALL[it.lesson].n,q:b,c:'',ok:false});delete S.cards[k]}}
  S.set.shared=1;save()}
const waiting=()=>due().length+(PG?Object.values(PG.state.w).filter(r=>r.k<4&&r.due<=today()&&r.t.startsWith('b-')).length:0);
const inScope=l=>!S.set.school||tier(l)==='school',ready=l=>!!ALL[l]?.f;
const open=()=>ORDER.filter(l=>ready(l)&&inScope(l)&&S.done[l]==null);
function nextLesson(){const o=open();if(S.last&&ALL[S.last]){if(o.includes(S.last))return S.last;const c=CH[ALL[S.last].c]?.lessons||[],i=c.indexOf(S.last);const n=[...c.slice(i+1),...c.slice(0,i)].find(l=>o.includes(l));if(n)return n}return o[0]}
// c:<lesson>:t:<term>, c:<lesson>:c:<n>, q:<question id>|<chapter>
const owner=id=>id[0]==='c'?id.split(':')[1]:null;
const fileOf=id=>id[0]==='c'?ALL[owner(id)]?.f:id.split('|')[1];
const due=()=>Object.keys(S.cards).filter(k=>S.cards[k].d<=today()&&IX_FILES.has(fileOf(k))).sort((a,b)=>S.cards[a].d-S.cards[b].d);
const IX_FILES=new Set(Object.values(ALL).map(l=>l.f).filter(Boolean));

/* ---------- data on demand ---------- */
const get=async n=>{if(!BIO.data[n])await load('data/'+n+'.js');return BIO.data[n]};
let WORDS;
const extra=async()=>{const x=await get('extra');if(!WORDS){const m=new Map;for(const w of x.words)for(const t of[w[0],...w[2]])if(!m.has(t.toLowerCase()))m.set(t.toLowerCase(),w);
  const k=[...m.keys()].sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  WORDS={m,re:k.length?new RegExp('(?<![\\p{L}\\p{N}-])('+k.join('|')+')(?![\\p{L}\\p{N}-])','giu'):null}}return x};
const allChapters=()=>Promise.all([...IX_FILES].map(get));

/* ---------- text with words to tap ---------- */
function bold(t){return String(t).split(/\*\*(.+?)\*\*/).map((x,i)=>i%2?h('b',{},x):x)}
function rich(t,seen=new Set,tag='p',at={}){const out=h(tag,at);
  for(const part of bold(t)){if(typeof part!=='string'||!WORDS?.re){out.append(part);continue}
    let i=0;for(const m of part.matchAll(WORDS.re)){const w=WORDS.m.get(m[0].toLowerCase());if(seen.has(w))continue;seen.add(w);out.append(part.slice(i,m.index),Recap.bindWord(h('button',{class:'w','data-w':w[0]},m[0]),wordOf));i=m.index+m[0].length}out.append(part.slice(i))}
  return out}
const wordOf=b=>{const w=WORDS.m.get(b.dataset.w.toLowerCase());return{term:w[0],meaning:w[1]}};
const hideWord=()=>Recap.close();

/* ---------- small pieces ---------- */
const btn=(t,f,c='',a={})=>h('button',{class:c,onclick:f,...a},t);
const link=(t,href,c='',a={})=>h('a',{href,class:c,...a},t);
const tag=(t,small)=>h('span',{class:'tag '+t,title:NAME[t]},TAG[t][small?1:0]);
const ext=(t,u)=>h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},t,h('span',{class:'vh'},' (opens in a new tab)'));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const bar=(n,of,label)=>h('div',{class:'prog',role:'progressbar','aria-valuenow':n,'aria-valuemin':0,'aria-valuemax':of,'aria-label':label},h('i',{style:`width:${of?100*n/of:0}%`}));
const schoolOnly=f=>h('label',{class:'switch'},h('input',{type:'checkbox',role:'switch',checked:!!S.set.school,onchange:e=>{e.target.checked?S.set.school=1:delete S.set.school;save();f()}}),h('span',{},'School only'));

/* ---------- a question. mode: learn (hints) or test (no hints) ---------- */
function ask(q,{test,onDone}={}){
  let tries=0,over=false;const fb=h('div',{class:'fb','aria-live':'polite'}),box=h('div',{class:'ask'});
  const end=(ok,given)=>{over=true;onDone?.(ok,given)};
  const hint=t=>fb.replaceChildren(h('p',{},h('b',{},'Hint. '),t));
  const why=(ok,ans)=>fb.replaceChildren(h('p',{},h('b',{class:ok?'ok':''},ok?'Yes. ':'The answer: '),ok?'':ans+'. '),rich(q.why));
  let key=()=>false;
  if(q.kind==='mcq'){
    const bs=mix(q.choices).map((c,i)=>{const b=h('button',{class:'opt',onclick:()=>pick(b,c)},h('kbd',{'aria-hidden':true},i+1),h('span',{},c));b.val=c;return b});
    const pick=(b,c)=>{if(over||b.disabled)return;const ok=c===q.answer;tries++;
      if(test){bs.forEach(x=>{x.disabled=true});b.classList.add('chosen');return end(ok,c)}
      if(ok){b.classList.add('yes');b.append(h('span',{class:'mark'},'✓'));bs.forEach(x=>{x.disabled=true});why(true);return end(tries===1,c)}
      b.classList.add('no');b.append(h('span',{class:'mark'},'not this'));b.disabled=true;
      const left=bs.filter(x=>!x.disabled).length;
      if(tries<=(q.hints||[]).length&&left>1){hint(q.hints[tries-1]);bs.find(x=>!x.disabled).focus({preventScroll:true})}
      else{bs.forEach(x=>{x.disabled=true;if(x.val===q.answer)x.classList.add('yes')});why(false,q.answer);end(false,c)}};
    box.append(h('div',{class:'opts'},bs));key=k=>+k&&bs[k-1]&&(pick(bs[k-1],bs[k-1].val),true);
  }else if(q.kind==='number'){
    const inp=h('input',{type:'text',inputmode:'decimal',autocomplete:'off','aria-label':'Your number'}),go=h('button',{class:'pick'},'Check');
    box.append(h('form',{class:'num',onsubmit:e=>{e.preventDefault();if(over)return;const v=parseFloat(inp.value.replace(/[,\s]/g,'').replace('−','-'));if(!Number.isFinite(v)){fb.textContent='Type a number first.';return}
      const ok=Math.abs(v-q.answer)<=(q.within||0)+1e-9,stop=()=>{inp.disabled=go.disabled=true};tries++;
      if(test){stop();return end(ok,String(v))}
      if(ok){stop();why(true);end(tries===1,String(v))}else if(tries<=q.hints.length){hint(q.hints[tries-1]);inp.select()}else{stop();why(false,q.answer+(q.unit?' '+q.unit:''));end(false,String(v))}}},inp,q.unit?h('span',{},q.unit):null,go));
  }else{
    const ta=h('textarea',{rows:2,'aria-label':'Your answer',placeholder:'Type it, or say it out loud'});let shown=0;
    const compare=()=>{c.remove();hb.remove();ta.readOnly=true;
      fb.replaceChildren(h('p',{},h('b',{},'One good answer: '),q.answer+(/[.!?]$/.test(q.answer)?'':'.')),rich(q.why),h('p',{class:'soft'},'How close were you?'),h('div',{class:'ctl'},a,b));a.focus({preventScroll:true})};
    const say=ok=>{if(over)return;a.disabled=b.disabled=true;(ok?a:b).classList.add('chosen');end(ok,ta.value)};
    const a=btn([h('kbd',{'aria-hidden':true},1),'I had it'],()=>say(true)),b=btn([h('kbd',{'aria-hidden':true},2),'Not quite yet'],()=>say(false));
    const c=btn('I have my answer. Compare',compare,'pick'),hb=btn('A hint',()=>{hint(q.hints[shown++]);if(shown>=q.hints.length)hb.remove()});
    ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&c.isConnected){e.preventDefault();e.stopPropagation();compare()}};
    box.append(ta,h('div',{class:'ctl'},c,hb));key=k=>a.isConnected&&!over&&(k==='1'?(say(true),true):k==='2'?(say(false),true):false);
  }
  box.append(fb);return{el:box,key,get over(){return over}};
}

/* ---------- page frame ---------- */
const NAV=[['','☀️','Start'],['map','🗺️','Map'],['test','🎯','Practice'],['more','🧺','More']];
const UNDER={learn:'map',words:'more',stories:'more',gallery:'more',sheet:'more',plan:'more',search:'more',settings:'more',cases:'more',credits:'more',moments:'more',try:'more',review:'test'};
let P={},clock,seq=0;
const deep=on=>document.documentElement.toggleAttribute('data-deep',on);
function nav(on,page){$('#nav').replaceChildren(...NAV.map(([p,i,t])=>h('a',{href:'#/'+p,'aria-current':on===p?'page':null},h('span',{class:'ico','aria-hidden':true},i),h('span',{},t))),...(COURSES.length>1?[h('span',{class:'pickc',role:'group','aria-label':'Course'},COURSES.map(c=>btn(c.short,()=>{setCourse(c.id);S.set.course=c.id;save();route()},'',{'aria-pressed':String(c===C),'aria-label':c.name})))]:[]),h('a',{href:'#/search',class:'find','aria-label':'Search','aria-current':page==='search'?'page':null},h('span',{class:'ico','aria-hidden':true},'🔍')))}
function draw(...kids){main.replaceChildren(...kids.flat().filter(Boolean))}
function title(t,sub){document.title=t+' · Biology';return h('div',{class:'head'},h('h1',{tabindex:-1},t),sub?h('p',{class:'soft'},sub):null)}
async function route(){
  const my=++seq,[page='',...a]=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x)}catch{return x}});
  hideWord();clearInterval(clock);P={};
  const on=UNDER[page]||page;
  nav(on,page);deep(false);SITE.mood('calm');
  const f=PAGES[page]||PAGES[''];
  try{await f(...a)}catch(e){if(my!==seq)return;console.error(e);draw(title('This page did not open'),h('p',{},'Your progress is safe. Try again in a moment.'),btn('Try again',route,'pick'))}
  if(my!==seq)return;
  if(!saveOK)main.prepend(h('p',{class:'note'},'This browser is not saving progress (private window?). You can still learn; save a file under More, Settings.'));
  scrollTo(0,0);if(route.moved)main.querySelector('h1,h2')?.focus({preventScroll:true});route.moved=true;
}
const go=x=>{const t='#/'+x;location.hash===t?route():location.hash=t};
// a page that was opened while files were still loading must not draw over a newer one
const still=()=>{const n=seq;return()=>n===seq};

/* ---------- Today ---------- */
function plan(){
  if(!S.plan)return null;const end=dayOf(new Date(S.plan.date+'T12:00')),t=today();if(end<=t||!S.plan.days.length)return null;
  const days=[];for(let d=t;d<end;d++)if(S.plan.days.includes(dateOf(d).getUTCDay()))days.push(d);
  const todayIn=days[0]===t,did=ORDER.filter(l=>S.done[l]===t),left=open(),keep=Math.min(5,Math.floor(days.length/5)),n=Math.max(1,days.length-keep);
  // lessons done today count for today, so finishing one does not pull tomorrow's forward
  const total=left.length+(todayIn?did.length:0),per=Math.max(1,total/n),rows=days.map((d,i)=>({d,l:[]}));let k=0;
  const quota=i=>i>=n?0:Math.round((i+1)*per)-Math.round(i*per);
  rows.forEach((r,i)=>{let q=quota(i);if(i===0&&todayIn)q=Math.max(0,q-did.length);while(q-->0&&k<left.length)r.l.push(left[k++])});
  return{end,rows,todayIn,did,todayLeft:todayIn&&rows[0]?rows[0].l:[],minutes:left.length?Math.round(left.reduce((a,l)=>a+ALL[l].m,0)/n):0}}
function pageToday(){
  const p=plan(),t=today(),did=ORDER.filter(l=>S.done[l]===t),d={length:waiting()},n=nextLesson(),mid=n&&!!S.at[n];
  const rested=did.length&&(!p||!p.todayLeft.length),free=p&&!p.todayIn&&!did.length;
  let one;const rev=()=>({icon:'🔁',name:'A short review',line:'A few cards you have seen before.',min:5,href:'review'});
  if(d.length>=4&&!mid&&S.rev!==t&&!did.length)one=rev();
  else if(n)one={icon:ALL[n].i,name:ALL[n].n,line:ALL[n].o,min:ALL[n].m,href:'learn/'+n,tag:tier(n),mid};
  else if(d.length)one=rev();
  const card=one&&h('section',{class:'card hero'},h('div',{class:'big','aria-hidden':true},one.icon),h('h2',{},one.name),h('p',{},one.line),h('p',{class:'soft'},`About ${one.min} minutes `,one.tag?tag(one.tag):null),
    btn(rested?'One more':one.mid?'Go on':'Start',()=>go(one.href),'go'));P.enter=()=>one&&(go(one.href),true);
  draw(title(rested?'Done for today':free?'A free day':'One thing for today',rested?`${did.map(l=>ALL[l].n).join(', ')}. You can stop here.`:free?'Nothing is planned. If you feel like it, here is one.':null),
    card||h('section',{class:'card hero'},h('div',{class:'big'},'🌿'),h('h2',{},'Nothing waiting'),h('p',{},S.set.school&&ORDER.some(l=>ready(l)&&S.done[l]==null)?'Every School idea that is ready is done. There are AP and IB ideas on the map.':'Every idea that is ready is done. New ones will appear on the map.'),btn('Open the map',()=>go('map'),'go')),
    have(),h('div',{class:'tiles'},h('a',{href:'book/index.html',class:'tile',style:'grid-column:1/-1'},h('span',{class:'ico','aria-hidden':true},'📚'),h('b',{},'Follow the book'),h('span',{class:'soft'},'Have the textbook open? Say your page, and get one small step: read, watch, close the book, check.'))),h('p',{class:'quiet'},link('Pick something else','#/map')))}

/* ---------- Learn ---------- */
const kept={};
async function pageLearn(id,at){
  const l=ALL[id],ok=still();if(!l)return go('map');if(!ORDER.includes(id)){const c=COURSES.find(c=>has(c,id));if(c){setCourse(c.id);S.set.course=c.id;nav('map')}}
  if(!l.f){draw(title(l.n),h('section',{class:'card'},h('p',{},tag(tier(id)),' This one is not ready yet.'),h('p',{},'Everything with a coloured square on the map is ready now.'),btn('Back to the map',()=>go('map'),'pick')));return}
  await extra();const data=await get(l.f);if(!ok())return;const L=data.lessons[id];S.last=id;
  const K=kept[id]||(kept[id]=blocks(id,L,data));if(S.at[id]<0){const o=-S.at[id]-1,sees=L.see.length;S.at[id]=Math.max(0,o<2?o:o-(K.own?1:0)-(o>=2+sees?1:0))}
  if(PG&&!(PG.state.t[topic(id)]?.s>0))PG.touch(topic(id),1);
  const n=Math.max(0,Math.min(K.length-1,at!=null?+at||0:S.done[id]!=null?0:S.at[id]||0));S.at[id]=n;save();
  const move=i=>{if(i<0||i>=K.length)return;history.replaceState(null,'',`#/learn/${id}/${i}`);route()};
  const b=K[n],B=b.made||(b.made=b.make());B.open?.();
  document.title=`${b.t}: ${l.n} · Biology`;deep(true);
  const next=btn(n===K.length-2?'Finish':'Next',()=>move(n+1),'go next');P.next=next;
  draw(h('div',{class:'crumb'},link(CH[l.c].title,'#/map','wide'),h('span',{'aria-hidden':true,class:'wide'},' › '),h('b',{},l.i+' '+l.n),tag(tier(id))),
    h('ol',{class:'cells','aria-label':'Parts of this lesson'},K.map((x,i)=>h('li',{},h('a',{href:`#/learn/${id}/${i}`,'aria-label':`${i+1}. ${x.t}`,title:x.t,class:i<n?'was':'','aria-current':i===n?'step':null,onclick:e=>{e.preventDefault();move(i)}},x.i)))),
    h('section',{class:'card block'+(b.t==='Look'?' look':'')},h('p',{class:'kind'},h('span',{'aria-hidden':true},b.i+' '),b.t),B.el),
    h('div',{class:'pager'},btn('←',()=>n?move(n-1):go('map'),'',{'aria-label':n?'Back':'Back to the map'}),n<K.length-1?next:null));
  B.ready?.();
  P.left=()=>move(n-1);P.right=()=>move(n+1);P.key=B.key;P.enter=()=>B.enter?.()||(n<K.length-1&&(move(n+1),true));
}
function blocks(id,L,data){
  const l=ALL[id],K=[],add=(i,t,make)=>K.push({i,t,make}),hd=t=>h('h2',{tabindex:-1},t),nextNow=()=>P.next?.focus({preventScroll:true});
  const tried=L.questions.map(()=>null);
  const first=firstLook(id,L);K.own=first.own;
  add('👀','Look',()=>{const seen=new Set;return{...first,el:h('div',{},hd(l.n),first.el,rich(L.one_line,seen,'p',{class:'lead'}),before(id),h('details',{class:'fold'},h('summary',{},'💬 In three sentences'),h('ol',{class:'three in'},L.three.map(t=>rich(t,seen,'li')))),first.more)}});
  add('🤔','Guess first',()=>{const g=L.guess,fb=h('div',{class:'fb','aria-live':'polite'}),bs=mix(g.choices).map((c,i)=>{const b=h('button',{class:'opt',onclick:()=>pick(b,c)},h('kbd',{'aria-hidden':true},i+1),h('span',{},c));b.val=c;return b});let over;
    const pick=(b,c)=>{if(over)return;over=1;bs.forEach(x=>{x.disabled=true;if(x.val===g.answer){x.classList.add('yes');x.append(h('span',{class:'mark'},'✓'))}});b.classList.add('chosen');fb.replaceChildren(rich((c===g.answer?'':'A fair guess. ')+g.why));nextNow()};
    return{el:h('div',{},hd(g.question),h('div',{class:'opts'},bs),fb),key:k=>+k&&bs[k-1]&&(pick(bs[k-1],bs[k-1].val),true)}});
  L.see.forEach((s,i)=>{if(i||!first.own)add('🎛️','Move it',()=>picture(s))});
  add('🔀','Easy to mix up',()=>{const seen=new Set;return{el:h('div',{},hd('Easy to mix up'),h('ul',{class:'mixups'},L.mixups.map(m=>h('li',{},h('p',{class:'soft'},h('b',{},'Not quite: '),m.wrong),h('p',{},h('b',{},'Really: '),...rich(m.right,seen).childNodes)))))}});
  L.questions.forEach((q,i)=>add('❓',`Question ${i+1} of 3`,()=>{const A=ask(q,{onDone:(ok,given)=>{tried[i]=ok;record(q,id,l.f,ok,given,2);nextNow()}});return{el:h('div',{},hd(q.question),A.el),key:A.key}}));
  add('📌','Remember it',()=>({el:h('div',{},h('h2',{class:'hook',tabindex:-1},L.remember.hook),rich(L.remember.note))}));
  add('📖','A true story',()=>({el:h('div',{},hd(L.story.title),h('p',{class:'soft'},[L.story.who,L.story.year].filter(Boolean).join(', ')),rich(L.story.body),h('p',{class:'soft'},'Where this comes from: ',ext(new URL(L.story.url).hostname.replace('www.',''),L.story.url)))}));
  add('🎬','Watch',()=>({el:h('div',{},hd('If you want to watch'),h('ul',{class:'list'},L.videos.map((v,i)=>h('li',{},h('p',{},h('b',{},ext('▶ '+v.title,v.url)),h('span',{class:'soft'},` ${v.by}, ${Math.max(1,Math.round(v.minutes))} min`+(i?'':' · best first'))),h('p',{},v.covers)))),h('p',{class:'soft'},'Videos open on YouTube and need the internet. Skipping them is fine.'))}));
  add('🏁','Done',()=>{const box=h('div');return{el:box,open(){
    const left=tried.map((x,i)=>x===null?i:-1).filter(i=>i>=0),first=K.findIndex(k=>k.t.startsWith('Question')),was=S.done[id]!=null;
    const finish=()=>{if(S.done[id]==null){S.done[id]=today();L.terms.forEach((t,i)=>later(`c:${id}:t:${t.term}`,0,Math.floor(i/4)));(L.cards||[]).forEach((c,i)=>later(`c:${id}:c:${i}`,0,1));}delete S.at[id];if(PG)PG.finish({topic:topic(id),good:tried.filter(Boolean).length,total:L.questions.length});save()};
    if(left.length&&!was)return box.replaceChildren(hd('Almost there'),h('p',{},`${plural(left.length,'small question')} left.`),h('div',{class:'ctl'},btn('Take me there',()=>go(`learn/${id}/${first+left[0]}`),'pick'),btn('Finish without them',()=>{finish();route()})));
    const ls=CH[l.c].lessons.filter(x=>ready(x)&&inScope(x)),fresh=S.done[id]==null;finish();const nx=nextLesson(),whole=fresh&&ls.length>1&&ls.every(x=>S.done[x]!=null);SITE.mood(whole?'grand':'calm','chapter-'+l.c);
    const kept2=tried.filter(Boolean).length;
    box.replaceChildren(h('div',{class:'big','aria-hidden':true},whole?CH[l.c].icon:'🌱'),hd(whole?`${CH[l.c].title}: the whole chapter`:'That is one idea done'),whole?h('p',{class:'lead'},`${ls.length} ideas. Each one was once a question that nobody could answer.`):null,kept2?h('p',{},`You got ${plural(kept2,'question')} right on the first try.`):null,h('p',{},'You can stop here. The words will come back in Practice, a few at a time.'),
      h('div',{class:'ctl'},btn('Stop here',()=>go(''),'pick'),nx?btn(`One more: ${ALL[nx].n}`,()=>go('learn/'+nx)):null,IX.tests[id]?btn('Test this idea',()=>go('test/l/'+id)):null,PG?btn(PG.state.t[topic(id)]?.f?'🔖 Saved':'🔖 Save',e=>{PG.save(topic(id));e.currentTarget.textContent=PG.state.t[topic(id)].f?'🔖 Saved':'🔖 Save'}):null),
      caseFor(id),(BIO.data.extra.moments||[]).filter(m=>m.lesson===id).map(m=>h('p',{},link(`${m.mood==='grand'?'🌌':'🎈'} ${m.title}`,`#/${m.mood==='grand'?'moments':'try'}/${m.id}`))),
      L.more||L.news||L.pages?h('details',{},h('summary',{},'A little more'),L.pages?h('p',{},h('b',{},'In the book: '),L.pages):null,L.more?.ap?h('p',{},h('b',{},'AP asks: '),L.more.ap):null,L.more?.ib?h('p',{},h('b',{},'IB asks: '),L.more.ib):null,...(L.news||[]).map(n=>h('div',{},h('p',{},h('b',{},n.title+' '),n.year||''),h('p',{},'Older books say: '+n.old),h('p',{},'Today: '+n.now),h('p',{},ext('Source',n.url))))):null)}}});
  return K;
}
function picture(s){const v=SEE.make(s);return{el:h('div',{},h('h2',{tabindex:-1},s.title),h('p',{},s.ask),v.el,h('details',{},h('summary',{},'The point, in words'),h('p',{},h('b',{},s.after)),h('p',{class:'soft'},s.text))),enter:v.enter,key:v.key,ready:v.ready}}

/* ---------- the picture a lesson opens with: a moving one, a sim, a drawing, or the lesson's own ---------- */
const stage=([src,name])=>{const f=h('iframe',{class:'stage'+(src.startsWith('visual')?' tall':''),src:src+'?embed=1&theme='+document.documentElement.dataset.theme,title:name,loading:'lazy',allow:'fullscreen'});return f};
addEventListener('message',e=>{const d=e.data||{};if(e.origin!==location.origin&&location.protocol!=='file:')return;if(d.type==='sim:size'&&d.height>0&&d.height<4000)for(const f of document.querySelectorAll('iframe.stage'))if(f.contentWindow===e.source)f.style.height=Math.ceil(d.height)+'px';
  if(d.type==='sim:result'&&PG){const l=location.hash.match(/^#\/learn\/([\w-]+)/)?.[1];if(l&&ALL[l]&&!(PG.state.t[topic(l)]?.s>1))PG.touch(topic(l),2)}});
const credit=p=>h('small',{class:'by'},p.src?ext(p.by,p.src):p.by);
function photo(p){const img=h('img',{src:'pics/'+p.f,alt:p.alt,loading:'lazy',decoding:'async',width:p.w,height:p.h}),open=h('button',{class:'zoom','aria-label':'Larger: '+p.t,onclick:()=>{dlg.replaceChildren(h('figure',{class:'full'},h('img',{src:'pics/'+(p.big||img.getAttribute('src').slice(5)),alt:p.alt}),h('figcaption',{},p.say,' ',credit(p))),btn('Close',()=>dlg.close(),'pick'));dlg.className='wide';dlg.showModal()}},img);
  const lab=p.plain?h('button',{class:'lab','aria-pressed':'true',onclick:()=>{const on=lab.getAttribute('aria-pressed')!=='true';lab.setAttribute('aria-pressed',on);img.src='pics/'+(on?'':'plain-')+p.f}},'🔤 Names'):null;
  return h('figure',{class:'photo'},open,h('figcaption',{},lab,credit(p)))}
function firstLook(id,L){const x=BIO.data.extra,V=x.look[id]||[],P=x.pics.filter(p=>p.c===id),main=P.find(p=>p.r==='main');
  if(V.length){const box=h('div',{},stage(V[0])),more=P.length||V.length>1?h('details',{class:'fold'},h('summary',{},'🖼️ More pictures'),h('div',{class:'in'},V.slice(1).map(v=>btn('▶️ '+v[1],e=>e.currentTarget.replaceWith(stage(v)))),P.map(p=>h('div',{},h('b',{},p.t),photo(p))))):null;return{el:box,more}}
  if(main){const rest=P.filter(p=>p!==main);return{el:photo(main),more:rest.length?h('details',{class:'fold'},h('summary',{},'🖼️ More pictures'),h('div',{class:'in'},rest.map(p=>h('div',{},h('b',{},p.t),photo(p),h('p',{},p.say))))):null}}
  if(L.see.length){const p=picture(L.see[0]);return{...p,own:true}}
  return{el:h('div',{class:'big','aria-hidden':true},L.icon)}}
// What the lesson takes for granted: a lesson of an earlier course when there is one, or a one-minute refresher.
function before(id){const low=(ALL[id].b||[]).find(b=>ready(b)&&!has(C,b)&&COURSES.some(c=>c.grade<C.grade&&has(c,b)));if(low)return h('p',{class:'recap'},link('🔁 Quick recap: '+ALL[low].n,'#/learn/'+low));
  const r=(Recap.data.needs[id]||[]).map(i=>Recap.items[i]).find(i=>i&&i.course!=='general'&&!Recap.off().has(i.id));return r?h('p',{class:'recap'},h('a',{href:'recap/recap.html?id='+r.id,onclick:()=>Recap.store('sessionStorage','recap.back',{url:location.href,y:scrollY,id:r.id,state:null,go:false})},'🔁 Quick recap: '+r.name)):null}
const caseFor=id=>(BIO.data.extra.cases[id]||[]).map(([c,i,t])=>h('p',{},h('a',{href:'inquiry/case.html?c='+c},`💼 Be the scientist, about 6 minutes: ${t} ${i}`)));

/* ---------- Map ---------- */
function pageMap(){
  const L=ORDER.filter(inScope),done=L.filter(l=>S.done[l]!=null).length,here=nextLesson(),cur=here&&ALL[here].c;
  const state=l=>S.done[l]!=null?'done':l===here?'here':ready(l)?'ready':'soon',sq=l=>PG?h('i',{class:'pc s'+Math.max(S.done[l]!=null?2:0,PG.state.t[topic(l)]?.s||0)+(PG.state.t[topic(l)]?.f?' fav':''),'aria-hidden':true}):null;
  const word={done:'done',here:'next',ready:'ready',soon:'not ready yet'};
  const ch=c=>{const ls=c.lessons.filter(inScope);if(!ls.length)return null;const n=ls.filter(l=>S.done[l]!=null).length;
    return h('details',{class:'chap',open:c.id===cur},h('summary',{},h('span',{class:'cn'},h('span',{'aria-hidden':true},c.icon+' '),c.title),h('span',{class:'strip','aria-hidden':true},ls.map(l=>h('i',{class:state(l)+' '+tier(l)}))),h('span',{class:'soft'},`${n} of ${ls.length}`)),
      IX.covers[c.id]?h('figure',{class:'photo cover'},h('img',{src:'pics/'+IX.covers[c.id][0],alt:IX.covers[c.id][1],loading:'lazy'}),h('figcaption',{},h('small',{class:'by'},IX.covers[c.id][2]))):null,
      h('ul',{class:'grid'},ls.map(l=>h('li',{},h('a',{href:'#/learn/'+l,class:'cell '+state(l)},h('span',{class:'nm'},sq(l),ALL[l].i?ALL[l].i+' ':'',ALL[l].n),h('span',{class:'ft'},tag(tier(l)),h('span',{class:'st'},word[state(l)]))))) ))};
  draw(title('Map'),h('div',{class:'over'},bar(done,L.length,'Ideas done'),h('p',{},h('b',{},done),` done · ${L.length-done} to explore`),schoolOnly(route)),
    h('p',{class:'key soft'},tag('school'),' tested at school ',tag('ap_ib'),' only AP or IB ',tag('extra'),' for interest, not tested'),
    C.units.map(u=>{const c=u.chapters.map(ch).filter(Boolean);return c.length?h('section',{class:'unit'},h('h2',{},u.title),c):null}));
}

/* ---------- Practice: 2, 5, 10 minutes, cards, slides and tests all run in quick.html ---------- */
const practice=o=>{const q=new URLSearchParams({s:'bio',course:C.id,...o});if(S.set.school)q.set('school',1);if(S.set.clock)q.set('clock',1);return'quick.html?'+q};
const pageReview=()=>location.replace(practice({min:5}));
function card(id,F){
  const f=F[fileOf(id)];if(!f)return null;
  if(id[0]==='q'){const qid=id.slice(2).split('|')[0];for(const l in f.lessons){const q=f.lessons[l].questions.find(q=>q.id===qid);if(q)return{id,q,lesson:l}}const q=f.test.find(q=>q.id===qid);return q?{id,q,lesson:q.concept}:null}
  const[,l,k,...r]=id.split(':'),L=f.lessons[l],v=r.join(':');if(!L)return null;
  if(k==='t'){const t=L.terms.find(t=>t.term===v);return t?{id,lesson:l,kind:'What does it mean?',front:t.term,back:t.meaning}:null}
  const c=(L.cards||[])[+v];return c?{id,lesson:l,kind:'Think, then look',front:c.front,back:c.back}:null;
}

/* ---------- Test: choose what; quick.html does the asking ---------- */
function pageTest(kind,id){
  const exam=o=>practice({view:'exam',...o}),of={l:()=>({l:id,size:8}),c:()=>({ch:id,size:15}),exam:()=>({size:30})}[kind];if(of)return location.replace(exam(of()));
  const cs=Object.values(CH).filter(c=>c.lessons.some(ready)),one=h('select',{'aria-label':'Idea'},ORDER.filter(l=>ready(l)&&inScope(l)).map(l=>h('option',{value:l,selected:l===S.last},ALL[l].n)));
  draw(title('Practice','A few minutes, or a real test. No clock unless you want one.'),have(),
    h('div',{class:'row'},h('label',{class:'switch'},h('input',{type:'checkbox',role:'switch',checked:!!S.set.clock,onchange:e=>{e.target.checked?S.set.clock=1:delete S.set.clock;save();route()}}),h('span',{},'With a clock')),schoolOnly(route)),
    h('section',{class:'card'},h('h2',{},'✏️ Test one idea'),h('div',{class:'row'},one,btn('Start',()=>one.value&&(location.href=exam({l:one.value,size:8})),'pick'))),
    h('section',{class:'card'},h('h2',{},'✏️ Test one chapter'),h('div',{class:'chips'},cs.map(c=>link(`${c.icon} ${c.title}`,exam({ch:c.id,size:15}),'btn')))),
    h('section',{class:'card'},h('h2',{},'✏️ Practice exam'),h('p',{},'Up to 30 questions from every chapter that is ready, mixed.'),link('Start',exam({size:30}),'btn pick')))}
const have=()=>h('section',{class:'have','aria-label':'Practice'},h('b',{},'I have…'),[2,5,10].map(m=>h('a',{class:'t',href:practice({min:m})},h('b',{},m),' min')),h('span',{class:'o'},link('🃏 Cards',practice({view:'cards'})),link('▶️ Slides',practice({view:'slides'}))));

/* ---------- More ---------- */
function pageMore(){draw(title('More biology'),h('div',{class:'tiles'},[['book/index.html','📚','Follow the book','Section by section, with your page numbers'],['beside/index.html','📖','Beside the book','Chapter by chapter: words, data, real life'],['search','🔍','Search','Find any idea, word or story'],['words','🔤','Words','Every word, in plain English'],['stories','📖','Stories','Who found it, and what is new'],['gallery','🖼️','Gallery','Pictures that move, models that turn'],['cases','💼','Cases','Be the scientist for six minutes'],['try','🎈','Try it','A small challenge for your hands'],['moments','🌌','Big moments','Slow pages about great discoveries'],['sheet','📄','One-page sheets','To read or print'],['plan','🗓️','Plan','Pick a day; it shares out the work'],['credits','📷','Credits','Who made the pictures'],['settings','⚙️','Settings','Colours, text size, your progress']].map(([p,i,t,d])=>h('a',{href:p.includes('.html')?p:'#/'+p,class:'tile'},h('span',{class:'ico','aria-hidden':true},i),h('b',{},t),h('span',{class:'soft'},d)))))}
async function pageCases(){const ok=still(),x=await extra();if(!ok())return;const by=new Map;for(const l in x.cases)for(const c of x.cases[l])by.set(c[0],[...c,(by.get(c[0])?.[3]||[]).concat(l)]);
  draw(title('Cases','Something puzzled people. You get the same clues they had.'),h('div',{class:'tiles'},[...by.values()].map(([c,i,t,L])=>h('a',{href:'inquiry/case.html?c='+c,class:'tile'},h('span',{class:'ico','aria-hidden':true},i),h('b',{},t),h('span',{class:'soft'},ALL[L[0]].n)))),h('p',{class:'quiet'},h('a',{href:'inquiry/works.html'},'🧭 What works for me')))}
async function pageCredits(){const ok=still(),x=await extra();if(!ok())return;const P=x.pics.filter(p=>p.src),own=x.pics.length-P.length;
  draw(title('Credits','Thank you to everyone who shares pictures.'),h('p',{},`${plural(own,'drawing')} were made for this site. The photos:`),h('ul',{class:'list'},P.map(p=>h('li',{},h('b',{},p.t),': ',ext(p.by,p.src),p.lu?[' · ',ext(p.lic,p.lu)]:null,p.ch2?h('span',{class:'soft'},' · '+p.ch2):null))),h('p',{class:'soft'},'Molecules: PubChem and the Protein Data Bank. The moving pictures name their sources inside.'))}

/* ---------- two rare kinds of page. grand: a great discovery, slowly. bright: something for your hands ---------- */
async function pageMoments(id){const ok=still(),x=await extra();if(!ok())return;const all=x.moments.filter(m=>m.mood==='grand'),m=all.find(m=>m.id===id);
  if(!m)return draw(title('Big moments','For a quiet evening. One is enough.'),h('div',{class:'tiles'},all.map(m=>h('a',{href:'#/moments/'+m.id,class:'tile'},h('span',{class:'ico','aria-hidden':true},m.icon),h('b',{},m.title),h('span',{class:'soft'},m.when)))));
  SITE.mood('grand','moment-'+id);const art=h('div',{class:'art',role:'img','aria-label':m.alt});art.innerHTML=m.svg;
  document.title=m.title;draw(h('article',{class:'moment'},h('header',{},h('p',{class:'soft'},m.when),h('h1',{tabindex:-1},m.title),h('p',{class:'lead'},m.line)),art,m.parts.map(p=>h('section',{},h('h2',{},p.head),p.text.map(t=>h('p',{},t)))),h('section',{},h('h2',{},m.people_head),h('div',{class:'four'},m.people.map(p=>h('div',{},h('h3',{},p.name),h('p',{},p.did))))),h('blockquote',{},m.open),h('p',{class:'soft'},'Where this comes from: ',m.sources.map((s,i)=>[i?', ':'',ext(s[0],s[1])])),h('div',{class:'ctl'},btn('See the molecule',()=>go('learn/'+m.lesson),'go'),link('Back','#/'))))}
async function pageTry(id){const ok=still(),x=await extra();if(!ok())return;const all=x.moments.filter(m=>m.mood==='bright'),m=all.find(m=>m.id===id)||(all.length===1?all[0]:null);
  if(!m)return draw(title('Try it'),h('div',{class:'tiles'},all.map(m=>h('a',{href:'#/try/'+m.id,class:'tile'},h('span',{class:'ico'},m.icon),h('b',{},m.title)))));
  SITE.mood('bright');document.title=m.title;const box=h('section',{class:'card hero trybox'});let guess=0;
  const num=(label,go)=>{const i=h('input',{type:'text',inputmode:'numeric','aria-label':label,autocomplete:'off'}),n=h('p',{class:'soft','aria-live':'polite'});return h('form',{class:'num',onsubmit:e=>{e.preventDefault();const v=parseInt(i.value,10);if(!(v>0&&v<1000)){n.textContent='Type a number first.';return}go(v)}},i,h('button',{class:'go'},'That is my number'),n)};
  const ask=()=>{box.replaceChildren(h('div',{class:'big','aria-hidden':true},m.icon),h('h2',{tabindex:-1},m.ask),h('p',{},m.hint),num('Your guess',v=>{guess=v;doit()}))};
  const doit=()=>{box.replaceChildren(h('h2',{tabindex:-1},'Now do it'),h('p',{class:'soft'},'You need: '+m.need),h('ol',{class:'three'},m.steps.map(t=>h('li',{},t))),h('p',{},h('b',{},m.count)),num('What you counted',show));box.querySelector('h2').focus()};
  const show=v=>{const d=Math.abs(v-guess);box.replaceChildren(h('h2',{tabindex:-1},`You guessed ${guess}. You counted ${v}.`),h('p',{class:'lead'},d<=3?'That was close.':v>guess?`${v-guess} more than you expected. Most people are surprised too.`:'Fewer than you expected. Try again with smaller drops and a dry, clean coin.'),h('p',{},m.why),h('p',{},h('b',{},'Next: '),m.next),h('div',{class:'ctl mid'},btn('Why water does this',()=>go('learn/'+m.lesson),'go'),btn('Again',ask)),h('p',{class:'soft'},ext(m.source[0],m.source[1])));box.querySelector('h2').focus()};
  ask();draw(title(m.title),box,m.photo&&x.pics.find(p=>p.src&&p.f.startsWith(m.photo))?h('div',{class:'card'},photo(x.pics.find(p=>p.f.startsWith(m.photo))),h('p',{},x.pics.find(p=>p.f.startsWith(m.photo)).say)):null)}
async function pageWords(){const ok=still(),x=await extra();if(!ok())return;
  const inp=h('input',{type:'search',placeholder:'Type part of a word','aria-label':'Filter the words'}),list=h('dl',{class:'words'}),n=h('p',{class:'soft','aria-live':'polite'});
  const show=()=>{const s=inp.value.trim().toLowerCase(),r=x.words.filter(w=>!s||[w[0],...w[2]].some(t=>t.toLowerCase().includes(s)));n.textContent=plural(r.length,'word');list.replaceChildren(...r.map(w=>h('div',{},h('dt',{},w[0]),h('dd',{},w[1]+' ',link(ALL[w[3]].n,'#/learn/'+w[3])))))};inp.oninput=show;show();draw(title('Words'),inp,n,list)}
const storyCard=s=>h('details',{class:'card story'},h('summary',{},h('b',{},s[0]),h('span',{class:'soft'},' '+[s[1],s[2]].filter(Boolean).join(', '))),h('p',{},s[3]),h('p',{class:'soft'},ext('Where this comes from',s[4]),' · ',ALL[s[5]].f?link(ALL[s[5]].n,'#/learn/'+s[5]):ALL[s[5]].n));
async function pageStories(){const ok=still(),x=await extra();if(ok())draw(title('Stories','Short and true. None of this is on a test.'),x.stories.map(storyCard))}
const MODELS=[['water.sdf','Water','Two small hydrogens on one oxygen. Look at the bend: it is why water has a slightly negative side and a slightly positive side.'],['glucose.sdf','Glucose','A ring of six atoms. Living things take it apart for energy and link many of them into starch.'],['atp.sdf','ATP','Find the tail of three phosphate groups. Breaking off the last one is how cells pay for work.'],['palmitic.sdf','A saturated fatty acid','One long straight chain. Straight chains pack closely, so these fats are often solid.'],['oleic.sdf','An unsaturated fatty acid','The same kind of chain with one double bond, which can put a kink in it.'],['cholesterol.sdf','Cholesterol','Four rings joined together. It sits between the lipids of your cell membranes.'],['1BNA.pdb','DNA','A short piece of the double helix. Follow one strand and see how the other runs beside it.'],['1LYZ.pdb','Lysozyme','An enzyme from egg white. The long groove in its side is the active site.'],['1A3N.pdb','Haemoglobin','Four protein chains. Each one holds a flat haem group, and that is where oxygen sits.'],['3I40.pdb','Insulin','A very small protein made of two short chains. It tells cells to take in glucose.']];
async function pageGallery(kind,a,b){const ok=still();
  if(kind==='m'&&MODELS[a]){const[file,name,text]=MODELS[a],v=SEE.make({kind:'model',file,title:name});draw(title(name),h('section',{class:'card'},h('p',{},text),v.el),h('p',{class:'quiet'},link('All pictures','#/gallery')));P.enter=v.enter;return}
  if(kind==='s'&&ALL[a]?.f){await extra();const d=await get(ALL[a].f);if(!ok())return;const s=d.lessons[a].see[+b||0],v=picture(s);draw(h('section',{class:'card'},v.el),h('p',{class:'quiet'},link('The whole lesson','#/learn/'+a+'/0'),' · ',link('All pictures','#/gallery')));v.ready?.();P.enter=v.enter;P.key=v.key;return}
  const x=await extra();if(!ok())return;
  draw(title('Gallery'),x.see.length?[h('h2',{},'Pictures that move'),h('div',{class:'tiles'},x.see.map(s=>h('a',{href:`#/gallery/s/${s[2]}/${s[3]}`,class:'tile'},h('span',{class:'ico','aria-hidden':true},ALL[s[2]].i),h('b',{},s[0]),h('span',{class:'soft'},ALL[s[2]].n))))]:null,h('h2',{},'Things to play with'),h('div',{class:'tiles'},[...new Map(Object.values(x.look).flat().map(v=>[v[0],v])).values()].map(([f,n])=>h('a',{href:f,class:'tile'},h('span',{class:'ico','aria-hidden':true},'🎛️'),h('b',{},n)))),h('h2',{},'Molecules to turn'),h('div',{class:'tiles'},MODELS.map((m,i)=>h('a',{href:'#/gallery/m/'+i,class:'tile'},h('span',{class:'ico','aria-hidden':true},'🧊'),h('b',{},m[1])))))}
async function pageSheet(id){const ok=still();if(!id||!IX.sheets.some(s=>s[0]===id)){draw(title('One-page sheets'),IX.sheets.length?h('div',{class:'tiles'},IX.sheets.map(s=>h('a',{href:'#/sheet/'+s[0],class:'tile'},h('span',{class:'ico','aria-hidden':true},s[2]),h('b',{},s[1])))):h('p',{},'A sheet appears here when its chapter is complete.'));return}
  await extra();const d=await get(id);if(!ok())return;draw(title(d.title),h('p',{class:'noprint'},btn('Print',()=>print(),'pick')),h('div',{class:'sheet'},d.sheet.map(b=>h('section',{class:'card'},h('h2',{},b.head),h('ul',{},b.lines.map(l=>h('li',{},bold(l))))))))}
function pagePlan(){
  const p=S.plan||{date:'',days:[1,2,3,4,5]},put=h('div',{'aria-live':'polite'}),d=h('input',{type:'date',id:'pd',value:p.date,min:new Date((today()+1)*864e5).toISOString().slice(0,10)});
  const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((n,i)=>h('label',{class:'day'},h('input',{type:'checkbox',value:i,checked:p.days.includes(i)}),h('span',{},n)));
  const show=()=>{const x=plan();if(!x){put.replaceChildren(h('p',{class:'soft'},d.value&&dayOf(new Date(d.value+'T12:00'))<=today()?'That day has passed. Pick a new one whenever you like.':'Pick a day and at least one weekday.'));return}
    const near=x.rows.slice(0,7);put.replaceChildren(h('section',{class:'card'},h('h2',{},'The next few days'),x.rows.length?h('ul',{class:'days'},near.map(r=>h('li',{},h('b',{},r.d===today()?'Today':fmt(r.d)),h('span',{},r.l.length?r.l.map((l,k)=>[k?', ':'',link(ALL[l].n,'#/learn/'+l)]):r.d===today()&&x.did.length?'Done for today':'A short review')))):h('p',{},'No study day falls before that date. Add a weekday.'),
      h('p',{class:'soft'},x.minutes>25?`That is about ${x.minutes} minutes a day. One more weekday, or School only, makes it lighter.`:'The last days are kept for review. If a day goes by without study, the plan simply shares the ideas out again.'),h('p',{class:'soft'},'Only ideas that are ready are in the plan.')))};
  const set=()=>{const dd=days.map(x=>x.firstChild).filter(c=>c.checked).map(c=>+c.value);S.plan=d.value?{date:d.value,days:dd}:null;save();show()};
  d.onchange=set;days.forEach(x=>x.firstChild.onchange=set);
  draw(title('Plan','Pick a day to be ready by. The site gives you a small piece each day.'),h('section',{class:'card'},h('label',{for:'pd'},h('b',{},'Ready by')),d,h('fieldset',{},h('legend',{},'Days I can study'),h('div',{class:'week'},days)),h('div',{class:'row'},schoolOnly(show),S.plan?btn('Remove the plan',()=>{S.plan=null;save();route()}):null)),put);show()}
async function pageSearch(){
  const ok=still(),x=await extra();if(!ok())return;const inp=h('input',{type:'search',placeholder:'Try: enzyme','aria-label':'Search the site'}),out=h('div',{class:'found'}),n=h('p',{class:'soft','aria-live':'polite'});
  const show=()=>{const q=inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean),hit=(...t)=>{t=t.join(' ').toLowerCase();return q.every(w=>t.includes(w))};if(!q.length){out.replaceChildren();n.textContent='';return}
    const l=ORDER.filter(i=>hit(ALL[i].n,ALL[i].o||'')).sort((a,b)=>hit(ALL[b].n)-hit(ALL[a].n)||!!ALL[b].f-!!ALL[a].f).slice(0,12),w=x.words.filter(w=>hit(w[0],...w[2],w[1])).sort((a,b)=>hit(b[0])-hit(a[0])).slice(0,12),s=x.stories.filter(s=>hit(s[0],s[1]||'',s[3])).slice(0,8);
    n.textContent=l.length+w.length+s.length?'':'Nothing found. Try a shorter word.';
    out.replaceChildren(...[l.length&&h('section',{},h('h2',{},'Ideas'),h('ul',{class:'list'},l.map(i=>h('li',{},link((ALL[i].i||'')+' '+ALL[i].n,'#/learn/'+i),' ',tag(tier(i)),ready(i)?'':h('span',{class:'soft'},' not ready yet'))))),w.length&&h('section',{},h('h2',{},'Words'),h('dl',{class:'words'},w.map(w=>h('div',{},h('dt',{},w[0]),h('dd',{},w[1]+' ',link(ALL[w[3]].n,'#/learn/'+w[3])))))),s.length&&h('section',{},h('h2',{},'Stories'),s.map(storyCard))].filter(Boolean))};
  let t;inp.oninput=()=>{clearTimeout(t);t=setTimeout(show,80)};draw(title('Search'),inp,n,out);setTimeout(()=>ok()&&inp.focus(),0)}
function pageSettings(){
  const d=SITE.get(),R=document.documentElement,msg=h('p',{'aria-live':'polite'}),set=o=>{SITE.put(o);SITE.paint();SITE.mood('calm');route()},one=(k,v,t,now)=>btn(t,()=>set({[k]:v}),now?'chosen':'',{'aria-pressed':String(now)}),dark=d.auto?'auto':SITE.night()?'dark':'light';
  const th=v=>btn({auto:'Same as my device',light:'Light',dark:'Dark'}[v],()=>{if(v==='auto')delete S.set.theme;else S.set.theme=v;save();set({auto:v==='auto',night:v==='dark'})},dark===v?'chosen':'',{'aria-pressed':String(dark===v)});
  const file=h('input',{type:'file',accept:'.json,application/json',hidden:true,id:'imp',onchange:async e=>{const f=e.target.files[0];if(!f)return;let n;try{n=fine(JSON.parse(await f.text()))}catch{msg.textContent='That file is not a progress file from this site. Nothing was changed.';e.target.value='';return}
    const old=S,had=Object.keys(old.done).length;S=n;setCourse(S.set.course);save();for(const k in kept)delete kept[k];if(S.set.theme)SITE.put({night:S.set.theme==='dark',auto:false});if(S.set.big)SITE.put({big:true});SITE.paint();share();
    msg.replaceChildren(`Loaded: ${plural(Object.keys(S.done).length,'idea')} done. `,had?btn('Undo',()=>{S=old;save();route()}):'');e.target.value=''}});
  const out=()=>{const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),download:`biology-progress-${new Date().toLocaleDateString('en-CA')}.json`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);msg.textContent='Saved to your downloads.'};
  draw(title('Settings'),h('section',{class:'card'},h('h2',{},'Colours'),h('div',{class:'ctl'},['auto','light','dark'].map(th)),h('h2',{},'Mood'),h('p',{class:'soft'},'Pages choose their own mood. You can keep one for all of them.'),h('div',{class:'ctl'},one('mood','','Let the page choose',!d.mood),SITE.MOODS.map(m=>one('mood',m,m[0].toUpperCase()+m.slice(1),d.mood===m))),h('h2',{},'Look'),h('div',{class:'ctl'},one('look','','Fresh',d.look!=='classic'),one('look','classic','Original',d.look==='classic')),h('h2',{},'Text and keys'),h('div',{class:'ctl'},btn(d.big?'Normal text':'Larger text',()=>{delete S.set.big;save();set({big:!d.big})}),btn(d.calm?'Allow motion':'No motion',()=>set({calm:!d.calm})),btn(d.nokeys?'Letter keys on':'Letter keys off',()=>set({nokeys:!d.nokeys})))),
    h('section',{class:'card'},h('h2',{},'Your progress'),h('p',{},'It lives only in this browser. Nothing is sent anywhere. Save a file to keep a copy or to move to another device.'),h('div',{class:'ctl'},btn('Save to a file',out,'pick'),btn('Load from a file',()=>file.click()),file),msg),h('p',{class:'quiet'},btn('Keys you can use',help)))}

/* ---------- keys ---------- */
const dlg=$('#help');dlg.addEventListener('close',()=>{dlg.className=''});
const toast=t=>{const e=h('p',{class:'toast',role:'status'},t);document.body.append(e);setTimeout(()=>e.remove(),1800)};
function help(){dlg.replaceChildren(h('h2',{id:'helpt'},'Keys'),h('dl',{class:'keys'},[['Enter or G','the main button, or the next step'],['← →','previous or next part of a lesson'],['1 to 5','choose an answer or a box'],['/','search'],['T  M  V  W','Today, Map, Practice, My mistakes'],['D  S','Open Duet, save this idea'],['Esc','close a word or this box'],['?','this list']].map(([k,t])=>h('div',{},h('dt',{},h('kbd',{},k)),h('dd',{},t)))),btn('Close',()=>dlg.close(),'pick'));dlg.showModal()}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')return hideWord();if(dlg.open||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
  const t=e.target,typing=t.matches('textarea,select,input:not([type=checkbox]):not([type=range])'),k=e.key;if(typing)return;
  let used=false;
  if(k==='?'){help();used=true}
  else if(k==='/'){go('search');used=true}
  else if(k==='Enter'){if(!t.matches('button,a,summary,input,[role=button]'))used=P.enter?.()}
  else if(k==='ArrowLeft'||k==='ArrowRight'){if(!t.matches('input')){const f=k==='ArrowLeft'?P.left:P.right;if(f){f();used=true}}}
  else if(/^[1-9]$/.test(k))used=P.key?.(k);
  else if(k.length===1&&!SITE.get().nokeys&&'tmvwdgs'.includes(k.toLowerCase())){used=true;const c=k.toLowerCase();if(c==='m')go('map');else if(c==='v')go('test');else if(c==='w')location.href=SITE.my('#mistakes');else if(c==='t')PG?document.querySelector('.n-today').click():go('');else if(c==='d')document.querySelector('.pill').click();else if(c==='g')used=P.enter?.();else{const l=location.hash.match(/^#\/learn\/([\w-]+)/)?.[1];if(l&&PG){PG.save(topic(l));toast(PG.state.t[topic(l)].f?'Saved':'Not saved any more')}}}
  if(used)e.preventDefault()});

const PAGES={'':pageToday,learn:pageLearn,map:pageMap,review:pageReview,test:pageTest,more:pageMore,words:pageWords,stories:pageStories,gallery:pageGallery,sheet:pageSheet,plan:pagePlan,search:pageSearch,settings:pageSettings,cases:pageCases,credits:pageCredits,moments:pageMoments,try:pageTry};
addEventListener('hashchange',route);
/* quick refreshers */
let rcWait=0;const rcMark=()=>{clearTimeout(rcWait);rcWait=setTimeout(()=>{const m=location.hash.match(/^#\/learn\/([\w-]+)/);if(m)Recap.mark(main,{concept:m[1]})},80)};
new MutationObserver(rcMark).observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});

addEventListener('storage',e=>{if(e.key==='bio1')read()});addEventListener('pageshow',e=>{if(e.persisted)location.reload()}); // another tab saved
let day=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&day!==today()){day=today();if(/^#?\/?$/.test(location.hash))route()}});
$('#site').replaceWith(SITE.bar('bio','Biology '+C.short,h('a',{class:'btn small',href:'#/settings','aria-label':'Comfort settings'},'Aa'),SITE.duet()));
// ?to= names the page when a link came from the other address with progress after the #
if(S.set.big&&SITE.get().big==null){SITE.put({big:true});SITE.paint()}
(async()=>{const to=new URLSearchParams(location.search).get('to');try{await PG?.ready}catch{}if(to&&/^[\w/-]+$/.test(to))history.replaceState(null,'',location.pathname+'#/'+to);await share().catch(()=>{});route()})();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
BIO.test={get S(){return S},get C(){return C},tier,plan,due,today,fine};
})();
