(()=>{
/* Age pyramids, 50 years ahead. Nothing here is random: the same settings always give the same picture.

   METHOD: the cohort-component projection, the method the UN uses for World Population Prospects
   (Preston, Heuveline & Guillot 2001, "Demography", ch. 6). 21 age groups of 5 years (0-4 ... 100+), two sexes, steps of 5 years.
     survive   N[x+5](t+5) = N[x](t) * L[x+5]/L[x]            (L = person-years lived in the group, from the life table)
     births    B = sum over ages 15-49 of  5 * F[x] * (W[x](t)+W[x](t+5))/2,  F[x] = TFR * share[x] / 5
               105 boys per 100 girls (UN WPP: sex ratio at birth about 1.05); babies survive to age 0-4 with L[0]/5
     moves     net migrants in 5 years = rate/1000 * 5 * people(t), shared out by age (mostly young adults), added at the end of the step

   DEATHS BY AGE: Siler's three-part curve (Siler 1979, Ecology 60:750): m(x) = a1*exp(-b1*x) + a2 + a3*exp(b3*x)
   (infant deaths that fade, a flat part, and the Gompertz rise with age). Two sets of numbers, a hard one (life expectancy near 40) and an
   easy one (near 90); the five numbers slide between them on a log scale until the life table gives the life expectancy asked for.
   Gompertz slope 0.075 to 0.115 a year is the usual human range (death rates double every 6 to 9 years).
   Women live 5 years longer than men (UN WPP 2024, world: 75.9 against 70.5 years).

   BIRTHS BY AGE (share of all births to mothers 15-19 ... 45-49): rounded, mean age of mothers about 28 (UN WPP 2024, world: 28).
   WHO MOVES (share by age 0-4 ... 65-69): rounded from the usual shape, a peak at 20-34 with some young children (Rogers & Castro 1981).

   THE THREE STARTS are not countries. Each is made by running this same model through a typical past (see START below),
   and is then checked against UN 2024 numbers for real places of that kind in tests and in the "What is real here?" box. */
const N=21,GAP=2.5,SRB=1.05;
const HARD=[.25,1.2,.008,4e-4,.075],EASY=[.004,2,1e-4,2e-6,.115];
const FERT=[0,0,0,.08,.24,.27,.21,.13,.06,.01],MOVE=[.07,.06,.05,.08,.18,.20,.14,.09,.05,.03,.02,.01,.01,.01];
const sum=a=>a.reduce((x,y)=>x+y,0);
function siler(s){
  const[a1,b1,a2,a3,b3]=HARD.map((v,i)=>v*Math.pow(EASY[i]/v,s));
  const l=x=>Math.exp(-(a1/b1*(1-Math.exp(-b1*x))+a2*x+a3/b3*(Math.exp(b3*x)-1)));
  const L=[];for(let i=0;i<N;i++){const top=i===N-1?130:i*5+5,n=(top-i*5)*10;let q=0;for(let k=0;k<n;k++)q+=l(i*5+(k+.5)/10)/10;L.push(q)}
  return{L,e0:sum(L),l}}
const TAB={};
function table(e0){const k=Math.round(Math.min(92,Math.max(35,e0))*10);if(TAB[k])return TAB[k];let a=-.4,b=1.6;for(let i=0;i<40;i++){const m=(a+b)/2;siler(m).e0<k/10?a=m:b=m}return TAB[k]=siler((a+b)/2)}
function step(m,f,tfr,e0,mig){
  const tm=table(e0-GAP).L,tf=table(e0+GAP).L,nm=Array(N).fill(0),nf=Array(N).fill(0),pop=sum(m)+sum(f);
  for(let i=0;i<N-1;i++){nm[i+1]=m[i]*tm[i+1]/tm[i];nf[i+1]=f[i]*tf[i+1]/tf[i]}
  const open=t=>t[N-1]/(t[N-2]+t[N-1]);nm[N-1]=(m[N-2]+m[N-1])*open(tm);nf[N-1]=(f[N-2]+f[N-1])*open(tf);
  let M=0;for(let i=0;i<MOVE.length;i++)for(const a of[nm,nf]){const d=Math.max(-a[i],mig/1000*5*pop*MOVE[i]/2);a[i]+=d;M+=d}
  let B=0;for(let i=3;i<10;i++)B+=tfr*FERT[i]*(f[i]+nf[i])/2;
  nf[0]+=B/(1+SRB)*tf[0]/5;nm[0]+=B*SRB/(1+SRB)*tm[0]/5;
  return{m:nm,f:nf,B,M,D:pop+B+M-sum(nm)-sum(nf)}}
/* a past: start from the steady shape for (children per woman, life expectancy), then walk through [children, life] every 5 years */
function past(tfr,e0,path){let m=Array(N).fill(1),f=Array(N).fill(1);for(let i=0;i<60;i++)({m,f}=step(m,f,tfr,e0,0));for(const[t,e]of path)({m,f}=step(m,f,t,e,0));const k=(sum(m)+sum(f))/100;return{m:m.map(v=>v/k),f:f.map(v=>v/k)}}
const ramp=(a,b,c,d,n)=>[...Array(n)].map((_,i)=>[a+(b-a)*(i+1)/n,c+(d-c)*(i+1)/n]);
const START={
  young:{...past(6,52,ramp(6,5,52,62,4)),e0:62},                                   // 6 children falling to 5 in 20 years; life 52 to 62
  middle:{...past(5.5,50,ramp(5.5,2.1,50,72,9)),e0:72},                             // 5.5 falling to 2.1 in 45 years; life 50 to 72
  old:{...past(2.6,66,[...ramp(2.6,1.4,66,78,6),...ramp(1.4,1.3,78,84,5)]),e0:84}}; // 2.6 falling to 1.3 in 55 years; life 66 to 84
function stat(m,f){
  const a=m.map((v,i)=>v+f[i]),tot=sum(a),kid=a[0]+a[1]+a[2],old=sum(a.slice(13)),work=tot-kid-old;let c=0,med=0;
  for(let i=0;i<N;i++){if(c+a[i]>=tot/2){med=i*5+5*(tot/2-c)/a[i];break}c+=a[i]}
  return{tot,kid:kid/tot*100,old:old/tot*100,work:work/tot*100,dep:(kid+old)/work*100,med,mum:sum(f.slice(3,10))}} // dep: UN "total dependency ratio", (0-14 + 65+) per 100 aged 15-64
function run(p){
  const s=START[p.type];let m=s.m,f=s.f;const snaps=[{m,f,...stat(m,f)}],flows=[];
  for(let k=0;k<10;k++){const o=step(m,f,p.tfr,s.e0+p.life*(k+.5)/10,p.mig),py=(snaps[k].tot+sum(o.m)+sum(o.f))/2*5;m=o.m;f=o.f;snaps.push({m,f,...stat(m,f)});
    flows.push({nrr:p.tfr*sum(FERT.map((x,i)=>x*table(s.e0+p.life*(k+.5)/10+GAP).L[i]/5))/(1+SRB),b:o.B/py*1000,d:o.D/py*1000,g:o.M/py*1000})} // a year, for every 1000 people; nrr = daughters per woman who live to have children, 1 = exact replacement
  let low=0;snaps.forEach((q,i)=>{if(q.dep<snaps[low].dep)low=i});
  return{snaps,flows,e0:s.e0,end:snaps[10].tot,dep0:snaps[0].dep,depEnd:snaps[10].dep,low:snaps[low].dep,lowYear:low*5,
    wide:Math.max(...snaps.flatMap(q=>[...q.m,...q.f])),top:Math.max(...snaps.map(q=>Math.max(q.tot,q.dep)))}}
const at=(r,u)=>{const x=Math.min(1,Math.max(0,u))*10,i=Math.min(9,Math.floor(x)),k=x-i,A=r.snaps[i],B=r.snaps[i+1],mix=(a,b)=>a.map((v,j)=>v+(b[j]-v)*k),m=mix(A.m,B.m),f=mix(A.f,B.f);
  return{m,f,...stat(m,f),year:Math.round(x*5),flow:r.flows[i]}};
const when=y=>y<1?'today':`in ${y} years`;
const BAND=i=>i<3?'c':i<13?'e':'a';

function pyramid(c,r,p,u,t){
  const s=at(r,u),HW=178,G=17,y0=306,bh=13.4,w=v=>v/r.wide*HW,d=c.small?12:10;
  for(let i=0;i<N;i++){const y=y0-(i+1)*bh,b=BAND(i),q=Math.sin(t*1.4-i*.55)*1.1;
    for(const[sx,v]of[[-1,s.m[i]],[1,s.f[i]]]){const ww=Math.max(0,w(v)+q);c.box(sx<0?300-G-ww:300+G,y+1,ww,bh-2,{f:b+'f',s:b,w:1.5,r:3})}}
  for(const a of[15,65])c.line([[300-G-HW,y0-a/5*bh],[300+G+HW,y0-a/5*bh]],{s:'soft',w:1.2,dash:[2,5]});
  if(u>.02){const T=r.snaps[0];for(const[sx,a]of[[-1,T.m],[1,T.f]]){const pts=[];for(let i=0;i<N;i++){const x=300+sx*(G+w(a[i]));pts.push([x,y0-i*bh],[x,y0-(i+1)*bh])}c.line(pts,{s:'ink',w:1.5,dash:[4,4]})}
    c.text('dashed: today',594,12,{align:'right',size:12,c:'soft'})}
  for(const a of[0,20,40,60,80,100])c.text(String(a),300,y0-a/5*bh-bh/2,{size:11,c:'soft',halo:0});
  c.text('men',300-G-70,12,{size:13,c:'soft'});c.text('women',300+G+70,12,{size:13,c:'soft'});
  for(const[lab,v,y,col]of[['65 +',s.old,86,'a'],['15 to 64',s.work,199,'e'],['0 to 14',s.kid,286,'c']]){c.text(lab,594,y-d,{align:'right',size:13,c:col,b:1});c.text(Math.round(v)+'%',594,y+d,{align:'right',size:14,b:1})}
  c.text(when(s.year),8,22,{align:'left',size:19,b:1});c.text(`${Math.round(s.tot)} people`,8,22+(c.small?25:23),{align:'left',size:14});
  c.text('age',300,330,{size:11,c:'soft'});
}
function person(c,x,y,kind){
  if(kind===0){c.o(x,y-4,4.5,{f:'cf',s:'c',w:2});c.box(x-4.5,y+2,9,10,{f:'cf',s:'c',w:2,r:4});return}
  const b=kind===1?'e':'a';c.o(x,y-13,6,{f:b+'f',s:b,w:2});c.box(x-6.5,y-5,13,20,{f:b+'f',s:b,w:2,r:5});
  if(kind===2)c.line([[x+9,y-2],[x+11,y+15]],{s:b,w:2.5})}
function groups(c,r,p,u,t){
  const s=at(r,u),raw=[s.kid,s.work,s.old],n=raw.map(Math.floor);[0,1,2].sort((a,b)=>(raw[b]-n[b])-(raw[a]-n[a])).slice(0,100-sum(n)).forEach(i=>n[i]++);
  const X=i=>25+Math.floor(i/5)*29,mid=(a,b)=>(X(a)+X(Math.max(a,b-1)))/2;
  for(let i=0;i<100;i++){const kind=i<n[0]?0:i<n[0]+n[1]?1:2,[a,b]=c.wob(i,t,1.3);person(c,X(i)+a,80+(i%5)*40+b,kind)}
  const bar=(a,b,y,col)=>b>a&&c.line([[X(a)-9,y],[X(b-1)+9,y]],{s:col,w:3});
  bar(0,n[0],52,'c');bar(n[0],n[0]+n[1],262,'e');bar(n[0]+n[1],100,52,'a');
  c.text(`under 15: ${n[0]}`,14,30,{align:'left',size:14,b:1,c:'c'});c.text(`65 and over: ${n[2]}`,586,30,{align:'right',size:14,b:1,c:'a'});
  c.text(`working age, 15 to 64: ${n[1]}`,mid(n[0],n[0]+n[1]),284,{size:14,b:1,c:'e'});
  c.text(`${when(s.year)}: ${Math.round(s.dep)} young and old per 100 workers`,300,318,{size:15,b:1});
}
function flows(c,r,p,u,t){
  const s=at(r,u),f=s.flow,net=f.b-f.d+f.g,k=8,x0=c.small?170:150,sign=v=>(v>=.5?'+':v<=-.5?'−':'')+Math.abs(Math.round(v));
  c.text('each year, for every 1000 people',300,18,{size:13,c:'soft'});
  const row=(y,lab,v,col,dir,sg)=>{const w=Math.min(600-x0-70,Math.abs(v)*k);c.text(lab,10,y,{align:'left',size:15,b:1});c.box(x0,y-15,Math.max(2,w),30,{f:col+'f',s:col,w:2.5,r:8});
    for(let j=0;j<Math.floor(w/26);j++){const z=((t*.25*dir+j/Math.max(1,Math.floor(w/26)))%1+1)%1;c.o(x0+8+z*(w-16),y,3.5,{f:col,al:.55*Math.sin(z*3.14)})}
    c.text((Math.abs(v)<.5?'':sg)+Math.abs(Math.round(v)),x0+Math.max(2,w)+10,y,{align:'left',size:16,b:1,c:col})};
  row(64,'births',f.b,'d',1,'+');row(112,'deaths',f.d,'soft',-1,'−');row(160,f.g<-.5?'moved away':'moved in',f.g,'b',f.g<0?-1:1,f.g<-.5?'−':'+');
  c.line([[10,190],[590,190]],{s:'line',w:1.5});
  const up=net>.5,dn=net<-.5;c.text(`${up?'▲ growing':dn?'▼ shrinking':'● steady'}: ${sign(net)} a year`,300,214,{size:18,b:1,c:up?'d':dn?'a':'ink'});
  const mum=Math.round(s.mum/r.snaps[0].mum*100);
  c.text('More women aged 15 to 49 means more births.',300,268,{size:14});c.text(`Those women: ${mum} for every 100 today.`,300,268+(c.small?27:22),{size:14,b:1});
}
const S={id:'people',icon:'👪',title:'People: the shape of a population',line:'Change births, lifespans and moves. Watch a country\'s age pyramid for 50 years.',concept:['human-population','population-growth'],
  ask:'Change the children per woman. What happens to the shape?',
  point:'A pyramid shows the future. A wide young base keeps a population growing for decades, even at two children per woman. A narrow base means ageing now and shrinking later.',
  params:[{id:'tfr',label:'Children per woman, from now on',min:.8,max:7,step:.1,start:2.1,fmt:v=>v.toFixed(1)},
    {id:'type',label:'Kind of country today',options:[{v:'young',label:'Young'},{v:'middle',label:'In between'},{v:'old',label:'Old'}],start:'young'},
    {id:'life',label:'Extra years of life by year 50',min:0,max:5,step:1,start:0,fmt:v=>'+'+v,unit:'years'},
    {id:'mig',label:'People moving in, each year',min:-5,max:20,step:1,start:0,fmt:v=>(v>0?'+':v<0?'−':'')+Math.abs(v),unit:'per 1000'}],
  time:{max:50,label:'Years from now',play:8,rest:1,fmt:v=>v<.5?'today':'+'+Math.round(v)+' years',button:'Run 50 years'},run,
  views:[{id:'pyramid',icon:'🔺',label:'Pyramid',draw:pyramid},{id:'groups',icon:'🧍',label:'100 people',draw:groups},{id:'flows',icon:'⚖️',label:'In and out',draw:flows}],
  graph(c,r,p,u){const max=[200,400,600,800,1200,1600].find(v=>v>=r.top)||2000,line=k=>r.snaps.map((q,i)=>[i*5,q[k]]);
    c.chart({x:{min:0,max:50,label:'Years from now',ticks:[0,10,20,30,40,50]},y:{min:0,max,ticks:[0,1,2,3,4].map(i=>i*max/4),fmt:v=>v>=1000?v/1000+'k':String(v),label:'Number'},
      lines:[{pts:[[0,100],[50,100]],color:'soft',dash:[2,5],w:2},{pts:line('tot'),color:'e',name:'People (today = 100)'},{pts:line('dep'),color:'a',dash:[7,4],w:2.5,name:'Young and old per 100 workers'}],cursor:u*50})},
  graphAlt:'People, and young and old per 100 workers, over 50 years',
  chips(r,p,u){const s=at(r,u);return[['People',String(Math.round(s.tot)),'(today = 100)'],['Young and old per 100 workers',String(Math.round(s.dep))],['Half are older than',Math.round(s.med)+' years']]},
  say(r,p,u){const s=at(r,u),f=s.flow,nat=f.b-f.d,net=nat+f.g,kids=p.tfr.toFixed(1);
    if(u<.03)return p.type==='young'?`Today: a wide base. ${Math.round(s.kid)} of every 100 people are under 15, so most of tomorrow's parents are already here.`:p.type==='middle'?'Today: births have just come down to about two per woman. The widest bars are teenagers and young adults.':`Today: a narrow base and a wide top. ${Math.round(s.old)} of every 100 people are 65 or over.`;
    const lead=`${when(s.year)[0].toUpperCase()+when(s.year).slice(1)}: ${Math.round(s.tot)} people for every 100 today. `;
    if(net>1)return lead+(nat<=0?'More people die than are born. Arrivals keep the total up.':f.nrr<=1.02?`Only ${kids} children per woman, yet births still beat deaths: the big young groups are now the parents, and few people are old yet.`:'Each generation is bigger than the one before, so the base keeps getting wider.');
    if(net<-1)return lead+(f.g<-.5&&nat>=0?'Births beat deaths, but more people move away.':f.nrr<1?'Each generation is smaller than the one before. The base narrows and the total falls.':'The big older groups are dying faster than babies arrive.');
    return lead+'Births, deaths and moves about balance, so the total holds steady.'},
  guess:{q:'A young country drops to 2.1 children per woman overnight: about enough to replace the parents. What does its population do next?',choices:['It stops growing right away','It keeps growing for decades','It starts to shrink'],answer:1,from:{type:'young',tfr:2.1},to:{},at:0,view:'pyramid',
    why:'Look at the dashed outline: the widest bars were children. They all grow up and have about two children each, while few people are old enough to die. So births beat deaths for decades. This push is called population momentum.'},
  goals:[{goal:'This young country is at 2.1 and still grows. Make it end the 50 years about the size it is today: 95 to 105 people.',use:['tfr'],set:{type:'young',tfr:2.1},view:'pyramid',concept:'human-population',
      check:(r,p)=>Math.abs(r.end-100)<=5?true:p.tfr>2.15?'more-births':p.tfr>=1.95?'replacement-means-stop':r.end>105?'too-many':'too-few',
      hints:{'replacement-means-stop':['Two children replace two parents. But how many parents are coming? Look at the wide bars under 15 today.','Those children all become parents. Even at two each, births beat deaths for decades. Try going below 2.1.'],
        'more-births':['More children per woman makes the base wider and the total bigger. Which way makes each generation smaller?'],
        'too-many':['Growth has slowed, but it still ends above 105. The big young groups are still having their children.','Go a little lower, and watch the People number.'],
        'too-few':['Now it ends below 95. You went past the balance point.','Come back up a step or two.']},
      win:'It took about 1.3 or 1.4 children per woman, far below 2.1, to cancel the push from so many young people. That push is population momentum.'},
    {goal:'Births just fell to 1.5 per woman here. Find the year when 100 workers support the fewest young and old.',use:['time'],set:{type:'middle',tfr:1.5},at:0,view:'groups',concept:'human-population',
      check:(r,p,u)=>at(r,u).dep<=r.low+1.2?true:u*50<r.lowYear?'too-early':'too-late',
      hints:{'too-early':['The load is still falling. Fewer babies means fewer children to support, with the same workers. Keep going.','Follow the dashed "Young and old" line on the graph. Where is its lowest point?'],
        'too-late':['You have passed the low point. The big working groups are now crossing 65.','Go back to where the dashed "Young and old" line on the graph is lowest.']},
      win:'Fewer births lighten the load at first: fewer children, same workers. Later the big groups grow old, with fewer workers behind them, and the load climbs.'},
    {goal:'Births stay at 1.3 here. Using only people moving in, end the 50 years about the size of today: 95 to 105 people.',use:['mig'],set:{type:'old',tfr:1.3},view:'flows',concept:'human-population',
      check:(r,p)=>Math.abs(r.end-100)<=5?true:p.mig<0?'moving-away':r.end<95?'too-few':'too-many',
      hints:{'moving-away':['People are moving away now, so the total falls faster. Slide the other way.'],
        'too-few':['It still ends below 95. Compare the deaths bar with births and arrivals together.','Add arrivals until births plus arrivals match deaths.'],
        'too-many':['Now it ends above 105. Arrivals are mostly young adults, and they have children here too.','Ease back a step.']},
      win:'About 6 or 7 arrivals per 1000 a year held the total. But the young and old per 100 workers still rose: people who arrive grow old too.'}],
  real:{text:['Real: the method. Each group of people moves up 5 years, some die, women aged 15 to 49 have babies (105 boys for every 100 girls), and people move in or out. This is how the United Nations makes its own projections. "Young and old per 100 workers" is the UN total dependency ratio: under 15 plus 65 and over, for every 100 people aged 15 to 64. "Workers" is shorthand: not everyone of that age has a job, and many older people do work or care for others.',
      'The three starting shapes are not real countries. Each was made by running the same model through a typical past. They land close to real places in the UN 2024 numbers. Half of the people are under about 18 in the young one, 28 in the in-between one and 49 in the old one.',
      'For show: the chance of dying at each age follows a smooth textbook curve fitted to the life expectancy, not a real country\'s table. Women live 5 years longer than men. The ages of mothers and of people who move are fixed, rounded patterns. Real birth rates change slowly, not overnight. And 2.1 only replaces the parents where few children die: in the young country here it takes about 2.4.'],
    sources:[['United Nations: World Population Prospects 2024','https://population.un.org/wpp/'],['OpenStax Biology 2e: human population growth','https://openstax.org/books/biology-2e/pages/45-5-human-population-growth'],['Our World in Data: age structure','https://ourworldindata.org/age-structure']]}};
S.model={table,stat,START,at};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
