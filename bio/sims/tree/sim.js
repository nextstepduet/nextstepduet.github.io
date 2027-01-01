(()=>{
/* Build a family tree for six animals and count the changes it needs.
   Model: maximum parsimony. For one tree, the smallest number of changes of one column is found with
   Fitch's rule (Fitch 1971, Syst. Zool. 20:406): going up from the tips, a branch point takes what its two
   branches have in common; if they share nothing it takes both and one change is counted. The shark is the
   outgroup: its state is taken as the old one, so every change is drawn inside the other five.
   Five animals can be joined in (2n-3)!! = 3 x 5 x 7 = 105 rooted trees (Felsenstein 1978, Syst. Zool. 27:27);
   all 105 are scored, so "fewest possible" is exact and nothing is random.
   Traits are real (bony skeleton, lungs, amnion, milk; fins, torpedo body, back fin). The DNA letters are
   made up: seven sites laid out to agree with the tree that real genes give (dolphin inside the mammals). */
const SP=[['Shark','🦈'],['Tuna','🐟'],['Frog','🐸'],['Lizard','🦎'],['Mouse','🐭'],['Dolphin','🐬']],CODE='STFLMD';
const BODY=[['bone','011111'],['lungs','001111'],['amnion','000111'],['milk','000011']],
  LOOK=[['fins','110001'],['torpedo','110001'],['back fin','110001']],
  DNA=['ACGTACT','ACGTACT','ACGTGTT','ACACGTT','GTACGTT','GTACGTC'];
const SITES=[...DNA[0]].map((_,j)=>['DNA '+(j+1),DNA.map(s=>s[j]).join(''),1]),BIT={0:1,1:2,A:1,C:2,G:4,T:8};
const cols=p=>[...(p.clues==='look'?LOOK:BODY),...(p.dna==='on'?SITES:[])];

/* ---- the 105 trees: a leaf is a number 1..5, a branch point is a pair ---- */
const isN=Array.isArray,low=t=>isN(t)?Math.min(low(t[0]),low(t[1])):t;
const canon=t=>{if(!isN(t))return t;const a=canon(t[0]),b=canon(t[1]);return low(a)<low(b)?[a,b]:[b,a]};
const ins=(t,k)=>{const o=[[t,k]];if(isN(t)){for(const a of ins(t[0],k))o.push([a,t[1]]);for(const b of ins(t[1],k))o.push([t[0],b])}return o};
let ALL=[[1,2]];for(let k=3;k<=5;k++)ALL=ALL.flatMap(t=>ins(t,k));
const ks=t=>JSON.stringify(t),TRUE_T=ks([1,[2,[3,[4,5]]]]),TRAP_T=ks([[1,5],[2,[3,4]]]);
ALL=ALL.map(canon).filter(t=>ks(t)!==TRUE_T);ALL.splice(ALL.findIndex(t=>ks(t)===TRAP_T)+1,0,JSON.parse(TRUE_T)); // the two trees of the guess sit side by side
const ID=Object.fromEntries(ALL.map((t,i)=>[ks(t),i])),TRUE=ID[TRUE_T]+1,TRAP=ID[TRAP_T]+1,START=ID[ks(canon([[1,4],[[2,5],3]]))]+1;
const lv=t=>isN(t)?[...lv(t[0]),...lv(t[1])]:[t],kid=t=>lv(t).sort().join('');
const drop=(t,x)=>isN(t)?(t[0]===x?t[1]:t[1]===x?t[0]:[drop(t[0],x),drop(t[1],x)]):t;
const graft=(t,x,k)=>kid(t)===k?[t,x]:isN(t)?[graft(t[0],x,k),graft(t[1],x,k)]:t;
const sib=(t,x)=>isN(t)?(t[0]===x?kid(t[1]):t[1]===x?kid(t[0]):sib(t[0],x)||sib(t[1],x)):null;
const inorder=t=>isN(t)?[...inorder(t[0]),kid(t),...inorder(t[1])]:[kid(t)];
const move=(n,x,k)=>ID[ks(canon(graft(drop(ALL[n-1],x),x,k)))]+1;          // take x off, join it beside group k
const step=(p,d)=>{const x=CODE.indexOf(p.pick),t=ALL[p.tree-1],pl=inorder(canon(drop(t,x))),i=pl.indexOf(sib(t,x));return{tree:move(p.tree,x,pl[(i+d+pl.length)%pl.length])}};

function nodes(tree){const list=[];
  const mk=(t,par)=>{const n={par,kids:[],ch:[]};list.push(n);if(isN(t)){n.kids=t.map(k=>mk(k,n));n.lv=[...n.kids[0].lv,...n.kids[1].lv];n.h=1+Math.max(n.kids[0].h,n.kids[1].h)}else{n.leaf=t;n.lv=[t];n.h=0}n.id=[...n.lv].sort().join('');return n};
  const root=mk([0,tree],null);return{root,list,order:root.lv}}
function score(N,C){let tot=0;const per=[];
  C.forEach(([,col],ci)=>{let n=0;
    const up=x=>{if(x.leaf!=null)return x.set=BIT[col[x.leaf]];const a=up(x.kids[0]),b=up(x.kids[1]);if(a&b)return x.set=a&b;n++;return x.set=a|b};up(N.root);
    const down=(x,s)=>{const st=x.set&s?s:x.set&-x.set;if(x.par&&st!==s)x.ch.push(ci);x.kids.forEach(k=>down(k,st))};down(N.root,BIT[col[0]]);
    per.push(n);tot+=n});
  return{tot,per}}
const TABLE={};
function run(p){
  const C=cols(p),k=p.clues+p.dna,all=TABLE[k]||(TABLE[k]=ALL.map(t=>score(nodes(t),C).tot)),N=nodes(ALL[p.tree-1]),s=score(N,C),hist={};
  for(const v of all)hist[v]=(hist[v]||0)+1;
  const has=id=>N.list.some(n=>n.id===id),dm=N.list.filter(n=>n.lv.includes(4)&&n.lv.includes(5)).sort((a,b)=>a.lv.length-b.lv.length)[0];
  return{N,C,n:s.tot,per:s.per,min:Math.min(...all),max:Math.max(...all),hist,has,rep:s.per.filter(v=>v>1).length,
    withTuna:dm.lv.includes(1),pair:has('45'),words:(function w(t){return isN(t)?'('+w(t[0])+' + '+w(t[1])+')':SP[t][0].toLowerCase()})(ALL[p.tree-1])}}

/* ---- pointer and keys: both end in the player's own tap(), so nothing is changed behind its back ---- */
let CV=null,LAY=null,LIVE=null,pending=null;
const live=()=>CV&&CV.isConnected&&CV.closest('.card')?.querySelector('[data-param=pick]:not(:disabled)');
const hit=(x,y)=>{if(!LAY)return{};let best=null;for(const d of LAY.dots){const q=Math.hypot(d.x-x,d.y-y);if(q<32&&(!best||q<best.q))best={...d,q}}
  const tip=LAY.tips.find(n=>Math.abs(n.y-y)<20&&x>LAY.tipX-6);return{dot:best,tip:tip&&tip.leaf?CODE[tip.leaf]:null}};
function wire(cv){CV=cv;cv.addEventListener('pointerdown',e=>{if(!live()||!LAY)return;const r=cv.getBoundingClientRect(),h=hit((e.clientX-r.left)/r.width*600,(e.clientY-r.top)/r.height*340);
  if(h.tip&&!h.dot&&LIVE&&h.tip!==LIVE.pick){pending={pick:h.tip};cv.click()}})}   // press an animal: it is picked at once, so it can be dragged to a dot
function tap(x,y,p){if(pending){const n=pending;pending=null;return n}if(!live()||!LAY)return null;const h=hit(x,y);
  if(h.dot)return{tree:move(p.tree,CODE.indexOf(p.pick),h.dot.k)};if(h.tip&&h.tip!==p.pick)return{pick:h.tip};return null}
if(typeof document==='object')addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,a=document.activeElement;
  if(!d||!LIVE||!live()||!a||!a.matches('[data-param=pick]'))return;e.preventDefault();pending=step(LIVE,d);CV.click()});

