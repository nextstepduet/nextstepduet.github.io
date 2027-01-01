/* Quick: where progress lives. It never keeps a copy of its own. It reads and writes what each site already has:
   bio()   the biology site: localStorage "bio1", {cards:{id:{b,d}}}; every other field is left as it was
   study() the two daily sites: window.PROGRESS from progress.js; that file decides what an answer does
   both()  the biology site once it lives beside them (sites/INTEGRATE.md): mistakes in PROGRESS, everything else in bio1, never in both */
(function(root){
'use strict';
const C=root.QuickCore||require('./core.js');
const dayOf=(d=new Date)=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};

function bio({storage=root.localStorage,key='bio1',today=dayOf}={}){
  let mem=null,ok=true;
  // a file we cannot read is never written over: the answers of this visit then stay in memory only
  const read=()=>{if(mem)return mem;let t=null;try{t=storage.getItem(key)}catch{ok=false}
    if(t==null){const f={v:1,done:{},at:{},cards:{},plan:null,set:{},last:null};if(!ok)mem=f;return f}
    try{const o=JSON.parse(t);if(!o||o.v!==1)throw 0;o.cards=obj(o.cards);return o}catch{ok=false;return mem={v:1,done:{},at:{},cards:{}}}};
  const write=o=>{if(mem)return;try{storage.setItem(key,JSON.stringify(o))}catch{ok=false;mem=o}};
  const good=c=>c&&Number.isInteger(c.b)&&Number.isInteger(c.d);
  const view=o=>{const r={};for(const[id,c]of Object.entries(o.cards))if(good(c)){const b=Math.max(0,Math.min(5,c.b));r[id]={b,d:c.d,miss:id[0]==='q'&&b<2}}return r};
  return{today,get saved(){read();return ok},
    state(){const o=read();return{cards:view(o),opened:new Set([...Object.keys(obj(o.done)),...Object.keys(obj(o.at))]),extra:[]}},
    tidy(){const o=read(),m=C.spread(view(o),today());if(Object.keys(m).length){for(const id in m)o.cards[id].d=m[id];write(o)}},
    drop(id){const o=read();if(o.cards[id]){delete o.cards[id];write(o)}},
    mark(t,right,{exam=false}={}){const it=t.item||(right?null:t.link);if(!it)return;const o=read(),now=view(o),c=now[it.id],n=C.after(c,right,today(),now,it.kind==='q'?(exam?3:2):1);if(n){o.cards[it.id]=n;write(o)}}}}

const keyOfQ=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36).padStart(6,'0')};
function study(D,{api=root.PROGRESS||root.STUDY,today=dayOf,topic=id=>/^[a-z]{1,3}-/.test(id)?id:'b-'+id}={}){
  // The mistake book there holds choice questions only, so every card also has a choice form.
  const flat=q=>q&&q.kind!=='number'&&q.kind!=='short'&&q.choices?{q:q.question.slice(0,900),o:q.choices,a:q.choices.indexOf(q.answer),h:q.hints?.[0]||'',w:q.why||''}:null;
  const formOf=it=>{if(!it)return null;if(it.raw)return it.raw;let q=null;
    if(it.kind==='q'){const s=C.sibling(it,undefined,it.l.items.filter(x=>x.q?.kind==='mcq'));q=flat(it.q)||flat(s?.q);const v=it.q.kind==='mcq'&&flat(s?.q);if(q&&v)q.v=v}
    else if(it.kind==='term')q=flat(C.asMcq(D,it));
    else{const s=it.l.items.find(x=>x.q?.kind==='mcq');q=flat(s?.q)}return q};
  const keys=new Map;for(const it of D.items)if(it.kind==='term'||it.q?.kind==='mcq'){const q=formOf(it);if(q)keys.set(keyOfQ(q.q),it)}
  return{today,get saved(){try{return !!root.localStorage.getItem('study1')||!Object.keys(api.state.w).length}catch{return false}},
    state(){const cards={},extra=[],S=api.state;
      for(const[k,r]of Object.entries(S.w)){if(r.k>=4)continue;let it=keys.get(k);
        if(!it){const l=D.by[r.t]||{id:r.t||'other',name:r.n||'Mixed questions',icon:'✏️',items:[],extras:[],pairs:[],raw:{},n:999};it={id:'w:'+k,kind:'q',l,level:2,raw:r.q,q:{kind:'mcq',question:r.q.q,choices:r.q.o,answer:r.q.o[r.q.a],hints:r.q.h?[r.q.h]:[],why:r.q.w}};extra.push(it)}
        cards[it.id]={b:r.k,d:r.due,miss:r.k<2}}
      return{cards,extra,loose:true,opened:new Set(D.lessons.filter(l=>S.t[topic(l.id)]?.s>0).map(l=>l.id))}},
    tidy(){},
    open(l){const id=topic(l.id);if(!(api.state.t[id]?.s>0))api.touch(id,1)},
    mark(t,right,{given=''}={}){const it=t.item||(right?null:t.link);if(!it)return;const q=formOf(it),id=it.raw?(api.state.w[it.id.slice(2)]?.t||''):topic(it.l.id);if(q)api.answer({topic:id,name:it.l.name,q,c:String(given).slice(0,300),ok:right})}}}

function both(D,o={}){const B=bio(o),P=study(D,o);
  const inBook=(id,s=P.state())=>!!s.cards[id];
  return{today:B.today,get saved(){return B.saved},tidy:B.tidy,open:P.open,
    state(){const b=B.state(),p=P.state();return{cards:{...b.cards,...p.cards},extra:p.extra,opened:new Set([...b.opened,...p.opened])}},
    mark(t,right,how){const it=t.item||(right?null:t.link);if(!it)return;
      if(it.kind!=='q')return B.mark(t,right,how);
      if(!right||inBook(it.id)){P.mark(t,right,how);if(inBook(it.id))B.drop(it.id)}else B.mark(t,right,how)}}}

const nil=()=>({today:dayOf,saved:true,state:()=>({cards:{},opened:new Set,extra:[]}),tidy(){},mark(){}});
const api={bio,study,both,nil,dayOf,keyOfQ};
root.QuickStore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
