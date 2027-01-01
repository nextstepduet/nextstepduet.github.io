// Progress, the mistake book and "one thing now". The same file on both sites. Everything stays in this browser under "study1".
// Between the two sites it travels in the link itself, after the #, which is never sent to a server.
(()=>{
const KEY='study1',DAILY='https://hiduet.github.io/',LIB='https://nextstepduet.github.io/',lib=typeof UP!=='undefined',root=lib?UP:'',PEER=new URL(location.host===new URL(DAILY).host?LIB:DAILY).host;
const dayOf=(d=new Date())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),today=()=>dayOf(),iso=n=>new Date(n*864e5).toISOString().slice(0,10),dayNo=s=>Math.round(Date.parse(s+'T00:00Z')/864e5);
const when=n=>{const g=n-today();return g<=0?'ready now':g===1?'back tomorrow':'back on '+new Date(n*864e5).toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'})};
const GAP=[1,3,7,14],STATE=['not opened yet','seen','learning','I know this'],WHY={idea:'Didn’t get it',slip:'Slipped in the working',read:'Misread it',forgot:'Forgot it'};

/* ---------- the data: one small object, checked every time it comes in ---------- */
// t: topics {s:0-3 state, f:saved, d:last day, m:changed}   w: mistakes {t,n,q,c:chosen,x:times wrong,y:why,k:right in a row,due,m}   k 0-1 in the book, 2-3 left it and gets a quiet check, 4 finished
const FRESH=()=>({v:1,t:{},w:{},plan:null,set:{}}),ID=/^[a-z]{1,3}-[\w-]{1,60}$/,str=(x,n=300)=>typeof x==='string'?x.slice(0,n):'',int=(x,a,b)=>Number.isInteger(x)?Math.max(a,Math.min(b,x)):a,obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const fineQ=(q,deep=1)=>{q=obj(q);if(!str(q.q)||!Array.isArray(q.o)||q.o.length<2||q.o.length>8||!q.o.every(x=>typeof x==='string')||!Number.isInteger(q.a)||!(q.a>=0&&q.a<q.o.length))return null;const r={q:str(q.q,900),o:q.o.map(x=>str(x)),a:q.a,h:str(q.h,600),w:str(q.w,900)},v=deep&&q.v&&fineQ(q.v,0);if(v)r.v=v;return r};
const fine=o=>{const r=FRESH(),now=Date.now(),T=today(),ms=x=>int(x,0,now),day=x=>int(x,0,T+60);o=obj(o);if(o.v!==1)throw Error('not a progress file');
 for(const[k,x]of Object.entries(obj(o.t)).slice(0,2000))if(ID.test(k)&&x)r.t[k]={s:int(x.s,0,3),f:x.f?1:0,d:Math.min(T,day(x.d)),m:ms(x.m)};
 for(const[k,x]of Object.entries(obj(o.w)).slice(0,2000)){const q=/^[a-z0-9]{4,14}$/.test(k)&&x&&fineQ(x.q);if(q)r.w[k]={t:ID.test(x.t)?x.t:'',n:str(x.n,120),q,c:str(x.c),x:int(x.x,1,99),y:WHY[x.y]&&Object.hasOwn(WHY,x.y)?x.y:'',k:int(x.k,0,4),due:day(x.due),m:ms(x.m)}}
 r.plan=finePlan(o.plan);const s=obj(o.set),lst=x=>{x=obj(x);return{d:day(x.d),ids:(Array.isArray(x.ids)?x.ids:[]).filter(i=>typeof i==='string').slice(0,40).map(i=>i.slice(0,80))}};
 for(const k of['saved','snooze','start'])if(s[k])r.set[k]=day(s[k]);for(const k of['did','skip'])if(s[k])r.set[k]=lst(s[k]);return r};
const finePlan=p=>{p=obj(p);if(!Array.isArray(p.days))return null;const days=p.days.slice(0,14).map(x=>({d:/^\d{4}-\d\d-\d\d$/.test(x?.d)?x.d:'',topic:ID.test(x?.topic)?x.topic:'',kind:['fix','again','new'].includes(x?.kind)?x.kind:'fix',min:int(x?.min,5,20),why:str(x?.why,160)})).filter(x=>x.d&&x.topic);return days.length?{m:int(p.m,0,Date.now()),days}:null};
// The newest change wins, one topic and one mistake at a time, so joining two copies never empties either of them.
const newer=(a,b)=>{const r={...a};for(const k in b)if(!r[k]||b[k].m>r[k].m)r[k]=b[k];return r};
const merge=(a,b)=>{const r={v:1,t:newer(a.t,b.t),w:newer(a.w,b.w),plan:!a.plan||b.plan&&b.plan.m>a.plan.m?b.plan:a.plan,set:{}};for(const k of['saved','snooze'])if(a.set[k]||b.set[k])r.set[k]=Math.max(a.set[k]||0,b.set[k]||0);const st=[a.set.start,b.set.start].filter(Boolean);if(st.length)r.set.start=Math.min(...st);
 for(const k of['did','skip']){const x=a.set[k],y=b.set[k];if(x||y)r.set[k]=!y||x&&x.d>y.d?x:!x||y.d>x.d?y:{d:x.d,ids:[...new Set([...x.ids,...y.ids])]}}return r};
const read=()=>{try{const x=localStorage.getItem(KEY);return x?fine(JSON.parse(x)):FRESH()}catch{return FRESH()}};
let S=read(),saveOK=true,packet='',packing=0,stale=true;
const save=()=>{S=merge(read(),S);S.set.start??=today();try{localStorage.setItem(KEY,JSON.stringify(S));saveOK=true}catch{saveOK=false}stale=true;clearTimeout(packing);packing=setTimeout(pack,30)};
const stamp=(x,p)=>Object.assign(x,p,{m:Math.max(Date.now(),(x.m||0)+1)});
const keyOfQ=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36).padStart(6,'0')};