/* tips glide to their new rows; when the clock stands still (Stop, or less motion asked) they jump */
const TW={};
function glide(k,to,t){if(TW.k==null||TW.k!==k){TW.from=TW.cur||to;TW.t0=TW.k==null||t===TW.last?-9:t;TW.k=k}
  const e=1-(1-Math.min(1,(t-TW.t0)/.45))**3,cur={};for(const l in to)cur[l]=TW.from[l]+(to[l]-TW.from[l])*e;TW.cur=cur;TW.last=t;return cur}
const seen=(c,p)=>{if(c.cv!==CV)wire(c.cv);LIVE=p};

function treeView(c,r,p,u,t){
  seen(c,p);const sm=c.small,tipX=sm?170:210,bx=sm?24:32,N=r.N,to={},X=CODE.indexOf(p.pick),on=!!live();
  N.order.forEach((l,i)=>to[l]=86+i*38);const ys=glide(p.tree,to,t);
  const put=n=>{n.kids.forEach(put);n.y=n.leaf!=null?ys[n.leaf]:(n.kids[0].y+n.kids[1].y)/2;n.x=tipX-n.h/N.root.h*(tipX-bx)};put(N.root);
  // legend
  c.line([[16,6],[16,20]],{s:'d',w:4.5});c.text('changes once',28,13,{align:'left',size:13,c:'soft',halo:0});
  for(const d of[-2.5,2.5])c.line([[16+d,30],[16+d,44]],{s:'a',w:2.5});c.text('changes 2+ times',28,37,{align:'left',size:13,c:'soft',halo:0});
  // branches
  c.line([[bx-14,N.root.y],[bx,N.root.y]],{s:'ink',w:4});
  for(const n of N.list)if(n.par)c.line([[n.par.x,n.par.y],[n.par.x,n.y],[n.x,n.y]],{s:'ink',w:4});
  for(const n of N.list)n.ch.forEach((ci,i)=>{const a=n.par.x+11,gap=(n.x-a)/(n.ch.length+1),q=Math.min(1,gap/9),x=a+gap*(i+1),hh=r.C[ci][2]?7:10; // right of the dot, thinner when crowded
    if(r.per[ci]>1)for(const d of[-2.5*q,2.5*q])c.line([[x+d,n.y-hh],[x+d,n.y+hh]],{s:'a',w:2.5*q});else c.line([[x,n.y-hh],[x,n.y+hh]],{s:'d',w:4.5*q})});
  // the table
  const nt=r.C.filter(q=>!q[2]).length,mx=tipX+(sm?132:108),cw=sm?30:28,dw=sm?23:22,cx=i=>i<nt?mx+cw*(i+.5):mx+nt*cw+8+dw*(i-nt+.5);
  r.C.forEach(([name,col,dna],i)=>{const x=cx(i);
    if(!dna)c.at(x-2,72,1,-1,()=>c.text(name,0,0,{align:'left',size:13,halo:0}));
    c.text(String(r.per[i]),x,314,{size:14,b:1,c:r.per[i]>1?'a':'d',halo:0})});
  if(nt<r.C.length)c.text('DNA',cx(r.C.length-1)+dw/2,64,{align:'right',size:13,halo:0,b:1,c:'e'});
  c.text('changes',mx-8,314,{align:'right',size:13,c:'soft',halo:0});
  c.text(r.n+(r.n===1?' change':' changes'),12,318,{align:'left',size:21,b:1});
  const tips=N.list.filter(n=>n.leaf!=null);
  for(const n of tips){const l=n.leaf,me=l===X,y=n.y;
    if(me)c.box(tipX+6,y-17,mx-tipX-9,34,{f:'tint',s:'hue',w:2.5,r:12});
    c.text(SP[l][1],tipX+22,y+(me?Math.sin(t*4)*2:0),{size:19,halo:0});c.text(SP[l][0],tipX+38,y,{align:'left',size:15,halo:0,b:me,c:l?'ink':'soft'});
    r.C.forEach(([,col,dna],i)=>{const x=cx(i),v=col[l];
      if(dna){if(v!==col[0])c.box(x-dw/2+1,y-13,dw-2,26,{f:'ef',s:'e',w:1.5,r:5});c.text(v,x,y,{size:13,halo:0,b:v!==col[0],c:v!==col[0]?'ink':'soft'})}
      else v==='1'?c.o(x,y,8,{f:'d'}):c.o(x,y,4.5,{s:'soft',w:1.5})})}
  // where the picked animal can go
  const P=N.list.find(n=>n.leaf===X).par,dots=[];
  for(const n of N.list){if(!n.par||n===P||n.leaf===X||n.leaf===0||(n.par===P&&n.leaf!==X))continue;dots.push({x:n.par.x,y:n.y,k:n.lv.filter(l=>l!==X).sort().join('')})}
  if(on)for(const d of dots){c.o(d.x,d.y,8.5+Math.sin(t*3),{f:'card',s:'hue',w:3});c.line([[d.x-4,d.y],[d.x+4,d.y]],{s:'hue',w:2});c.line([[d.x,d.y-4],[d.x,d.y+4]],{s:'hue',w:2})}
  LAY={dots,tips,tipX};
}
const label=(r,n)=>{const a=n.ch.filter(ci=>!r.C[ci][2]),d=n.ch.length-a.length,ag=dna=>n.ch.some(ci=>!!r.C[ci][2]===dna&&r.per[ci]>1)?' again':'';
  return[a.length?r.C[a[0]][0]+(a.length>1?' +'+(a.length-1):'')+ag(false):'',d?d+' DNA'+ag(true):''].filter(Boolean).join(', ')};
