/* Quick: what to show and when. No page code here, so tests can run it alone (node tests/test_core.js).
   Everything is made from the chapter packs; nothing is written by hand. */
(function(root){
'use strict';
const GAP=[1,3,7,16,35,90];            // the same steps as the biology site; study1 keeps its own (1, 3, 7, 14)
const SIZE={2:4,5:9,10:16},NEW={2:1,5:2,10:3},CAP=12;   // cards in a sitting, new ones among them, most cards waiting on one day
const words=t=>String(t||'').split(/\s+/).filter(Boolean).length;
// Time to read: about 140 words a minute plus a moment to think, never under four seconds.
const readMs=t=>Math.max(4000,Math.round(words(t)*430+2500));
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(L,r)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
const low=s=>String(s).toLowerCase().replace(/\s+/g,' ').trim();
const plain=s=>String(s||'').replace(/\*\*/g,'');

/* ---------- pairs that are easy to confuse: neighbours in the word list with the same ending or the same last word ---------- */
const tail=(a,b)=>{let n=0;while(n<a.length&&n<b.length&&a[a.length-1-n]===b[b.length-1-n])n++;return n};
function pairs(terms){
  const out=[],says=(m,t)=>low(m).includes(low(t));
  for(let i=0;i<terms.length;i++)for(let j=i+1;j<Math.min(terms.length,i+3);j++){
    const a=terms[i],b=terms[j],x=low(a.term),y=low(b.term),wa=x.split(' '),wb=y.split(' ');
    const same=wa.length>1&&wb.length>1&&wa.at(-1)===wb.at(-1),end=wa.length===1&&wb.length===1&&(tail(x,y)>=4||tail(x,y)>=Math.min(x.length,y.length)-1&&x.length>3);
    if(!(same||end))continue;
    // a meaning that names either word would give it away
    if([a,b].some(t=>says(t.meaning,a.term)||says(t.meaning,b.term)))continue;
    out.push([a,b])}
  return out}

/* ---------- the deck ---------- */
// packs: [{id, title, order:[lesson ids], lessons:{id:lesson}, test:[]}]   pics: {lesson id:{title, desc, svg, labels:[{t, at:[..]}]}}   names: {id:name}   icons: {id:emoji}
function deck(packs,{pics={},names={},icons={}}={}){
  const D={lessons:[],by:{},items:[],item:{},pics};
  const push=o=>{D.items.push(o);D.item[o.id]=o;o.l.items.push(o)};
  for(const p of packs)for(const id of p.order.filter(i=>p.lessons[i])){
    const L=p.lessons[id],l={id,ch:p.id,name:names[id]||L.name||id,icon:icons[id]||(/^[\w-]+$/.test(L.icon||'')?'🌱':L.icon)||'🌱',raw:L,pic:pics[id]||null,items:[],n:D.lessons.length};
    D.lessons.push(l);D.by[id]=l;
    l.pairs=pairs(L.terms||[]);
    (L.terms||[]).forEach(t=>push({id:`c:${id}:t:${t.term}`,kind:'term',l,front:t.term,back:t.meaning,term:t}));
    (L.cards||[]).forEach((c,i)=>push({id:`c:${id}:c:${i}`,kind:'card',l,front:c.front,back:c.back}));
    for(const q of[...(L.questions||[]),...(p.test||[]).filter(q=>q.concept===id)])push({id:`q:${q.id}|${p.id}`,kind:'q',l,q,level:q.level||2});
  }
  for(const l of D.lessons)l.extras=extras(l);
  return D}

// Small cards about the whole lesson. They come straight from the pack: its picture, its steps, its mix-ups, its boxes.
function extras(l){
  const L=l.raw,out=[],see=L.see||[];
  if(l.pic)out.push({form:'name',l});
  (L.mixups||[]).forEach((m,i)=>{const o=odd(l,i);if(o)out.push(o)});
  see.filter(s=>s.kind==='steps'&&s.steps.length>=3).forEach(s=>out.push({form:'order',l,title:s.title,steps:s.steps.slice(0,4).map(x=>x.say)}));
  l.pairs.forEach((_,i)=>out.push(split(l,i,0)));
  see.filter(s=>s.kind==='sort').forEach(s=>s.cards.forEach(c=>out.push({form:'mcq',l,label:'Which box?',q:{question:c.text,choices:s.bins,answer:c.bin,why:c.why,hints:[s.ask]}})));
  return out}
function odd(l,i){
  const L=l.raw,m=L.mixups?.[i];if(!m)return null;
  const ok=[...new Set([...(L.see||[]).map(s=>s.after),L.one_line].filter(Boolean).map(plain))].slice(0,2);if(ok.length<2)return null;
  return{form:'odd',l,q:{question:'Two of these are true. Which one is not right?',choices:[m.wrong,...ok],answer:m.wrong,why:m.right,hints:[],about:m.wrong}}}
function split(l,i,side){const p=l.pairs[i],t=p[side],o=p[1-side];return{form:'split',l,q:{question:t.meaning,choices:p.map(x=>x.term),answer:t.term,why:`${t.term}: ${t.meaning} The other one, ${o.term}: ${o.meaning}`,hints:[]}}}
const labelOf=(l,term)=>{const own=[term.term,...(term.also||[])].map(low);return(l.pic?.labels||[]).findIndex(x=>x.ok&&own.includes(low(x.t).replace(/^(one|an?) /,'')))};

/* ---------- one item, asked in different ways ---------- */
function asMcq(D,it){                       // "which word means this?", used as a new wording and for the mistake book of the two daily sites
  const all=[...it.l.items,...D.items].filter(x=>x.kind==='term'&&x.id!==it.id),r=rng(hash(it.id)),near=[...new Map(all.map(x=>[low(x.front),x.front])).values()].filter(t=>low(t)!==low(it.front)).slice(0,6);
  return{question:'Which word means this? '+it.back,choices:mix([it.front,...mix(near,r).slice(0,3)],r),answer:it.front,why:`${it.front}: ${it.back}`,hints:[]}}
const known=(it)=>!low(it.back).includes(low(it.front));
function forms(D,it){
  const f=['word'],c=labelOf(it.l,it.term),p=it.l.pairs.findIndex(p=>p.some(t=>t.term===it.front));
  if(c>=0)f.push('cover');if(known(it))f.push('which');if(p>=0)f.push('split');return f}
function sibling(it,avoid=new Set,bank=it.l.items){
  const L=bank.filter(x=>x.kind==='q'&&x.id!==it.id&&x.q.kind!=='short');
  return L.sort((a,b)=>avoid.has(a.id)-avoid.has(b.id)||Math.abs(a.level-it.level)-Math.abs(b.level-it.level)||(a.id<b.id?-1:1))[0]||null}
// turn: {form, l, item?, q?, ...}. The wording changes each time the item moves on, and a missed question first comes back as another question on the same idea.
function turn(D,it,c,why){
  const b=c?.b||0,T={item:it,l:it.l,why};
  if(it.kind==='card')return{...T,form:'word',front:it.front,back:it.back,label:'Think, then turn'};
  if(it.kind==='term'){const f=forms(D,it),k=f[b%f.length];
    if(k==='cover')return{...T,form:'cover',at:labelOf(it.l,it.term),back:it.back,front:it.front};
    if(k==='which')return{...T,form:'mcq',label:'Which word?',q:asMcq(D,it)};
    if(k==='split'){const i=it.l.pairs.findIndex(p=>p.some(t=>t.term===it.front));return{...split(it.l,i,it.l.pairs[i][0].term===it.front?0:1),...T}}
    return{...T,form:'word',front:it.front,back:it.back,label:'What does it mean?'}}
  const other=c?.miss&&b%2===0?sibling(it):null,q=(other||it).q;
  return{...T,form:q.kind==='short'?'word':q.kind,q,...(q.kind==='short'?{front:q.question,back:q.answer,more:q.why,label:'Think, then turn'}:{}),other:!!other}}

/* ---------- where it is weak ---------- */
function weak(D,cards){const w={};for(const[id,c]of Object.entries(cards)){const it=D.item[id];if(!it)continue;const x=c.miss?2-Math.min(1,c.b):c.b===0?.4:0;if(x)w[it.l.id]=(w[it.l.id]||0)+x}return w}
const byWeak=(D,w)=>D.lessons.filter(l=>w[l.id]).sort((a,b)=>w[b.id]-w[a.id]||a.n-b.n);

/* ---------- too much waiting: keep the most urgent for today, share the rest out. Nobody is told a number. ---------- */
const urgent=t=>([,a],[,b])=>(b.miss?1:0)-(a.miss?1:0)||(t-b.d+1)/GAP[Math.min(5,b.b)]-(t-a.d+1)/GAP[Math.min(5,a.b)]||a.d-b.d;
function spread(cards,today,cap=CAP){
  const late=Object.entries(cards).filter(([,c])=>c.d<=today).sort(urgent(today)),load={},move={};
  if(late.length<=cap)return move;
  for(const c of Object.values(cards))if(c.d>today)load[c.d]=(load[c.d]||0)+1;
  let d=today+1;for(const[id]of late.slice(cap)){while((load[d]||0)>=cap)d++;move[id]=d;load[d]=(load[d]||0)+1}
  return move}
// The next day for a card: the quietest day close to the ideal one.
function nextDay(cards,today,b){const g=GAP[b];if(g<3)return today+g;const load={};for(const c of Object.values(cards))load[c.d]=(load[c.d]||0)+1;
  let best=today+g;for(let d=today+g;d<=today+g+Math.max(1,Math.round(g*.15));d++)if((load[d]||0)<(load[best]||0))best=d;return best}
// Right only moves a card on when it was waiting: seeing it twice in a day proves little. Missed, then right twice on different days, is mended (box 2).
function after(c,ok,today,cards,first){
  if(!ok)return{b:0,d:today+1};
  if(!c)return{b:first,d:nextDay(cards,today,first)};
  if(c.d>today)return null;
  const b=Math.min(5,c.b+1);return{b,d:nextDay(cards,today,b)}}

/* ---------- a sitting ---------- */
// S: {cards:{id:{b,d,miss}}, opened:Set, extra:[items from elsewhere]}
function plan(D,S,{minutes=5,today,only=null,cardsOnly=false,seed=0}){
  const n=SIZE[minutes]||minutes,r=rng(hash(today+':'+seed)),cards=S.cards,out=[],used=new Set,fresh=!Object.keys(cards).length;
  const get=id=>D.item[id]||(S.extra||[]).find(x=>x.id===id),fits=it=>it&&(!only||it.l.id===only)&&(!cardsOnly||it.kind!=='q'||it.q.kind==='short');
  const add=(it,why)=>{if(!it||used.has(it.id)||out.length>=n-1)return false;used.add(it.id);const t=turn(D,it,cards[it.id],why);if(t.other)used.add(D.items.find(x=>x.q===t.q)?.id);out.push(t);return true};
  const due=Object.entries(cards).filter(([id,c])=>c.d<=today&&fits(get(id))).sort(urgent(today));
  const seen=l=>S.opened.has(l.id)||l.items.some(i=>cards[i.id]);
  const L=only?[D.by[only]].filter(Boolean):D.lessons;
  if(only&&D.by[only])out.push({form:'look',l:D.by[only],why:'look'});
  // 1. missed before
  const keep=fresh?n:NEW[minutes]||1,M=due.filter(x=>x[1].miss);
  M.slice(0,Math.max(1,Math.floor((n-1-keep)*.6))).forEach(x=>add(get(x[0]),'missed'));
  // 2. ready to come back, keeping a little room for something new
  //    and, when something is weak, a quarter of the sitting stays free for it, however much else is waiting
  const w=weak(D,cards),W=only?L:byWeak(D,w),hold=W.length?Math.floor(n/4)-(n<6?1:0):0;
  due.filter(x=>!x[1].miss).forEach(x=>{if(out.length<n-1-keep-hold)add(get(x[0]),'due')});
  M.forEach(x=>{if(out.length<n-1-keep)add(get(x[0]),'missed')});
  // 3. more practice where it is weak, asked another way
  let room=n-1-keep-out.length;
  const more=l=>{const pool=l.items.filter(i=>!cards[i.id]&&!used.has(i.id)&&fits(i)&&(i.kind!=='q'||i.q.kind!=='short')&&i.kind==='q'),ex=l.extras.filter((_,i)=>!used.has(l.id+i));
    const k=(today+l.n+seed)%(ex.length||1),e=ex[k],i=l.extras.indexOf(e);
    if(pool.length&&(r()<.6||!e)){return add(pool[0],'more')}
    if(e){used.add(l.id+i);out.push({...e,why:'more',link:l.items.find(x=>x.kind==='q'&&x.q.kind==='mcq')});return true}return false};
  if(W.length&&room>0){const total=W.reduce((s,l)=>s+(w[l.id]||1),0);let guard=0;
    const quota=W.map(l=>[l,Math.max(1,Math.round(room*(w[l.id]||1)/total))]);
    while(room>0&&guard++<40){const q=quota.find(x=>x[1]>0);if(!q)break;q[1]--;if(more(q[0]))room--;else q[1]=0}}
  // 4. a little new: one from each opened lesson in turn, the least practised lesson first, so a weak spot shows itself within days.
  //    A lesson already taught starts with a question; a lesson not opened yet starts with its picture and words.
  const did=l=>l.items.filter(i=>cards[i.id]).length;
  const lane=l=>{const u=l.items.filter(i=>!cards[i.id]&&!used.has(i.id)&&fits(i)),t=u.filter(i=>i.kind!=='q'),q=u.filter(i=>i.kind==='q'&&i.q.kind!=='short').sort((a,b)=>a.level-b.level),o=[];
    if(S.opened.has(l.id)&&q.length&&did(l)%3===0)o.push(q.shift());while(t.length||q.length){o.push(...t.splice(0,2));if(q.length)o.push(q.shift())}return o};
  const old=L.filter(seen).sort((a,b)=>did(a)-did(b)||a.n-b.n).map(lane),fresh1=[];
  while(old.some(x=>x.length))for(const x of old)if(x.length)fresh1.push(x.shift());
  L.filter(l=>!seen(l)).forEach(l=>fresh1.push(...(l.pic?[{look:l}]:[]),...lane(l)));
  // a site that does not remember first-time right answers would offer the same new cards every day, so they are mixed there
  if(S.loose){const m=mix(fresh1.filter(x=>!x.look),r);fresh1.splice(0,fresh1.length,...m)}
  let left=keep;for(const x of fresh1){if(out.length>=n-1||left<=0)break;if(x.look){if(out.length<n-2)out.push({form:'look',l:x.look,why:'new'});continue}if(add(x,'new'))left--}
  // 5. still room: whatever else is waiting, then anything seen before
  due.forEach(x=>add(get(x[0]),'due'));
  for(const l of W)for(let k=0;k<l.extras.length&&out.length<n-1;k++)if(!more(l))break;
  fresh1.forEach(x=>x.look||add(x,'new'));
  Object.entries(cards).filter(([id])=>fits(get(id))).sort((a,b)=>a[1].d-b[1].d).forEach(x=>add(get(x[0]),'more'));
  const rank={look:0,missed:1,due:2,more:3,new:4};
  return apart(out.slice(0,n-1).sort((a,b)=>rank[a.why]-rank[b.why]),n-1)}
// Two cards on the same idea in a row are pulled apart when that is possible; the order of the groups stays.
function apart(L,n){L=L.slice(0,n);for(let i=1;i<L.length;i++)if(L[i].l===L[i-1].l&&L[i-1].form!=='look'){const j=L.findIndex((x,k)=>k>i&&k<i+5&&x.l!==L[i-1].l&&x.form!=='look'&&x.why===L[i].why);if(j>0)L.splice(i,0,L.splice(j,1)[0])}return L}
// The last card is one that is sure to go well: the best known, or something that was right a few minutes ago.
function easy(D,S,done,{cardsOnly=false}={}){
  const shown=new Set(done.map(t=>t.item?.id)),best=Object.entries(S.cards).filter(([id,c])=>D.item[id]&&c.b>=2&&!c.miss&&!shown.has(id)&&(!cardsOnly||D.item[id].kind!=='q')).sort((a,b)=>b[1].b-a[1].b||a[1].d-b[1].d)[0];
  if(best){const it=D.item[best[0]];return it.kind==='term'?{form:'word',front:it.front,back:it.back,label:'What does it mean?',item:it,l:it.l,why:'easy'}:{...turn(D,it,{b:1},'easy')}}
  const right=done.filter(t=>t.ok&&t.item?.kind==='term')[0]||done.filter(t=>t.ok&&t.item?.kind==='card')[0];
  if(right){const it=right.item;return{form:'word',front:it.front,back:it.back,label:'Once more, because you know it',item:it,l:it.l,why:'easy'}}
  const l=done[0]?.l||D.lessons[0],o=D.lessons.find(x=>x!==l);if(!l)return null;
  return{form:'mcq',l,label:'One to finish',q:{question:plain(l.raw.remember?.hook||l.raw.one_line||l.name),choices:[l.name,o?.name||'Something else'],answer:l.name,why:plain(l.raw.one_line||''),hints:[]},pic:!!l.pic,why:'easy'}}

/* ---------- the mock test ---------- */
function test(D,S,{lessons=null,size=10,seed=1}={}){
  const r=rng(hash('t'+seed)),w=weak(D,S.cards||{});
  const pool=mix(D.items.filter(i=>i.kind==='q'&&i.q.kind!=='short'&&(!lessons||lessons.includes(i.l.id))),r),T={want:1.6,asked:{},list:[],size:Math.min(size,pool.length)};
  T.next=()=>{if(T.list.length>=T.size)return null;let best=null,top=1e9;
    for(const i of pool){if(T.list.includes(i))continue;const s=(T.asked[i.l.id]||0)*3+Math.abs(i.level-T.want)-Math.min(1,(w[i.l.id]||0)/4);if(s<top){top=s;best=i}}
    T.asked[best.l.id]=(T.asked[best.l.id]||0)+1;T.list.push(best);return best};
  T.answered=ok=>{T.want=Math.max(1,Math.min(3,T.want+(ok?.35:-.5)))};
  return T}
function verdict(D,rows){                    // rows: [{item, ok}]; not reached is left out
  const by={};rows.forEach(({item,ok})=>{const x=by[item.l.id]||={l:item.l,good:0,bad:0,low:9};ok?x.good++:(x.bad++,x.low=Math.min(x.low,item.level))});
  const A=Object.values(by);return{steady:A.filter(x=>!x.bad).sort((a,b)=>b.good-a.good||a.l.n-b.l.n).map(x=>x.l),first:A.filter(x=>x.bad).sort((a,b)=>b.bad/(b.bad+b.good)-a.bad/(a.bad+a.good)||b.bad-a.bad||a.low-b.low||a.l.n-b.l.n)[0]?.l||null}}

/* ---------- slides: 6 to 10 for a lesson, one picture and one sentence each, a small question after every third ---------- */
function slides(l){
  const L=l.raw,s=[],see=(L.see||[]).find(x=>['steps','svg'].includes(x.kind))||(L.see||[]).find(x=>['hill','graph'].includes(x.kind))||(L.see||[]).find(x=>x.kind==='sort');
  s.push({kind:'cover',say:plain(L.one_line)});
  if(see){
    if(see.kind==='steps'||see.kind==='svg')see.steps.slice(0,4).forEach((x,i)=>s.push({kind:'see',see,at:i,say:x.say}));
    else if(see.kind==='hill')s.push({kind:'see',see,at:0,say:'Without the enzyme, few molecules get over the top.'},{kind:'see',see,at:1,say:plain(see.after)});
    else if(see.kind==='graph'){let from=see.x.min;see.zones.slice(0,3).forEach(z=>{s.push({kind:'see',see,to:(from+z.to)/2,say:z.say});from=z.to})}
    else see.bins.slice(0,3).forEach(b=>s.push({kind:'bin',see,bin:b,say:`${b}: ${see.cards.filter(c=>c.bin===b).map(c=>c.why)[0]}`}))}
  const max=7;if(l.pic&&s.length<max-1)s.push({kind:'pic',say:plain((L.see||[])[0]?.after||L.one_line)});
  for(const m of L.mixups||[])if(s.length<max-1)s.push({kind:'mix',wrong:m.wrong,say:m.right});
  if(L.remember)s.push({kind:'hook',say:L.remember.hook});
  const qs=[...(L.questions||[]).filter(q=>q.kind==='mcq').map(q=>({form:'mcq',l,q,item:l.items.find(i=>i.q===q)})),...l.extras.filter(e=>e.form==='odd'||e.form==='split')],out=[];
  s.forEach((x,i)=>{out.push(x);if(i%3===2&&i<s.length-1&&qs.length)out.push({kind:'ask',turn:qs.shift()})});return out.slice(0,10)}
const slideMs=(x,speed)=>Math.round(readMs(x.say)*({slow:1.5,normal:1,fast:.7}[speed]||1));

// The question bank of the two daily sites as a pack: topics [[id, icon, name, ...]], bank {id:{s:[facts], q:[{q,o,a,h,w}]}}
function fromBank(bank,topics,only){
  const T=topics.filter(t=>bank[t[0]]?.q?.length&&(!only||only.includes(t[0]))),lessons={};
  for(const[id,icon,name]of T){const b=bank[id];lessons[id]={name,icon,one_line:b.s?.[0]||'',three:b.s||[],questions:b.q.map((q,i)=>({id:`${id}-${hash(q.q).toString(36)}`,kind:'mcq',level:1+Math.min(2,Math.floor(3*i/b.q.length)),question:q.q,choices:q.o,answer:q.o[q.a],hints:q.h?[q.h]:[],why:q.w||''}))}}
  return[{id:'bank',title:'Questions',order:T.map(t=>t[0]),lessons,test:[]}]}

const api={fromBank,GAP,SIZE,CAP,words,readMs,hash,rng,mix,low,plain,pairs,deck,forms,labelOf,sibling,turn,weak,spread,nextDay,after,plan,easy,apart,asMcq,test,verdict,slides,slideMs};
root.QuickCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