/* ---------- what an answer does ---------- */
const W=()=>Object.entries(S.w).map(([key,r])=>({key,...r})),inBook=(t)=>W().filter(r=>r.k<2&&(t==null||r.t===t)),topicOf=id=>S.t[id]||={s:0,f:0,d:0,m:0};
const touch=(id,s,practised)=>{if(!ID.test(id||''))return;const x=topicOf(id);stamp(x,{s,...(practised?{d:today()}:{})})};
const wrongAgain=r=>stamp(r,{k:0,due:today()+1,x:r.x+1}),rightAgain=r=>{const k=Math.min(4,r.k+1);stamp(r,{k,due:k<4?today()+GAP[k]:0})};
const settle=id=>{const x=S.t[id];if(x&&x.s===2&&!inBook(id).length&&W().some(r=>r.t===id&&r.k>=2))touch(id,3,1)};
function answer({topic='',name='',q,c='',ok}){q=fineQ(q);if(!q)return;const key=keyOfQ(q.q),r=S.w[key],t=ID.test(topic)?topic:r?.t||'';
 if(!ok)S.w[key]=r?Object.assign(wrongAgain(r),{c:str(c)}):{t,n:str(name,120),q,c:str(c),x:1,y:'',k:0,due:today()+1,m:Date.now()};
 else if(r&&r.k<4&&r.due<=today())rightAgain(r);
 if(t){const s=topicOf(t).s;touch(t,ok?Math.max(2,s):2,1);settle(t)}save()}
function review(key,ok){const r=S.w[key];if(!r)return;ok?r.due<=today()&&rightAgain(r):wrongAgain(r);if(r.t){touch(r.t,ok?Math.max(2,topicOf(r.t).s):2,1);settle(r.t)}save()}
const didToday=()=>S.set.did?.d===today()?S.set.did.ids:[],did=id=>{S.set.did={d:today(),ids:[...new Set([...didToday(),id])]};save()};
function finish({topic,good,total}){if(topic&&total&&good/total>=.8&&!inBook(topic).length)touch(topic,3,1);did(topic||'page');save()}
const hear=e=>{if(e.end)finish(e);else answer(e)};

