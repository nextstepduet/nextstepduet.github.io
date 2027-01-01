(()=>{
/* One island of rabbits, grown four ways, and one pond of fish, counted by marking.
   Time is in years. r = (births - deaths) / 100 is the growth for each rabbit each year.
     none:     dN/dt = r N                           exponential growth (Malthus 1798)
     room:     dN/dt = r N (1 - N/K)                 logistic growth (Verhulst 1838); fastest at N = K/2
     late:     dN/dt = r N (1 - N(t - TAU)/K)        logistic with a delay (Hutchinson 1948). It overshoots when
                                                     r*TAU > 1/e and never settles when r*TAU > pi/2 (May 1973)
     predator: dN/dt = r N - A N P,  dP/dt = C N P - M P    Lotka 1925, Volterra 1926. Balance point N* = M/C = 200
                                                     rabbits, P* = r/A foxes; the fox peak trails the rabbit peak
   Pond: Lincoln-Petersen estimate, total = marked x caught / marked again. Each net takes the fish nearest one spot;
   the fish then move to new random places, so the second net is a fair sample (hypergeometric).
   Sources: OpenStax Biology 2e 45.1, 45.3, 45.6. K, TAU, A, C, M and the start numbers are made up for a clear picture. */
const K=500,TAU=4,A=.02,C=.0025,M=.5,YEARS=40,DT=.01,EVERY=20,FISH=400,TRIES=30,LO=.8*FISH,HI=1.2*FISH;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const SEED=typeof location==='object'?(+new URLSearchParams(location.search).get('seed')||1):1;
/* small repeatable random numbers (mulberry32) */
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function grow(p){
  const r=(p.b-p.d)/100,mode=p.limit,fox=mode==='predator',steps=Math.round(YEARS/DT),lag=Math.round(TAU/DT);
  let N=fox?300:10,P=fox?10:0;const hist=[N],Ln=[[0,N]],Lp=[[0,P]];
  const f=(n,q)=>mode==='none'?[r*n,0]:mode==='room'?[r*n*(1-n/K),0]:[r*n-A*n*q,C*n*q-M*q];
  for(let i=1;i<=steps;i++){
    if(mode==='late')N+=DT*r*N*(1-hist[Math.max(0,i-1-lag)]/K);
    else{const a=f(N,P),b=f(N+DT/2*a[0],P+DT/2*a[1]),c=f(N+DT/2*b[0],P+DT/2*b[1]),d=f(N+DT*c[0],P+DT*c[1]);N+=DT/6*(a[0]+2*b[0]+2*c[0]+d[0]);P+=DT/6*(a[1]+2*b[1]+2*c[1]+d[1])}
    if(N<1)N=0;if(P<1)P=0;if(N>1e9)N=1e9;hist.push(N);
    if(i%EVERY===0){Ln.push([i*DT,N]);Lp.push([i*DT,P])}
  }
  const tops=L=>{const o=[];for(let i=1;i<L.length-1;i++)if(L[i][1]>L[i-1][1]&&L[i][1]>=L[i+1][1])o.push(L[i][0]);return o};
  return{mode,rate:r,Ln,Lp,topN:tops(Ln),topP:tops(Lp),end:Ln.at(-1)[1]}}

/* one catch: where every fish is for net 1 (a) and, after mixing, for net 2 (b) */
const POND=[16,50,568,250];
function oneCatch(k,n){
  const rnd=dice(SEED*1000+k),ax=[],ay=[],bx=[],by=[];
  for(let i=0;i<FISH;i++){ax.push(POND[0]+POND[2]*rnd());ay.push(POND[1]+POND[3]*rnd());bx.push(POND[0]+POND[2]*rnd());by.push(POND[1]+POND[3]*rnd())}
  const spot=()=>[POND[0]+POND[2]*(.28+.44*rnd()),POND[1]+POND[3]*(.3+.4*rnd())],c1=spot(),c2=spot();
  const net=(X,Y,c)=>{const d=X.map((x,i)=>[(x-c[0])**2+(Y[i]-c[1])**2,i]).sort((a,b)=>a[0]-b[0]),inn=new Uint8Array(FISH);for(let j=0;j<n;j++)inn[d[j][1]]=1;return{inn,rad:Math.sqrt(d[n-1][0])+5}};
  const n1=net(ax,ay,c1),n2=net(bx,by,c2);let R=0;for(let i=0;i<FISH;i++)R+=n1.inn[i]&n2.inn[i];
  return{M:n,C:n,R,est:R?n*n/R:null,ax,ay,bx,by,c1,c2,n1,n2}}
function run(p){
  const g=grow(p),tries=[];for(let k=0;k<TRIES;k++){const c=oneCatch(k,p.net);tries.push({M:c.M,C:c.C,R:c.R,est:c.est})}
  return{...g,tries,within:tries.filter(x=>x.est!=null&&x.est>=LO&&x.est<=HI).length,blank:tries.filter(x=>!x.R).length}}

const at=(r,u)=>{const n=r.Ln.length-1,i=Math.min(n,Math.round(u*n)),a=Math.max(0,i-1),b=Math.min(n,i+1);return{yr:u*YEARS,N:r.Ln[i][1],P:r.Lp[i][1],dN:r.Ln[b][1]-r.Ln[a][1],dP:r.Lp[b][1]-r.Lp[a][1]}};
const k1=v=>v===1000?'1k':String(v); // short, so it clears the sideways axis name on a phone
const num=v=>v>=1e9?'over a billion':v>=1e6?(v/1e6).toFixed(1)+' million':v>=1e4?Math.round(v/1e3)+' thousand':String(Math.round(v));

/* which picture is showing, and which of the 30 catches; "Run it again" brings the next catch */
let VIEW='field',tryNo=0,lastU=1,memo={};
for(let k=0;k<TRIES;k++)if(oneCatch(k,40).R>=3){tryNo=k;break} // open on a catch that gives an answer
const now=p=>{const k=tryNo%TRIES,key=k+'|'+p.net;if(memo.key!==key)memo={key,c:oneCatch(k,p.net)};return memo.c};

function rabbit(c,x,y){c.line([[x+2,y-3],[x+1,y-11]],{s:'c',w:2.6});c.line([[x+5,y-3],[x+7,y-10]],{s:'c',w:2.6});c.el(x,y,7.5,5.2,{f:'cf',s:'c',w:1.6});c.o(x-7.5,y-1,2.2,{f:'card',s:'c',w:1})}
function foxy(c,x,y){c.line([[x-9,y+1],[x-22,y-5]],{s:'a',w:5.5});c.el(x,y,11,6,{f:'af',s:'a',w:1.8});c.line([[x+7,y-9],[x+20,y-1],[x+8,y+4]],{f:'af',s:'a',w:1.8,close:true});c.line([[x+7,y-9],[x+6,y-15],[x+11,y-8]],{f:'a',s:'a',w:1.5,close:true})}
function field(c,r,p,u,t){
  VIEW='field';S.graphTime=true;const s=at(r,u),fox=r.mode==='predator',room=r.mode==='room'||r.mode==='late';
  c.box(8,50,584,282,{f:'df',r:18});
  const grass=Math.round(80*(1-.92*(room?clamp(s.N/K):0)));
  for(let i=0;i<grass;i++){const x=22+c.rnd(i+900)*556,y=70+c.rnd(i+950)*250;c.line([[x-5,y-6],[x-1,y],[x,y-9],[x+1,y],[x+5,y-6]],{s:'d',w:1.8,al:.55})}
  const n=Math.min(260,Math.ceil(s.N/4)),L=[];
  for(let i=0;i<n;i++){const[a,b]=c.wob(i,t*1.6,1.6);L.push([72+c.rnd(i*2+2)*246+b,26+c.rnd(i*2+1)*548+a,0])}
  if(fox)for(let i=0;i<Math.min(60,Math.round(s.P));i++){const[a,b]=c.wob(i+400,t,2.5);L.push([74+c.rnd(i*2+702)*240+b,36+c.rnd(i*2+701)*528+a,1])}
  L.sort((a,b)=>a[0]-b[0]).forEach(([y,x,k])=>k?foxy(c,x,y):rabbit(c,x,y));
  c.text(s.N<1?'no rabbits left':num(s.N)+' rabbits',fox?190:300,25,{size:21,b:1,c:'c'});
  if(fox)c.text(Math.round(s.P)+(Math.round(s.P)===1?' fox':' foxes'),420,25,{size:21,b:1,c:'a'});
  c.text('year '+Math.round(s.yr),14,25,{align:'left',size:14,c:'soft'});
  if(s.N>1040)c.text('too many to draw',300,190,{size:20,b:1});
  c.text(fox?'one shape = 4 rabbits, or 1 fox':'one shape = 4 rabbits',582,318,{align:'right',size:13,c:'soft',halo:'df'});
  if(room)c.text(grass<12?'the grass is nearly gone':'food for 500',18,318,{align:'left',size:14,b:1,c:'d',halo:'df'});
}
const ease=k=>k*k*(3-2*k);
function pond(c,r,p,u,t){
  VIEW='catch';S.graphTime=false;if(u<.02&&lastU>=.02)tryNo++;lastU=u;
  const g=now(p),e=ease(clamp((u-.4)/.28)),k1=ease(clamp(u/.2)),k2=ease(clamp((u-.7)/.18)),marked=u>=.2,counted=u>=.9;
  c.box(POND[0]-8,POND[1]-8,POND[2]+16,POND[3]+16,{f:'ef',s:'e',w:2,r:26});
  c.x.save();c.x.beginPath();c.x.roundRect(POND[0]-7,POND[1]-7,POND[2]+14,POND[3]+14,25);c.x.clip();
  const r1=g.n1.rad*k1,r2=g.n2.rad*k2;
  if(u<.4)c.fade(1-clamp((u-.3)/.1),()=>{c.o(g.c1[0],g.c1[1],r1,{f:'card',al:.5});c.o(g.c1[0],g.c1[1],r1,{s:'ink',w:2.5,dash:[7,5]})});
  if(u>=.7){c.o(g.c2[0],g.c2[1],r2,{f:'card',al:.5});c.o(g.c2[0],g.c2[1],r2,{s:'ink',w:2.5,dash:[7,5]})}
  for(let pass=0;pass<2;pass++)for(let i=0;i<FISH;i++){
    const m=g.n1.inn[i];if(!!m!==!!pass)continue;const[a,b]=c.wob(i,t,2),x=lerp(g.ax[i],g.bx[i],e)+a,y=lerp(g.ay[i],g.by[i],e)+b;
    if(m&&marked){if(counted&&g.n2.inn[i])c.o(x,y,8.5,{s:'ink',w:2});c.box(x-4.2,y-4.2,8.4,8.4,{f:'a',s:'ink',w:1.2,r:1.5})}
    else{const inNet=!marked&&m&&Math.hypot(g.ax[i]-g.c1[0],g.ay[i]-g.c1[1])<=r1;c.line([[x-4,y],[x-7.5,y-3],[x-7.5,y+3]],{f:'e',s:'e',w:1,close:true});c.el(x,y,4.6,2.8,{f:inNet?'e':'card',s:'e',w:1.5})}}
  c.x.restore();
  const step=u<.2?'1. Catch some':u<.4?'2. Mark them and let them go':u<.7?'3. Wait while they mix':u<.9?'4. Catch again':'5. Count the marked ones in the net';
  c.text(step,14,22,{align:'left',size:17,b:1});
  if(marked&&!c.small){c.box(478,15,10,10,{f:'a',s:'ink',w:1.2,r:1.5});c.text('marked',492,21,{align:'left',size:13,c:'soft'});c.el(558,21,4.6,2.8,{f:'card',s:'e',w:1.5});c.text('not',567,21,{align:'left',size:13,c:'soft'})}
  if(counted)c.text(g.R?`${g.M} marked × ${g.C} caught ÷ ${g.R} marked again = ?`:'No marked fish in the net: no answer this time',300,322,{size:c.small?15:17,b:1});
  else c.text(marked?`${g.M} fish now carry a mark (the squares)`:'How many fish live here? Nobody can count them all.',300,322,{size:15,c:'soft'});
}
function catchGraph(c,r,p,u){
  const k=tryNo%TRIES;
  c.chart({x:{min:0,max:TRIES+1,ticks:[1,10,20,30],label:'30 catches: ● in the band, ○ outside, × none'},y:{min:0,max:1000,ticks:[0,200,400,600,800,1000],fmt:k1,label:'Estimate'},
    bands:[{from:LO,to:HI,color:'df'}],lines:[{pts:[[0,FISH],[TRIES+1,FISH]],color:'d',dash:[3,5],w:2,name:'Really there: 400 (band: within 20%)'}]});
  const m=c.map;r.tries.forEach((x,i)=>{const X=m.px(i+1),me=i===k&&u>=.9,good=x.est!=null&&x.est>=LO&&x.est<=HI;
    if(i===k&&u<.9)return c.text('?',X,m.py(FISH),{size:15,b:1});
    if(x.est==null)c.text('×',X,m.py(40),{size:15,b:1,halo:0,c:'a'});
    else if(x.est>1000)c.text('▲',X,m.py(985),{size:12,halo:0,c:'a'});
    else c.o(X,m.py(x.est),me?5.5:3.6,good?{f:'d'}:{f:'card',s:'a',w:2});
    if(me){const y=x.est==null?m.py(40):m.py(Math.min(985,x.est));c.o(X,y,10,{s:'ink',w:2});c.text('this catch',X+(i>TRIES/2?-14:14),y+(y<m.T+30?14:-14),{size:12.5,b:1,align:i>TRIES/2?'right':'left'})}});
}
function sayField(r,p,u){
  const s=at(r,u),g=p.b-p.d,rt=r.rate*TAU;
  if(s.N<1)return r.mode==='predator'?'The rabbits are gone. With nothing to eat, the foxes go too.':'More died than were born, year after year. None are left.';
  if(g===0&&r.mode!=='predator')return'Births equal deaths, so the number does not change, whatever it is.';
  if(g<0&&r.mode==='predator')return'Even without foxes, more rabbits die than are born. The foxes only speed up the fall.';
  if(g<0)return`More die than are born: ${-g} fewer for every 100 each year. The number shrinks, and food has nothing to do with it.`;
  if(r.mode==='none')return`Births beat deaths by ${g} per 100 a year. More rabbits have more babies, so the curve keeps getting steeper.`;
  if(r.mode==='room')return s.N<.2*K?'Few rabbits and plenty of food. For now they grow as if there were no limit.':s.N<.8*K?'Growth is fastest near 250, half of what the island can feed. After that, each rabbit gets less.':'Food is short, so fewer are born and more die. Births and deaths even out near 500, the carrying capacity.';
  if(r.mode==='late')return !r.topN.length?'Growth is slow enough that a 4 year delay hardly matters. The number creeps up toward 500 with no big swing.':s.yr<r.topN[0]&&s.N<1.05*K?'No shortage is felt yet, so they keep growing. The bill comes 4 years late.':s.N>1.05*K&&s.dN<0?'Now the crowding of 4 years ago hits. The number is falling fast.':s.N>1.05*K?'They shot past 500, because the food shortage is only felt 4 years later. A crash is on its way.':s.N<.8*K&&s.dN<0?'The crowding of 4 years ago still bites. The number falls below what the island could feed.':rt>1.571?'The island answers 4 years late, so the number swings above and below 500 and never settles.':'The island answers 4 years late, so the number swings around 500, a little less each time.';
  if(s.P<1)return'The foxes have died out. Nothing eats the rabbits now.';
  return s.dN>=0&&s.dP>=0?'Plenty of rabbits, so the foxes raise more cubs. Both are rising.':s.dN<0&&s.dP>=0?'So many foxes that rabbits are eaten faster than they breed. Rabbits fall, foxes still rise.':s.dN<0?'Too few rabbits to feed all the foxes. Now the foxes fall as well.':'With few foxes left, the rabbits recover. The foxes will follow, a few years behind.'}
function sayCatch(r,p,u){
  const g=now(p);
  return u<.2?`The first net comes up with ${g.M} fish.`:u<.4?'Each one gets a mark and goes back in the water.':u<.7?'Wait. The marked fish spread out among the others.':u<.9?`The second net catches ${g.C} fish.`:
    g.R?`${g.R} of the ${g.C} in the net carry a mark. If the net is a fair sample, the same share of the whole pond is marked. Work out the total, then find this catch on the graph.`:'Not one marked fish came back, so this catch cannot give a number. A bigger net brings more marks back.'}

const S={id:'population',icon:'🐇',title:'Populations: grow, level off, swing',line:'Grow rabbits with and without limits, add foxes, then count a pond by marking fish.',concept:['population-growth','community'],
  ask:'Change one thing. What happens to the number?',point:'With nothing in the way, growth feeds itself. A limit bends the curve flat, a delay makes it swing, and predator and prey chase each other. To count what you cannot see, mark some and see what share comes back.',
  params:[{id:'b',label:'Births per 100 each year',min:0,max:60,step:2,start:40},
    {id:'d',label:'Deaths per 100 each year',min:0,max:60,step:2,start:10},
    {id:'limit',label:'What holds them back',options:[{v:'none',label:'Nothing'},{v:'room',label:'Food for 500'},{v:'late',label:'Food, felt late'},{v:'predator',label:'Foxes'}],start:'room'},
    {id:'net',label:'Fish in each net',min:10,max:200,step:10,start:40}],
  time:{max:YEARS,label:'Time',play:8,button:'Run it again',fmt:v=>VIEW==='catch'?(v<8?'net 1':v<16?'marking':v<28?'mixing':v<36?'net 2':'counting'):'year '+Math.round(v)},run,
  views:[{id:'field',icon:'🐇',label:'Island',draw:field},{id:'catch',icon:'🎣',label:'Count a pond',draw:pond}],
  graph(c,r,p,u){
    if(VIEW==='catch')return catchGraph(c,r,p,u);
    const fox=r.mode==='predator',room=r.mode==='room'||r.mode==='late',s=at(r,u),cut=L=>L.map(([a,b])=>[a,Math.min(b,1150)]);
    c.chart({x:{min:0,max:YEARS,ticks:[0,10,20,30,40],label:'Years'},y:{min:0,max:1000,ticks:[0,250,500,750,1000],fmt:k1,label:fox?'Animals':'Rabbits'},
      lines:[...(room?[{pts:[[0,K],[YEARS,K]],color:'d',dash:[3,5],w:2,name:'Food for 500'}]:[]),{pts:cut(r.Ln),color:'c',name:'Rabbits'},...(fox?[{pts:r.Lp.map(([a,b])=>[a,b*10]),color:'a',dash:[8,4],w:2.5,name:'Foxes × 10'}]:[])],cursor:u*YEARS});
    if(s.N>1000)c.text('off the chart: '+num(s.N),c.map.R-4,c.map.T+10,{size:12.5,align:'right',b:1})},
  graphAlt:'On the island: rabbits, and foxes if there are any, over 40 years. At the pond: 30 estimates of the number of fish beside the real number.',
  chips(r,p,u){
    if(VIEW==='catch'){const g=now(p);return[['Marked and let go',u>=.2?g.M:'…'],['Second net',u>=.7?g.C:'…'],['Marked again',u>=.9?g.R:'…'],['Catch',`${tryNo%TRIES+1} of ${TRIES}`]]}
    const s=at(r,u),g=p.b-p.d;return[['Rabbits',num(s.N)],[r.mode==='room'||r.mode==='late'?'Growth with plenty of food':'Births minus deaths',(g>0?'+':g<0?'−':'')+Math.abs(g)+' per 100'],r.mode==='predator'?['Foxes',Math.round(s.P)]:['Year',Math.round(s.yr)]]},
  say:(r,p,u)=>VIEW==='catch'?sayCatch(r,p,u):sayField(r,p,u),
  guess:{q:'Ten rabbits land on an island with food for 500. How will their number change over 40 years?',choices:['Up in a straight line','Faster and faster, without end','Slowly, then fast, then levelling off'],answer:2,from:{limit:'room'},to:{},at:0,view:'field',
    why:'At first more rabbits mean more babies, so growth speeds up. Past about 250 growth slows: each rabbit gets less food, so fewer are born and more die. Near 500, births equal deaths and the curve goes flat. That top line is the carrying capacity.'},
  goals:[{goal:'Nothing holds these rabbits back, and 40 are born per 100 each year. Make the number stay the same.',use:['d'],set:{limit:'none'},view:'field',concept:'population-growth',
      check:(r,p)=>p.d===p.b?true:p.d<p.b?'still-more-born':'more-die',
      hints:{'still-more-born':['It still climbs. Each year, more are born than die. What would cancel 40 births?','Growth is births minus deaths. Fewer births is not the only way to get zero.'],'more-die':['Now it shrinks: more die than are born. Steady is not the same as falling.','Come back until deaths match births exactly.']},
      win:'Births equal deaths, so nothing changes. A steady population is not one where nobody is born or dies. The same balance holds a crowded island at its carrying capacity.'},
    {goal:'Foxes have arrived. Stop on a year when the foxes are at a peak.',use:['time'],set:{limit:'predator'},at:0,view:'field',concept:'community',
      check:(r,p,u)=>{const y=u*YEARS,s=at(r,u);return r.topP.some(q=>Math.abs(q-y)<=1)?true:r.topN.some(q=>Math.abs(q-y)<=1.2)?'at-the-prey-peak':s.dP>=0?'foxes-still-rising':'foxes-already-falling'},
      hints:{'at-the-prey-peak':['This is where the rabbits peak. The foxes are eating well and still climbing. Look at the dashed line.','Predators do not peak with their food. They peak a little after it. Move on a few years.'],'foxes-still-rising':['The foxes are still going up here. Follow the dashed line to its top.','Find where the dashed fox line turns over. It is after a rabbit peak, not on it.'],'foxes-already-falling':['The foxes are already going down here: the rabbits ran short. Go back to where the dashed line turned.','The top of the fox line comes a few years after the rabbits start to fall.']},
      win:'The fox peak comes a few years after the rabbit peak. Even as rabbits start to fall, there are still enough to raise more cubs. So the predator trails its prey.'},
    {goal:'Pick a net that gets at least 24 of the 30 counts into the shaded band. Keep it to 150 fish or fewer.',use:['net'],set:{net:20},view:'catch',concept:'population-growth',
      check:(r,p)=>p.net>150?'more-work-than-needed':r.within>=24?true:r.blank>=3?'no-marks-came-back':'few-marks-came-back',
      hints:{'no-marks-came-back':['Look at the × marks: those nets brought back no marked fish, so there was nothing to divide by. Why so few?','You mark only a small share of 400. What would put more marks into the second net?'],'few-marks-came-back':['The dots are spread wide. When only a few marks come back, one fish more or less changes the answer a lot.','The answer divides by the marks that come back. A bigger net makes that number larger and steadier.'],'more-work-than-needed':['That works, but you are netting nearly half the pond, twice. A count should be less work than that.','Slide down until the dots just start to leave the band, then go back one step.']},
      win:'With a small net, luck decides how many marks come back, so the answer jumps around. A bigger sample brings back more marks, and the counts agree.'}],
  real:{text:['Real: these are the standard growth rules: exponential, logistic, logistic with a delay (Hutchinson) and the Lotka-Volterra rule for predator and prey. The pond uses the Lincoln-Petersen count: total = marked × caught ÷ marked again. Field biologists often use Chapman\'s version, (M+1)(C+1)/(R+1) − 1, which is fairer when few marks come back. It only works if marks stay on, marked animals mix back in, and nothing is born, dies or leaves in between.',
    'For show: every number. Growth here runs all year, so +30 per 100 builds up to about 35 more by the end of a year. Real rabbits breed much faster than 40 per 100 a year. The island that feeds 500, the 4 year delay and the fox numbers were picked so the picture fits in 40 years. Real predator and prey numbers are far messier than these smooth waves.',
    'The catches are random but repeatable: "Run it again" moves to the next of the same 30. Add ?seed=2 to the address for a different 30.'],
    sources:[['OpenStax Biology 2e: counting a population, mark and recapture','https://openstax.org/books/biology-2e/pages/45-1-population-demography'],['OpenStax Biology 2e: exponential and logistic growth','https://openstax.org/books/biology-2e/pages/45-3-environmental-limits-to-population-growth'],['OpenStax Biology 2e: predator and prey cycles','https://openstax.org/books/biology-2e/pages/45-6-community-ecology']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