function groups(c,r,p,u,t){
  seen(c,p);LAY=null;const N=r.N,cy=172,X=CODE.indexOf(p.pick),xs={};N.order.forEach((l,i)=>xs[l]=55+i*98);
  c.text('One box: an ancestor and all that came from it',300,16,{size:13,c:'soft',halo:0});
  for(const n of N.list.filter(n=>n.kids.length&&n.par).sort((a,b)=>b.h-a.h)){const pad=42+2.5*n.h,hh=40+22*n.h,x0=xs[n.lv[0]]-pad,x1=xs[n.lv.at(-1)]+pad,s=label(r,n),again=/again/.test(s);
    c.box(x0,cy-hh,x1-x0,2*hh,{f:'df',al:.45,r:18});c.box(x0,cy-hh,x1-x0,2*hh,{s:again?'a':'d',w:again?2.5:2,dash:again?[6,5]:null,r:18});
    s&&c.text(s,x0+10,cy-hh+11,{align:'left',size:12,halo:0,b:1,c:again?'a':'ink'})}
  for(const n of N.list.filter(n=>n.leaf!=null)){const l=n.leaf,x=xs[l],k=n.ch.filter(ci=>r.per[ci]>1).length,s=k?k+' again':label(r,n);
    if(l===X)c.o(x,cy-4,24,{f:'tint',s:'hue',w:2.5});
    c.text(SP[l][1],x,cy-4+(l===X?Math.sin(t*4)*2:0),{size:24,halo:0});c.text(SP[l][0],x,cy+30,{size:13,halo:0,b:l===X});
    s&&c.text(s,x,cy+52,{size:12,halo:0,b:1,c:k?'a':'soft'})}
  c.text(r.n+(r.n===1?' change':' changes'),12,324,{align:'left',size:19,b:1});
}
function letters(c,r,p,u,t){
  seen(c,p);LAY=null;const X=CODE.indexOf(p.pick),me=DNA[X];
  c.text('Letters that differ from the '+SP[X][0].toLowerCase(),300,22,{size:15,b:1});
  r.N.order.forEach((l,i)=>{const y=66+i*42;let d=0;
    if(l===X)c.box(8,y-18,584,36,{f:'tint',s:'hue',w:2.5,r:12});
    c.text(SP[l][1],26,y,{size:19,halo:0});c.text(SP[l][0],44,y,{align:'left',size:15,halo:0,b:l===X});
    [...DNA[l]].forEach((v,j)=>{const x=172+j*42,dif=v!==me[j];d+=dif;if(dif)c.box(x-15,y-14,30,28,{f:'af',s:'a',w:2,r:6});c.text(v,x,y,{size:17,halo:0,b:dif,c:dif?'ink':'soft'})});
    c.text(l===X?'picked':d+' differ',588,y,{align:'right',size:14,halo:0,b:1,c:l===X?'hue':'ink'})});
  c.text(p.dna==='on'?'Few differences hint at a recent shared ancestor.':'The DNA column is off, so these are not counted yet.',300,322,{size:14,c:'soft',halo:0});
}
const T=(v,l)=>({v,label:SP[CODE.indexOf(v)][1]+' '+SP[CODE.indexOf(v)][0]});
const S={id:'tree',icon:'🌳',title:'Build the family tree',line:'Join six animals into a tree. The fewer changes it needs, the better. Watch out for the dolphin.',concept:['cladograms','classification'],
  ask:'Move one animal at a time. Can the tree get by with fewer changes?',point:'The tree that needs the fewest changes is our best guess. Looks can repeat when animals live the same way, so DNA and inside traits decide who belongs together.',
  params:[{id:'pick',label:'Pick one. Then tap a dot, or press ← →',options:['T','F','L','M','D'].map(T),start:'T'},
    {id:'clues',label:'Clues in the table',options:[{v:'body',label:'Inside the body'},{v:'look',label:'Outside look'}],start:'body'},
    {id:'dna',label:'DNA column',options:[{v:'off',label:'Off'},{v:'on',label:'On'}],start:'off'},
    {id:'tree',label:'Flip through all 105 possible trees',min:1,max:ALL.length,step:1,start:START,fmt:v=>'tree '+v}],
  run,step,move,trees:{TRUE,TRAP,START},
  views:[{id:'tree',icon:'🌳',label:'Tree',draw:treeView,tap},{id:'groups',icon:'🫧',label:'Groups',draw:groups,tap},{id:'letters',icon:'🧬',label:'Letters',draw:letters,tap}],
  graph(c,r){const W=c.W,H=c.H,L=26,R=W-10,Tp=62,B=H-42,k=[];for(let v=r.min;v<=r.max;v++)k.push(v);const bw=(R-L)/k.length,top=Math.max(...k.map(v=>r.hist[v]||0));
    c.text('All 105 possible trees',L,13,{align:'left',size:13,halo:0});
    k.forEach((v,i)=>{const n=r.hist[v]||0,h=n/top*(B-Tp),x=L+i*bw,me=v===r.n;
      c.box(x+2,B-h,bw-4,h,{f:me?'hue':'df',s:me?'ink':'d',w:me?2.5:1,r:4});n&&c.text(String(n),x+bw/2,B-h-9,{size:12.5,halo:0,c:'soft'});
      c.text(String(v),x+bw/2,B+12,{size:12.5,halo:0,b:me});if(me){c.text('▼ yours',x+bw/2,34,{size:13,b:1});c.line([[x+bw/2,44],[x+bw/2,B-h-(n?19:2)]],{s:'ink',w:1.5,dash:[3,4]})}});
    c.line([[L,B],[R,B]],{s:'soft',w:1.5});c.text('changes needed (left is better)',(L+R)/2,B+30,{size:12.5,halo:0})},
  graphAlt:'How many changes each of the 105 possible trees needs, with your tree marked',
  chips(r){return[['Changes needed',String(r.n)],['Fewest possible',String(r.min)],['Changing 2+ times',r.rep+(r.rep===1?' column':' columns')],['Tree',r.words]]},
  say(r,p){const nm=SP[CODE.indexOf(p.pick)][0];
    return`Your tree needs ${r.n} changes. `+(r.n>r.min?`The shortest tree needs ${r.min}. ${r.rep===1?'One column has':r.rep+' columns have'} to change more than once here.`:p.clues==='look'&&p.dna==='off'?'Nothing beats it on looks. But is a dolphin a kind of fish?':'No tree needs fewer.')+` ${nm} is picked.`},
  guess:{q:'A dolphin has fins and a torpedo body, like a tuna. Who is its closest relative here?',choices:['The tuna','The mouse','The shark'],answer:1,
    from:{clues:'look',tree:TRAP,pick:'D'},to:{dna:'on',tree:TRUE},view:'tree',
    why:'The mouse. Going by looks, the dolphin sits beside the tuna. Add DNA and that tree needs 16 changes, while the tree with dolphin beside mouse needs 13. Fins and a torpedo body came twice: that shape works well for fast swimmers, whoever their ancestors were. That is convergent evolution.'},
  goals:[{goal:'Build the tree that needs the fewest changes.',use:['pick'],set:{pick:'D'},view:'tree',concept:'cladograms',
      check:r=>r.n===r.min?true:r.has('15')?'by-looks':!r.pair?'milk-twice':'order-wrong',
      hints:{'by-looks':['You put the dolphin beside the tuna. Count the filled dots they share. Now count for dolphin and mouse.','Shape is not in this table. Read the dolphin row dot by dot, and find the row that matches it best.'],
        'milk-twice':['Look under the milk column: it says 2. Milk has to appear twice on your tree. Which two animals have milk?','Give the two milk animals a branch of their own. Then milk appears once, on that branch.'],
        'order-wrong':['Mouse and dolphin are together. Now find a column with 2 under it. The animals with that dot should share one branch, with nobody else inside.','Work outward: who shares amnion with the pair? Then who shares lungs? Each one joins just outside the last.']},
      win:'4 changes, one per trait. Each trait appears once and everyone after that branch point keeps it. Only the branch points matter, not who sits next to whom at the tips.'},
    {goal:'Now only the outside look counts. Get the tree down to 3 changes.',use:['pick'],set:{clues:'look',tree:TRUE,pick:'D'},view:'tree',concept:'cladograms',
      check:r=>r.n===r.min?true:r.pair?'kept-family':'land-split',
      hints:{'kept-family':['The dolphin is still beside the mouse. In this table, what does the dolphin share with the mouse? And with the tuna?','Every column says 2: fins change once near the base and again at the dolphin. Move the dolphin so they change once.'],
        'land-split':['Frog, lizard and mouse have no dots at all. On your tree they are not one group, so the columns still change more than once.','Bring frog, lizard and mouse onto one branch, with no fin animal inside it.']},
      win:'Shortest, and wrong. Looks alone pulled the dolphin away from the mouse. Fins, a torpedo body and a back fin suit any fast swimmer, so they arose more than once.'},
    {goal:'Same looks, plus seven DNA letters. Find the shortest tree now.',use:['pick'],set:{clues:'look',dna:'on',tree:TRAP,pick:'D'},view:'tree',concept:'classification',
      check:r=>r.n===r.min?true:r.withTuna?'trust-looks':!r.pair?'wrong-partner':'rest-wrong',
      hints:{'trust-looks':['The dolphin still sits where its looks put it. Read its DNA row letter by letter. Whose row is nearly the same?','Three look columns say tuna. Seven DNA letters get a vote too. Try the dolphin among the land animals.'],
        'wrong-partner':['Closer: the dolphin is among the land animals. But its nearest partner is off. Open Letters: who differs from the dolphin by one letter?','Put the dolphin on the same small branch as the animal with the most matching letters.'],
        'rest-wrong':['Dolphin and mouse are together. Now look for a 2 under a DNA letter. The animals sharing that letter need one branch of their own.','Work outward from the pair: lizard next, then frog, then tuna.']},
      win:'13 changes. The dolphin is classed with the mouse, as a mammal, because groups follow ancestry. Its fish look is a repeat: the three look columns each change twice, and that still costs less.'}],
  real:{text:['Real: the traits in both tables, and the result. Genes place dolphins and whales inside the mammals, and their fins and body shape arose separately from those of fish. The counting rule is the one used in research (Fitch 1971), and all 105 possible trees are counted, so the "fewest possible" is exact.','For show: the seven DNA letters are made up to match what real genes say; real studies compare thousands of letters, and real data rarely fit this neatly. The shark is fixed as the outside animal that shows the older state. Counting changes is one of several methods in use.'],
    sources:[['OpenStax Biology 2e: determining evolutionary relationships','https://openstax.org/books/biology-2e/pages/20-2-determining-evolutionary-relationships'],['Fitch 1971: minimum change for a specific tree','https://doi.org/10.2307/2412116'],['Felsenstein 1978: the number of evolutionary trees','https://doi.org/10.2307/2412810']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