/* ---------- from site to site, in the link ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const through=async(u,T)=>{const r=new Blob([u]).stream().pipeThrough(T).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>4e6)throw Error('too big');L.push(value)}return new Uint8Array(await new Blob(L).arrayBuffer())};
async function pack(){stale=false;if(!Object.keys(S.t).length&&!Object.keys(S.w).length&&!S.plan){packet='';return}const mine=W().sort((a,b)=>(a.k>=2)-(b.k>=2)||b.m-a.m);let n=mine.length;try{for(;;){const keep=new Set(mine.slice(0,n).map(r=>r.key)),u=new TextEncoder().encode(JSON.stringify({...S,w:Object.fromEntries(Object.entries(S.w).filter(([k])=>keep.has(k)))}));const p=typeof CompressionStream==='undefined'?'0'+b64(u):'1'+b64(await through(u,new CompressionStream('deflate-raw')));if(p.length<48e3||!n){if(!stale)packet=p;return}n=Math.floor(n*.7)}}catch{packet=''}}
const unpack=async p=>{const u=un64(p.slice(1));return fine(JSON.parse(new TextDecoder().decode(p[0]==='1'?await through(u,new DecompressionStream('deflate-raw')):u)))};
// Clicked before the small packet was ready? Then the plain one goes, so nothing is left behind.
const ready=()=>{if(!stale&&packet)return packet;if(!Object.keys(S.t).length&&!Object.keys(S.w).length&&!S.plan)return'';const p='0'+b64(new TextEncoder().encode(JSON.stringify(S)));return p.length<4e5?p:packet};
const carry=e=>{const a=e.target.closest?.('a[href]');if(!a||a.host!==PEER||e.type==='auxclick'&&e.button!==1||/^#(?!nook=)./.test(a.hash))return;const p=ready();if(!p)return;const was=a.href;a.href=was+(a.hash?'&':'#')+'p='+p;setTimeout(()=>{a.href=was},0)};
addEventListener('click',carry,true);addEventListener('auxclick',carry,true);

window.PROGRESS={answer,finish,touch(id,s){touch(id,s);save()},save(id){const x=topicOf(id);stamp(x,{f:x.f?0:1});save()},get state(){return S},has:q=>!!S.w[keyOfQ(str(q.q,900))],fine,merge,pack:async()=>{await pack();return packet},unpack};
// A page that uses only the data part (biology) also takes in progress that came with the link.
if(typeof mk!=='function'){const m=(location.hash||'').match(/^#(?:nook=(chan_\w{10,40}))?&?(?:p=([\w-]+))?$/);if(m&&(m[1]||m[2]))history.replaceState(null,'',location.pathname+location.search);if(m?.[1])try{localStorage.setItem('daily',JSON.stringify({...JSON.parse(localStorage.getItem('daily')||'{}'),nook:m[1]}))}catch{}
 PROGRESS.ready=(async()=>{if(m?.[2])try{S=merge(S,await unpack(m[2]));save()}catch{}await pack()})();addEventListener('storage',e=>{if(e.key===KEY){S=merge(S,read());pack()}});return}

/* ---------- small pieces ---------- */
const load=(f,g)=>load[f]??=new Promise((ok,no)=>document.head.append(mk('script',{src:root+f,onload:()=>ok(g()),onerror:()=>{delete load[f];no(Error(f))}})));
let TP=[],BY={};const topics=()=>load('topics.js',()=>{TP=TOPICS.map(([id,i,n,g,p,lab,f])=>({id,i,n,g,p,lab,f}));BY=Object.fromEntries(TP.map(x=>[x.id,x]))}),bank=()=>load('bank.js',()=>BANK);
const st=id=>S.t[id]?.s||0,cls=id=>'pc s'+st(id)+(S.t[id]?.f?' fav':''),say2=id=>STATE[st(id)]+(S.t[id]?.f?', saved':''),nm=(id,n)=>BY[id]?`${BY[id].i} ${BY[id].n}`:n||'Mixed questions',plain=(id,n)=>BY[id]?.n||n||'Mixed questions';
const file=id=>BY[id]?.f||(lib?UP:LIB)+id[0]+'/'+id.slice(2)+'.html',my=h=>root+'my.html#'+h,times=n=>n===1?'once':n===2?'twice':n+' times',A2=(t,href,c='')=>mk('a',{href,className:c,textContent:t}),sum=L=>L.reduce((a,r)=>a+r.x,0);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Ask Duet: one tap copies the words and opens Duet. The words can be read first, and the last line of the talk can be pasted back here.
const LINE=(t,k)=>`STUDY-RESULT v1 | ${t||'-'} | ${k||'-'} |`;
const words=(t,name,r)=>`${r?`This question went wrong for me, from “${plain(t,name)}”: “${r.q.q}” The choices: ${r.q.o.join('; ')}. I picked “${r.c}”.${r.y?` What happened: ${({idea:'I did not get the idea',slip:'I slipped in the working',read:'I misread the question',forgot:'I forgot it'})[r.y]}.`:' I am not sure where I got stuck.'}`:`I am working on “${plain(t,name)}”. I am not sure yet where I get stuck. Find out with one small question.`}
Give me hints only, one at a time, not the answer. When I get it, give me one similar question to test me.
When we stop, end with this one line in a code block, with your choice of got-it, almost or not-yet and how many I got right, so I can paste it into my page:
${LINE(t,r?.key)} (got-it, almost or not-yet) | (right) of (asked)`;
const RESULT=/STUDY-RESULT v1\s*\|\s*([\w-]+)\s*\|\s*([\w-]+)\s*\|\s*\(?(got-it|almost|not-yet)\)?\s*(?=\||$)/gim;
function fromDuet(text){let n=0,names=[];for(const[,t,k,res]of text.matchAll(RESULT)){const R=res.toLowerCase(),ok=R==='got-it',L=S.w[k]?.k<2?[S.w[k]]:ID.test(t)?inBook(t).map(r=>S.w[r.key]):[];if(!L.length&&!(BY[t]||S.t[t]))continue;n++;
  // Talking it through is one step. The step out of the book is still taken alone, on another day.
  for(const r of L)ok?stamp(r,{k:1,due:Math.max(r.k===1?r.due:0,today()+GAP[1])}):stamp(r,{k:0,due:today()+1});const id=ID.test(t)?t:L[0]?.t;if(id){touch(id,Math.max(2,st(id)),1);names.push(plain(id))}did(id||'duet')}
 if(n)save();return n?`Added: ${[...new Set(names)].join(', ')||'your question'}. It comes back for a short check.`:'No result line found there. It starts with STUDY-RESULT and is the last thing Duet writes.'}
function pasteBox(){const s=status(),t=mk('textarea',{rows:2,ariaLabel:'The last line from Duet',placeholder:'STUDY-RESULT v1 | …'});return mk('div',{className:'back2'},mk('p',{className:'note',textContent:'Back from Duet? Paste its last line here.'}),t,mk('div',{className:'row'},bt('Add it',()=>{if(!t.value.trim())return t.focus();s.textContent=fromDuet(t.value);if(s.textContent.startsWith('Added'))t.value=''}),s))}
function askDuet(text){const s=status(),q=mk('blockquote'),d=mk('details',{},mk('summary',{textContent:'See the words it copies'}),q),b=mk('div'),fill=()=>q.textContent=PRE+text();d.ontoggle=fill;
 return mk('div',{className:'askd'},mk('div',{className:'row'},bt('Ask Duet about this',()=>{fill();toDuet(text(),s);if(!b.firstChild)b.append(pasteBox())}),s),d,b)}
const chips=key=>{const r=S.w[key],c=mk('div',{className:'chips',role:'group',ariaLabel:'What happened? You can skip this.'});c.append(...Object.entries(WHY).map(([y,n])=>{const b=bt(n,()=>{stamp(S.w[key],{y:S.w[key].y===y?'':y});save();[...c.children].forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.y===S.w[key].y)))});b.dataset.y=y;b.setAttribute('aria-pressed',String(r.y===y));return b}));return mk('div',{className:'whyc'},mk('p',{className:'note',textContent:'What happened? Tap one, or skip it.'}),c)};

/* ---------- the one thing to do now ---------- */
const NEWDAY=()=>{if(lib)return null;if(typeof P==='undefined'||!P)return null;const h=P.d<NOW.day||at().min>=PM?'pm':'am',id=P.d+'-'+h,l=P[h].lesson;return M.done[id]?null:{kind:'here',id,t:(l.more||'').replace(/^(\w)\/(.+)\.html$/,'$1-$2'),name:l.title,icon:sub(l.subject).split(' ')[0],why:'It is today’s new lesson, and nothing older needs you first.'}};
function ideas(){const T=today(),L=[],open=inBook(),due=open.filter(r=>r.due<=T),by={},push=x=>{if(!L.some(y=>y.t&&y.t===x.t))L.push(x)};due.forEach(r=>(by[r.t]??=[]).push(r));
 const G=Object.entries(by).map(([t,R])=>({t,R,x:sum(open.filter(r=>r.t===t)),school:BY[t]?.p>0})).sort((a,b)=>b.school-a.school||b.x-a.x),again=g=>push({kind:'again',t:g.t,name:g.R[0].n,why:`It went wrong ${times(g.x)} lately${g.school?', and it is on your path for school':''}.`});
 G.filter(g=>g.school).forEach(again);
 const p=S.plan?.days.find(x=>x.d===iso(T)&&!didToday().includes(x.topic));if(p&&BY[p.topic])push({kind:p.kind,t:p.topic,min:p.min,why:p.why||'It is today’s piece of your week.'});
 G.filter(g=>!g.school).forEach(again);
 W().filter(r=>r.k>=2&&r.k<4&&r.due<=T).sort((a,b)=>a.due-b.due).forEach(r=>push({kind:'keep',t:r.t,name:r.n,why:'You fixed this a while ago. A quick look now makes it stay.'}));
 TP.filter(x=>st(x.id)>=2&&S.t[x.id].d&&S.t[x.id].d<=T-14&&!open.some(r=>r.t===x.id)).sort((a,b)=>(b.p>0)-(a.p>0)||S.t[a.id].d-S.t[b.id].d).slice(0,3).forEach(x=>push({kind:'keep',t:x.id,why:'It has been two weeks. A quick look now makes it stay.'}));
 const n=NEWDAY();if(n)push(n);
 TP.filter(x=>x.p&&st(x.id)<2).sort((a,b)=>a.p-b.p).slice(0,4).forEach(x=>push({kind:'new',t:x.id,why:'It is new, and it is next on your path.'}));
 if(L.length<2)TP.filter(x=>!st(x.id)).slice(0,3).forEach(x=>push({kind:'new',t:x.id,why:'It is new, and nothing older needs you first.'}));
 return L}
const idOf=x=>x.kind+':'+(x.t||x.id||''),pickNow=()=>{const L=ideas();let sk=S.set.skip?.d===today()?S.set.skip.ids:[];let R=L.filter(x=>!sk.includes(idOf(x)));if(!R.length&&L.length){S.set.skip={d:today(),ids:[]};R=L;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}return[R[0],L.length]};
const MIN={again:10,fix:10,keep:10,new:12,here:12};
const start=x=>{if(x.kind==='here'){const l=[...document.querySelectorAll('.les')].find(e=>!e.closest('#my')&&e.querySelector('.opts')),b=l?.querySelector('.opts button');l?.scrollIntoView({block:'start',behavior:M.calm?'auto':'smooth'});b?.focus({preventScroll:true})}else if(x.kind==='new'){const a=A2('',lib?file(x.t):pass(file(x.t)));document.body.append(a);a.click();a.remove()}else location.href=my(x.kind+'/'+(x.t||'-'))};
const nowCard=(...a)=>{const c=nowCard0(...a),g=BY[pickNow()[0]?.t]?.g;if(g)c.dataset.subject=SITE.subject(g);return c};
function nowCard0(redraw,all){const[x,n]=pickNow(),done=didToday().length;if(!x)return mk('section',{className:'pnow'},mk('h2',{textContent:'Nothing is waiting'}),mk('p',{textContent:'Pick any square, or enjoy the day.'}));
 const go=bt('Start',()=>start(x),'main big'),other=n>1?bt('Something else',()=>{const ids=S.set.skip?.d===today()?S.set.skip.ids:[];S.set.skip={d:today(),ids:[...ids,idOf(x)]};save();redraw('other')}):'';
 if(done&&!all)return mk('section',{className:'pnow prest'},mk('div',{},mk('h2',{textContent:'🌿 That is enough for today'}),mk('p',{className:'note',textContent:'You can stop here. What you did is kept.'})),mk('div',{className:'row'},bt('One more small thing',()=>redraw('more'),'plain')));
 return mk('section',{className:'pnow'},mk('div',{},mk('p',{className:'k',textContent:`Do this now · about ${x.min||MIN[x.kind]} minutes`}),mk('h2',{textContent:x.icon?`${x.icon} ${x.name}`:nm(x.t,x.name)}),mk('p',{className:'why',textContent:'Why this: '+x.why[0].toLowerCase()+x.why.slice(1)})),mk('div',{className:'row'},go,other),
  x.t&&x.kind!=='here'?askDuet(()=>words(x.t,x.name,inBook(x.t).sort((a,b)=>b.x-a.x)[0])):'')}

// 2, 5 or 10 minutes: one engine for every subject, on the library's address
const have=()=>{const u=o=>SITE.url('lib','bio/quick.html?s=all'+(lib?'':'&from=day')+o),a=(t,o)=>mk('a',{href:u(o),textContent:t});return mk('section',{className:'have',ariaLabel:'Practice'},mk('b',{textContent:'I have…'}),[2,5,10].map(m=>mk('a',{className:'t',href:u('&min='+m)},mk('b',{textContent:m}),' min')),mk('span',{className:'o'},a('🃏 Cards','&view=cards'),a('▶️ Slides','&view=slides'),a('✏️ Test','&view=test')))};

/* ---------- the squares ---------- */
const GR=()=>[...new Set(TP.map(x=>x.g))];
const arrows=(box,sel)=>box.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||e.metaKey||e.ctrlKey||e.altKey)return;const L=[...box.querySelectorAll(sel)],i=L.indexOf(document.activeElement);if(i<0)return;e.preventDefault();e.stopPropagation();const n=L[(i+d+L.length)%L.length];L.forEach(x=>x.tabIndex=-1);n.tabIndex=0;n.focus()});
const tabs=(g,pick)=>{const b=mk('div',{className:'ptabs',role:'group',ariaLabel:'Subjects'},GR().map(n=>{const k=bt(sub(n),()=>pick(n));k.dataset.subject=SITE.subject(n);k.title=n;k.setAttribute('aria-label',n);k.setAttribute('aria-pressed',String(n===g));k.tabIndex=n===g?0:-1;return k}));arrows(b,'button');return b};
const squaresIn=(g,...k)=>{const b=mk('div',{className:'pcs',role:'group',ariaLabel:g+' topics'},...k);b.dataset.subject=SITE.subject(g);return b};
function squares(g,now){const b=squaresIn(g,TP.filter(x=>x.g===g).map((x,i)=>{const a=A2('',lib?file(x.id):pass(file(x.id)),cls(x.id)+(now===x.id?' next':''));a.title=x.n+': '+say2(x.id);a.setAttribute('aria-label',a.title);a.tabIndex=i?-1:0;return a}));arrows(b,'a');return b}
function strip(){const box=document.getElementById('my');if(!box)return;let g,all=0;
 const draw=(why)=>{if(why==='more')all=1;const[x]=pickNow();g??=BY[x?.t]?.g||GR()[0];const T=today(),nud=S.set.start&&T-Math.max(S.set.saved||0,S.set.snooze||0,S.set.start)>=7,cur=TP.filter(y=>y.g===g).length?g:GR()[0];
  const s=status();box.replaceChildren(nowCard(draw,all),have(),mk('div',{className:'pbar'},tabs(cur,n=>{g=n;draw('tab')}),squares(cur,x?.t),mk('p',{className:'plinks'},A2('My map',my('map')),A2('My mistakes',my('mistakes')))),
   nud?mk('p',{className:'nudge'},'Once a week it is good to keep a copy of your progress. ',bt('Save a copy',()=>{saveCopy();s.textContent='Saved to your downloads.';setTimeout(draw,2500)},'plain'),bt('Not now',()=>{S.set.snooze=T;save();draw()},'plain'),s):'',saveOK?'':mk('p',{className:'note',textContent:'This browser is not keeping progress right now (a private window?). You can still learn.'}));
  {const c=box.querySelector('.pcs'),n=c?.querySelector('.next');if(n)c.scrollLeft=n.offsetLeft-c.offsetLeft-c.clientWidth/2}if(why==='tab')box.querySelector('.ptabs [aria-pressed=true]')?.focus();else if(why)box.querySelector('.pnow button')?.focus({preventScroll:true})};draw();box.dataset.on=1;strip.draw=draw}

/* ---------- on a topic page: where I am with it ---------- */
function mark(){const box=document.getElementById('mark');if(!box)return;const id=PAGE.id,s=status(),draw=()=>{const k=st(id)===3,f=!!S.t[id]?.f,a=bt('I know this',()=>{touch(id,k?2:3,1);save();draw();box.querySelector('button').focus()}),b=bt(f?'Saved':'Save',()=>{PROGRESS.save(id);draw();box.querySelectorAll('button')[1].focus()});a.setAttribute('aria-pressed',String(k));b.setAttribute('aria-pressed',String(f));
  box.replaceChildren(mk('span',{className:'pme'},mk('i',{className:cls(id),ariaHidden:'true'}),mk('span',{textContent:k?'You know this':say2(id).split(',')[0]})),a,b,A2('My map',my('map')))};
 draw();mark.draw=draw;const c=document.querySelector('.les');c?.append(askDuet(()=>words(id,PAGE.n,inBook(id).sort((a,b)=>b.x-a.x)[0])));
 if(!st(id)){let t=setTimeout(()=>{if(!st(id)){touch(id,1);save();draw()}},8000);addEventListener('pagehide',()=>clearTimeout(t))}}

/* ---------- my.html: map, mistakes, a short session, a copy ---------- */
const out=mk('div',{id:'mine'}),TABS=[['map','My map'],['mistakes','My mistakes'],['copy','Keep a copy']];
const head=(on,...k)=>[mk('nav',{className:'chips ptop',ariaLabel:'My progress'},TABS.map(([h,n])=>{const a=A2(n,'#'+h,'btn');if(h===on)a.setAttribute('aria-current','page');return a})),...k],h1=(t,n)=>[mk('h1',{className:'hi',textContent:t,tabIndex:-1}),n?mk('p',{className:'note',textContent:n}):''];
function vMap(){let g=GR().find(n=>n===M.sub)||BY[pickNow()[0]?.t]?.g||GR()[0];const o=mk('div');
 const cell=x=>{const b=mk('button',{type:'button',className:'pn',onclick:()=>{const s=status(),re=()=>{const n=cell(x);b.replaceChildren(...n.childNodes)},K=st(x.id)===3,go=A2('Open it',lib?file(x.id):pass(file(x.id)),'btn main'),k=bt('I know this',()=>{const on=st(x.id)===3;touch(x.id,on?2:3,1);save();k.setAttribute('aria-pressed',String(!on));re();l.textContent=say2(x.id)}),f=bt('Save',()=>{PROGRESS.save(x.id);f.setAttribute('aria-pressed',String(!!S.t[x.id].f));re();l.textContent=say2(x.id)}),l=mk('p',{className:'note',role:'status',textContent:say2(x.id)});k.setAttribute('aria-pressed',String(K));f.setAttribute('aria-pressed',String(!!S.t[x.id]?.f));pop(b,mk('h3',{textContent:`${x.i} ${x.n}`}),l,mk('div',{className:'row'},go,k,f),askDuet(()=>words(x.id,x.n,inBook(x.id)[0])))}},mk('i',{className:cls(x.id),ariaHidden:'true'}),mk('span',{textContent:x.n}),mk('span',{className:'vh',textContent:': '+say2(x.id)}));return b};
 const draw=f=>{o.dataset.subject=SITE.subject(g);const fav=TP.filter(x=>S.t[x.id]?.f);o.replaceChildren(tabs(g,n=>{g=n;draw(1)}),mk('h2',{textContent:g}),(()=>{const b=mk('div',{className:'pgrid'},TP.filter(x=>x.g===g).map(cell));arrows(b,'button');return b})(),fav.length?mk('section',{className:'week'},mk('h2',{textContent:'★ Saved'}),mk('div',{className:'pgrid'},fav.map(cell))):'');if(f)o.querySelector('.ptabs [aria-pressed=true]').focus()};draw();
 return head('map',...h1('My map','Tap a square to open it, mark it or save it. Answering questions moves the squares too.'),mk('p',{className:'legend'},STATE.map((n,i)=>mk('span',{},mk('i',{className:'pc s'+i,ariaHidden:'true'}),n))),o)}
const weak=()=>{const G={};inBook().forEach(r=>(G[r.t||'']??=[]).push(r));return Object.entries(G).map(([t,R])=>({t,R,x:sum(R),m:Math.max(...R.map(r=>r.m))})).sort((a,b)=>b.x-a.x||(BY[b.t]?.p>0)-(BY[a.t]?.p>0)||b.m-a.m)};
function vMistakes(){const G=weak(),L=inBook().sort((a,b)=>a.due-b.due||b.x-a.x),gone=W().filter(r=>r.k>=2).sort((a,b)=>b.m-a.m);
 const row=r=>{const d=mk('details',{className:'study'},mk('summary',{},mk('span',{textContent:r.q.q}),mk('small',{className:'note',textContent:`${plain(r.t,r.n)} · ${r.k===1?'right once · ':''}${when(r.due)}`})));d.ontoggle=()=>{if(!d.open||d.dataset.on)return;d.dataset.on=1;const s=status();
   d.append(mk('p',{},mk('b',{textContent:'You chose: '}),r.c||'(not kept)'),mk('details',{},mk('summary',{textContent:'Show the answer'}),mk('p',{},mk('b',{textContent:r.q.o[r.q.a]+'. '}),r.q.w)),chips(r.key),mk('div',{className:'row'},A2('Try one like it',my('again/'+(r.t||'-')),'btn'),bt('Take it out',()=>{stamp(S.w[r.key],{k:4,due:0});save();vis()}),s),askDuet(()=>words(r.t,r.n,{key:r.key,...S.w[r.key]})))};return d};
 return head('mistakes',...h1(L.length?'My mistakes':'No mistakes here right now',L.length?'They land here by themselves and come back a few at a time. Right twice, on two different days, and one leaves.':'When an answer goes wrong anywhere on these pages, it lands here by itself. You never have to copy it.'),
  G.length?mk('section',{},mk('h2',{className:'where',textContent:G.length>1?'Start with these':'Start with this'}),mk('div',{className:'fix3'},G.slice(0,3).map(g=>mk('article',{className:'study'},mk('h3',{textContent:nm(g.t,g.R[0].n)}),mk('p',{className:'note',textContent:`Went wrong ${times(g.x)} lately${BY[g.t]?.p?' · on your path':''}`}),mk('div',{className:'row'},A2('5-minute fix',my('fix/'+(g.t||'-')),'btn main')),askDuet(()=>words(g.t,g.R[0].n,g.R.sort((a,b)=>b.x-a.x)[0])))))):'',
  L.length?mk('section',{className:'week mlist'},mk('h2',{textContent:'Each one'}),L.slice(0,12).map(row),L.length>12?mk('details',{},mk('summary',{textContent:'Show the rest'}),L.slice(12).map(row)):''):'',
  gone.length?mk('details',{className:'week'},mk('summary',{textContent:'🌱 Ones that left'}),mk('ul',{className:'list'},gone.slice(0,40).map(r=>mk('li',{},mk('p',{style:'padding:9px 0',textContent:r.q.q}))))):'')}
// Another question on the same idea: the ready-made twin first, then the closest one from the same topic.
const wordsOf=s=>new Set(s.toLowerCase().match(/[a-z]{4,}/g)||[]);
function twin(r,used){const me=wordsOf(r.q.q+' '+r.q.w),near=(BANK[r.t]?.q||[]).filter(q=>q.q!==r.q.q).map(q=>[[...wordsOf(q.q+' '+q.w)].filter(w=>me.has(w)).length,q]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).slice(0,4),L=[...(r.q.v?[r.q.v]:[]),...near].filter(q=>!used.has(q.q));if(!L.length)return r.q;return L[(r.k+Math.max(0,r.x-1))%L.length]}
function pickQs(kind,t){const T=today(),used=new Set,Q=[],add=(q,r,topic)=>{if(q&&!used.has(q.q)){used.add(q.q);Q.push({q,key:r?.key,t:topic,n:r?.n||'',same:r&&q.q===r.q.q})}},R=W().sort((a,b)=>b.x-a.x),max=kind==='fix'?3:6;
 const mine=R.filter(r=>r.t===t&&(kind==='fix'?r.k<2:kind==='keep'?r.k>=2&&r.k<4&&r.due<=T:r.k<2&&r.due<=T)).slice(0,max===3?2:4);(mine.length||kind!=='again'?mine:R.filter(r=>r.t===t&&r.k<2).slice(0,3)).forEach(r=>add(twin(r,used),r,r.t));
 const fill=m=>{const B=BANK[t]?.q||[],n=Math.max(1,B.length),off=T%n;for(let i=0;i<B.length&&Q.length<m;i++){const q=B[(i+off)%n];if(!S.w[keyOfQ(q.q)])add(q,null,t)}};if(!Q.length)fill(3);
 if(kind==='again')R.filter(r=>r.t!==t&&r.k<2&&r.due<=T).slice(0,5-Q.length).forEach(r=>add(twin(r,used),r,r.t));
 fill(kind==='fix'?3:5);return Q}
async function vRun(kind,t){if(t==='-')t='';await bank();const Q=pickQs(kind,t),name=plain(t,W().find(r=>r.t===t)?.n),box=mk('article',{className:'les prun'}),title=mk('p',{className:'sub',textContent:nm(t,name)});let i=0,left=0;const first=new Set;
 const body=(...k)=>{box.replaceChildren(title,...k);box.querySelector('[tabindex="-1"]')?.focus({preventScroll:true});scrollTo(0,0)};
 function show(){const x=Q[i];if(!x)return end();const s=mk('div',{role:'status'}),opts=mix(x.q.o.map((o,j)=>({o,ok:j===x.q.a}))),o=mk('div',{className:'opts'+(opts.length>3||opts.some(y=>y.o.length>24)?' long':'')});let tries=0;
  const key=()=>x.key||keyOfQ(x.q.q),rec=()=>({key:key(),...S.w[key()],q:x.q,c:x.c});
  o.append(...opts.map(y=>bt(y.o,e=>{const b=e.currentTarget;if(!tries){const was=S.w[x.key]?.k;x.c=y.o;if(x.key)review(x.key,y.ok);else answer({topic:x.t,name,q:x.q,c:y.o,ok:y.ok});if(x.key&&was<2&&S.w[x.key].k>=2)left++}
   if(y.ok){[...o.children].forEach(z=>z.disabled=true);b.className='yes';const nx=bt(i<Q.length-1?'Next question':'Finish',()=>{i++;show()},'main');s.replaceChildren(mk('div',{className:'say'},mk('p',{textContent:(tries?'Yes. ':'Yes, first try. ')+x.q.w})),mk('div',{className:'row'},nx),tries&&S.w[key()]?chips(key()):'',tries?askDuet(()=>words(x.t,name,rec())):'');nx.focus({preventScroll:true})}
   else{tries++;b.className='no';b.disabled=true;s.replaceChildren(mk('div',{className:'say',textContent:'Not that one. '+(x.q.h||'Read the question once more. Which word in it decides?')}),askDuet(()=>words(x.t,name,rec())));[...o.children].find(z=>!z.disabled)?.focus({preventScroll:true})}})));
  body(mk('p',{className:'note',style:'margin:8px 0 6px',textContent:`Question ${i+1} of ${Q.length}${x.key?x.same?' · one from before':' · the same idea as one from before':''}${x.t!==t?' · '+plain(x.t,x.n):''}`}),mk('div',{className:'q'},mk('p',{className:'t',tabIndex:-1,textContent:x.q.q}),o,s))}
 function end(){did(t||'mixed');body(mk('h1',{tabIndex:-1,textContent:'🌿 That is enough for today'}),mk('p',{textContent:(left?`${left===1?'One question has':left+' questions have'} left your mistakes. `:'')+'The rest comes back by itself, on the right day. You can stop here.'}),mk('div',{className:'row'},A2('Back to Today',lib?pass(DAILY):'index.html','btn main'),A2('My map',my('map'),'btn')))}
 if(!Q.length)return head('',...h1('Nothing to do here'),A2('My map','#map','btn'));
 if(kind==='fix'){const x=BY[t],s=BANK[t]?.s||[];box.append(title,mk('h1',{tabIndex:-1,textContent:'5-minute fix'}),s.length?mk('div',{},mk('p',{textContent:'Read this slowly, once.'}),mk('ul',{},s.map(y=>mk('li',{textContent:y})))):mk('p',{textContent:`${Q.length} short questions on one idea. A hint is there when you need it.`}),mk('div',{className:'row'},bt('Start the questions',show,'main big'),x?.lab?A2('See it move',root+'labs.html#'+x.lab):'',x?A2('The whole topic',lib?file(t):pass(file(t))):''));if(!lib)box.querySelectorAll('a[href^="labs.html"]').forEach(a=>a.href=LIB+a.getAttribute('href'))}
 else show();
 return[box]}
// The biology pages keep words and places in "bio1" on the library's address. One copy file holds both.
const bioRead=()=>{try{const o=JSON.parse(localStorage.getItem('bio1')||'null');return o&&o.v===1?o:null}catch{return null}},bioCopy=()=>{const bio=bioRead();return bio?{bio}:{}};
const bioBack=o=>{const n=obj(o.bio);if(n.v!==1)return;const c=bioRead()||{v:1},j=k=>({...obj(n[k]),...obj(c[k])});try{localStorage.setItem('bio1',JSON.stringify({...n,...c,done:j('done'),at:j('at'),cards:j('cards'),set:j('set')}))}catch{}};
const today10=()=>new Date().toLocaleDateString('en-CA');
function saveCopy(){S.set.saved=today();save();const a=mk('a',{href:URL.createObjectURL(new Blob([JSON.stringify({...S,app:'study-progress',made:today10(),...bioCopy()},null,1)],{type:'application/json'})),download:`study-progress-${today10()}.json`});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
const UNDO=KEY+'.undo',keepUndo=()=>{try{localStorage.setItem(UNDO,JSON.stringify(S))}catch{}};
function vCopy(){const s=status(),u=mk('span'),undo=()=>{let x;try{x=localStorage.getItem(UNDO)}catch{}u.replaceChildren(x?bt('Undo the last file',()=>{try{const o=fine(JSON.parse(x));localStorage.setItem(KEY,JSON.stringify(o));localStorage.removeItem(UNDO);S=o;pack()}catch{}vis()},'plain'):'')};
 const f=mk('input',{type:'file',accept:'.json,application/json',id:'cfile',className:'vh',onchange:async()=>{const x=f.files[0];if(!x)return;f.value='';try{if(x.size>4e6)throw 0;const o=JSON.parse(await x.text());keepUndo();
   if(o.type==='study-plan'){const p=finePlan({...o,m:Date.now()});if(!p)throw 0;S.plan=p;save();await vis();document.querySelector('#mine .note[role=status]')?.replaceChildren('Your week is in.')}
   else{const n=fine(o);S=merge(S,n);save();bioBack(o);await vis();document.querySelector('#mine .note[role=status]')?.replaceChildren('Your copy is back, joined with what was here.')}}catch{try{localStorage.removeItem(UNDO)}catch{}undo();s.textContent='That file is not a copy or a week plan from these pages. Nothing changed.'}}});undo();
 const T=iso(today()),P2=S.plan?.days.filter(x=>x.d>=T)||[];
 return head('copy',...h1('Keep a copy','Your progress lives only in this browser. Clearing the browser removes it, so keep a copy once a week.'),
  mk('section',{className:'les'},mk('h2',{textContent:'Your copy'}),mk('div',{className:'row'},bt('Save a copy',()=>{saveCopy();s.textContent='Saved to your downloads.'},'main big'),bt('Bring back a copy, or a week plan',()=>f.click()),f,u,s),mk('p',{className:'note',style:'margin-top:10px',textContent:'Bringing a copy back joins it with what is here. The newer of each wins.'})),
  P2.length?mk('section',{className:'week'},mk('h2',{textContent:'Your week'}),mk('ul',{className:'list'},P2.map(x=>mk('li',{},mk('a',{href:x.kind==='new'?(lib?file(x.topic):pass(file(x.topic))):my(x.kind+'/'+x.topic)},mk('time',{textContent:x.d===T?'Today':new Date(x.d+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}),mk('span',{textContent:`${nm(x.topic)}, about ${x.min} minutes`})))))):'',
  mk('section',{className:'week duet'},mk('h2',{textContent:'From Duet'}),pasteBox()),
  mk('details',{className:'week'},mk('summary',{textContent:'How the two sites stay together'}),mk('p',{textContent:'When you go from one site to the other with a button here, your progress travels inside the link, in the part after #. That part is never sent to a server. If you open the other site from a bookmark, it catches up the next time you use a button. On another device, use a copy.'})))}
let turn=0;async function vis(){const me=++turn,[v,...a]=location.hash.slice(1).split('/'),t=ID.test(a[0]||'')?a[0]:'-';try{await topics();const k=['again','fix','keep'].includes(v)?await vRun(v,t):v==='mistakes'?vMistakes():v==='copy'?vCopy():vMap();if(me!==turn)return;out.replaceChildren(...k.filter(Boolean));if(vis.moved)(out.querySelector('.prun [tabindex="-1"]')||out.querySelector('h1'))?.focus({preventScroll:true});vis.moved=1;scrollTo(0,0)}catch(e){console.error(e);if(me===turn)out.replaceChildren(mk('h1',{textContent:'This page did not open'}),mk('p',{textContent:'Your progress is safe. Reload the page once.'}))}}

/* ---------- start ---------- */
const page=lib?PAGE.type:SHOW||'home';
async function begin(){if(lib&&!S.set.start&&Object.keys(M.done).length){for(const id in M.done)if(ID.test(id)&&!S.t[id])touch(id,3,1);save()} // what this device already knew before the squares came
 if(typeof CARRY==='string'&&CARRY){try{S=merge(S,await unpack(CARRY));save()}catch{}}else pack();
 told.splice(0).forEach(hear);addEventListener('told',()=>{told.splice(0).forEach(hear);mark.draw?.();if(page==='home'&&didToday().length&&strip.draw)setTimeout(strip.draw,0)});
 addEventListener('storage',e=>{if(e.key===KEY){S=merge(S,read());pack();mark.draw?.();if(page==='home')strip.draw?.()}});
 if(page==='my'){A.replaceChildren(bar('My progress'),out);addEventListener('hashchange',()=>{try{peek.hidePopover()}catch{}vis()});await vis()}
 else if(document.getElementById('my')){try{await topics();strip()}catch{document.getElementById('my').remove()}}
 else if(document.getElementById('mark'))mark();
 document.body.dataset.mine=1}
if(document.body.dataset.ready)begin();else new MutationObserver((_,o)=>{if(document.body.dataset.ready){o.disconnect();begin()}}).observe(document.body,{attributes:true,attributeFilter:['data-ready']});
})();
