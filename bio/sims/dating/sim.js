(()=>{
/* Rock layers and radioactive clocks.
   Decay: share of parent atoms left = (1/2)^(age / half-life), so age = -half-life x log2(share left).
   Half-lives (years): carbon-14 5,730; potassium-40 1.248e9; uranium-235 7.038e8
   (OpenStax Chemistry 2e, 21.3; USGS "Radiometric time scale"; Steiger and Jager 1977 for K and U).
   The count: N = 1,000,000 atoms that were parent atoms when the clock started. How many are still parent is a binomial
   draw, done here as Poisson (rare kind under 50) or normal, from mulberry32 seeded by the count number, layer, clock
   and cliff: the same count number always gives the same reading. One-sigma error = half-life / ln2 x sqrt((N-k)/(N k)).
   A clock is "readable" when at least 1 atom in 1,000 is of each kind (parent and daughter). That rule is this model's
   own; it puts the end of carbon-14 at 10 half-lives, about 57,000 years (real labs stop near 50,000).
   What starts a clock: carbon-14 when a living thing dies, so in every layer it is read from plant or shell scraps, never from the ash or sand itself; potassium and uranium when molten rock or ash cools.
   Sand and mud are grains of older rock, so those clocks read the grains (set to 1.3 billion years), not the layer.
   Cliff 1 lies as it was laid down. In cliff 2 everything under the soil has been turned over. All ages are made up. */
const ISO={c14:{name:'carbon-14',to:'nitrogen-14',half:5730,hl:'5,730 years',tag:'C-14'},
  k40:{name:'potassium-40',to:'argon/calcium-40',half:1.248e9,hl:'1.25 billion years',tag:'K-40'},
  u235:{name:'uranium-235',to:'lead-207',half:7.038e8,hl:'704 million years',tag:'U-235'}};
const N=1e6,MIN=1000,GRAIN=1.3e9;
const LAYER={soil:{name:'Soil, charcoal',kind:'alive',fill:['df','d']},up:{name:'Upper ash',kind:'ash',fill:['inkf','soft']},mud:{name:'Fossil mud',kind:'grains',fill:['ef','e']},
  low:{name:'Lower ash',kind:'ash',fill:['inkf','soft']},sand:{name:'Sandstone',kind:'grains',fill:['cf','c']}};
const SITE={a:{order:['soil','up','mud','low','sand'],age:{soil:12e3,up:68e6,mud:71e6,low:74e6,sand:77e6}},
  b:{order:['soil','sand','up','mud','low'],age:{soil:12e3,sand:77e6,up:74e6,mud:71e6,low:68e6}}};
const BOOK={a:{},b:{}}; // the last reading for each layer, so two dates can be compared on the cliff
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const unit=y=>y>=1e9?[1e9,'billion ']:y>=1e6?[1e6,'million ']:[1,''];
const about=y=>{const[s,w]=unit(y);return(w?+(y/s).toPrecision(2):(+y.toPrecision(2)).toLocaleString('en-US'))+' '+w+'years'};
function when(est,err,yr='years'){const[s,w]=unit(est),step=10**Math.floor(Math.log10(err)),up=Math.ceil(err/step-1e-9)*step,dp=Math.max(0,Math.round(-Math.log10(step/s))),
  num=v=>(Math.round(v/step)*step/s).toLocaleString('en-US',{minimumFractionDigits:dp,maximumFractionDigits:dp});return`${num(est)} ± ${num(up)} ${w}${yr}`}
const pct=f=>f*N<.5?'none':f<.0005?'under 0.1%':(f*100).toFixed(1)+'%';

function run(p){
  const I=ISO[p.iso],L=LAYER[p.layer],site=SITE[p.site],age=site.age[p.layer],grains=L.kind==='grains'&&p.iso!=='c14',clock=grains?GRAIN:age,f=2**(-clock/I.half);
  const rng=mulberry(p.seed*7919+Object.keys(LAYER).indexOf(p.layer)*104729+Object.keys(ISO).indexOf(p.iso)*1299709+(p.site==='b'?611953:0));
  const rare=Math.min(f,1-f)*N;let c;
  if(rare<50){const lim=Math.exp(-rare);let q=1;c=-1;do{c++;q*=rng()}while(q>lim)}
  else c=Math.round(rare+Math.sqrt(N*f*(1-f))*Math.sqrt(-2*Math.log(1-rng()))*Math.cos(6.2832*rng()));
  const k=Math.min(N,Math.max(0,f<.5?c:N-c)),status=k<MIN?'gone':N-k<MIN?'young':'ok';
  const est=status==='ok'?-I.half*Math.log2(k/N):null,err=est?I.half/Math.LN2*Math.sqrt((N-k)/(N*k)):null;
  const note=status==='gone'?`no ${I.tag} left`:status==='young'?`too young for ${I.tag}`:grains?'age of grains only':when(est,err,'y');
  if(est||!BOOK[p.site][p.layer])BOOK[p.site][p.layer]=note; // a failed try does not wipe a date already found
  return{I,L,clock,f,k,status,est,err,grains,note,order:site.order,lo:-I.half*Math.log2(1-MIN/N),hi:-I.half*Math.log2(MIN/N)}}

/* ---------- the cliff ---------- */
const bandY=i=>i?[84+64*(i-1),84+64*i]:[40,84],edge=(i,x)=>bandY(i)[0]+(i?3*Math.sin(x/38+i*1.9):2*Math.sin(x/50)),W=372;
function cliff(c,r,p,u,t){
  const flip=p.site==='b';
  c.o(338,17,10,{f:'cf',s:'c',w:2});c.text(flip?'Cliff 2':'Cliff 1',8,18,{align:'left',size:14,c:'soft',halo:0});
  r.order.forEach((id,i)=>{const pts=[];for(let x=0;x<=W;x+=12)pts.push([x,edge(i,x)]);c.line([...pts,[W,340],[0,340]],{f:LAYER[id].fill[0],s:LAYER[id].fill[1],w:2,close:true})});
  r.order.forEach((id,i)=>{const[y0,y1]=bandY(i),yc=(y0+y1)/2,cur=id===p.layer;
    if(id==='soil'){for(let x=6;x<W;x+=13)c.line([[x,edge(0,x)],[x+(c.rnd(x)-.5)*7,edge(0,x)-6-c.rnd(x+1)*7]],{s:'d',w:2.5});
      for(let j=0;j<7;j++)c.at(30+j*46+c.rnd(j)*18,y0+14+c.rnd(j+9)*18,1,c.rnd(j+3)*3,()=>c.box(-6,-3.5,12,7,{f:'ink',r:1.5}))}
    if(LAYER[id].kind==='ash')for(let j=0;j<30;j++){const x=10+c.rnd(j+i*40)*(W-20),y=y0+12+c.rnd(j+i*40+70)*40;c.line([[x-3.5,y-3],[x,y+2.5],[x+3.5,y-3]],{s:'soft',w:1.6})}
    if(id==='mud'){for(let j=0;j<11;j++){const x=8+c.rnd(j+200)*(W-50),y=y0+11+c.rnd(j+230)*42;c.line([[x,y],[x+28,y]],{s:'e',w:1.6,al:.7})}
      // the fossil: a coiled shell, drawn the way it lies in the layer
      c.at(120,yc+1,1,flip?Math.PI:0,()=>{c.o(0,0,21,{f:'card',s:'ink',w:2.5});const sp=[];for(let a=0;a<=11;a+=.4)sp.push([Math.cos(a)*(1.5+a*1.75),Math.sin(a)*(1.5+a*1.75)]);c.line(sp,{s:'ink',w:2.5,curve:true});
        for(let a=5;a<11;a+=.75){const q=1.5+a*1.75;c.line([[Math.cos(a)*(q-5),Math.sin(a)*(q-5)],[Math.cos(a)*q,Math.sin(a)*q]],{s:'ink',w:1.5})}})}
    if(id==='sand')for(let j=0;j<5;j++){const k=flip?1-j/4:j/4,rad=c.lerp(1.4,5.6,k),y=y0+11+j*11;for(let x=8+c.rnd(j)*6;x<W-6;x+=rad*2+5)c.o(x,y+(c.rnd(x+j)-.5)*3,rad,{f:'c',al:.85})} // heavy grains settle first: coarse marks the side that was down
    if(cur){c.box(4,y0+5,W-8,Math.min(y1,338)-y0-9,{s:'hue',w:4,r:10});c.o(326,yc,10,{f:'card',s:'hue',w:3.5});c.o(326,yc,12+3*(1+Math.sin(t*3)),{s:'hue',w:2,al:.5});c.o(326,yc,4,{f:'hue'})}
    const d=12;c.text((cur?'▶ ':'')+LAYER[id].name,382,yc-d,{align:'left',size:14,b:cur,c:cur?'ink':'soft',halo:0});
    const note=cur?r.note:BOOK[p.site][id];if(note&&(!cur||u>.995))c.text(note,382,yc+d+1,{align:'left',size:14,b:cur,c:cur?'hue':'soft',halo:0})});
  if(u<=.995){ // going back in time: a close look at the atoms in the sample
    const f=2**(-r.clock*u/r.I.half);c.o(186,196,128,{f:'card',s:'hue',w:4});c.text(about(r.clock*u)+' on',186,112,{size:14,b:1,halo:0});c.text(pct(f)==='none'?'none left':pct(f)+' left',186,286,{size:14,b:1,halo:0,c:'a'});
    for(let i=0;i<60;i++){const x=91.5+(i%10)*21,y=146+Math.floor(i/10)*21;if(RANK[i]<f*200){const[a,b]=c.wob(i,t,1.2);c.o(x+a,y+b,7,{f:'a'})}else c.box(x-6,y-6,12,12,{s:'e',w:2,r:2,al:.8})}}
}
/* ---------- the atoms in the sample ---------- */
const RANK=[...Array(200).keys()].sort((a,b)=>SIMR(a)-SIMR(b)).reduce((o,i,k)=>(o[i]=k,o),[]);
function SIMR(i){const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function atoms(c,r,p,u,t){
  const I=r.I,el=r.clock*u,f=2**(-el/I.half),n=Math.round(f*200);
  c.o(18,22,7,{f:'a'});c.text(`${I.name}: ${n}`,32,22,{align:'left',size:14,b:1,halo:0});
  c.box(318,15,14,14,{s:'e',w:2.5,r:2});c.text(`${I.to}: ${200-n}`,340,22,{align:'left',size:14,b:1,halo:0});
  for(let i=0;i<200;i++){const x=43.5+(i%20)*27,y=50+Math.floor(i/20)*19.5;
    if(RANK[i]<n){const[a,b]=c.wob(i,t,1.2);c.o(x+a,y+b,7,{f:'a'})}else c.box(x-6,y-6,12,12,{s:'e',w:2,r:2,al:.8})}
  // the time line: where on it this clock can be read
  const X=v=>40+520*c.clamp(v),a=X(r.lo/r.clock),b=Math.max(a+4,X(r.hi/r.clock));
  c.box(40,284,520,14,{f:'softf',s:'soft',w:1.5,r:7});c.box(a,284,b-a,14,{f:'df',s:'d',w:2,r:b-a<14?2:7});
  c.line([[X(u),276],[X(u),306]],{s:'ink',w:3.5});c.o(X(u),276,5,{f:'ink'});
  c.text(u>.995?about(r.clock)+' on':about(el)+' on',300,259,{size:14,b:1});
  c.text('formed',40,324,{align:'left',size:14,c:'soft',halo:0});c.text('today',560,324,{align:'right',size:14,c:'soft',halo:0});
  c.box(c.small?178:212,318,22,12,{f:'df',s:'d',w:2,r:4});c.text('clock can be read',c.small?206:240,324,{align:'left',size:14,c:'d',halo:0});
}
/* ---------- the three clocks side by side ---------- */
function clocks(c,r,p){
  const X=y=>150+(Math.log10(y)-2)/8*432;
  for(const[v,l]of[[1e3,'1,000'],[1e6,'1 million'],[1e9,'1 billion']]){c.line([[X(v),56],[X(v),262]],{s:'line',w:1.5});c.text(l,X(v),278,{size:13,c:'soft',halo:0})}
  c.text('years',X(3e7),c.small?318:300,{size:13,c:'soft',halo:0});
  Object.entries(ISO).forEach(([id,I],j)=>{const y=72+j*66,cur=id===p.iso,lo=-I.half*Math.log2(1-MIN/N),hi=Math.min(1e10,-I.half*Math.log2(MIN/N));
    c.fade(cur?1:.55,()=>{c.text((cur?'▶ ':'')+I.tag,8,y+16,{align:'left',size:15,b:cur,halo:0});
      c.box(X(lo),y,X(hi)-X(lo),32,{f:cur?'df':'softf',s:cur?'d':'soft',w:cur?3.5:2,r:8});
      c.at(X(I.half),y+16,1,.785,()=>c.box(-6,-6,12,12,{f:'ink',r:2}))})});
  c.at(158,c.small?318:300,1,.785,()=>c.box(-5,-5,10,10,{f:'ink',r:2}));c.text('one half-life',170,c.small?318:300,{align:'left',size:13,c:'soft',halo:0});
  if(r.status==='ok'){const x=X(r.est);c.line([[x,44],[x,262]],{s:'a',w:3.5,dash:[7,5]});c.o(x,44,6,{f:'a'});c.text(r.grains?'the grains':'your date',x,24,{size:15,b:1,c:'a'})}
  else c.text(r.status==='gone'?'no date: none of it is left':'no date: too little has decayed',300,24,{size:15,b:1});
}
const curve=[],made=[];for(let x=0;x<=6.001;x+=.1){curve.push([x,100*2**-x]);made.push([x,100-100*2**-x])}
const said=(r,p)=>{const I=r.I,L=r.L;
  if(r.status==='gone')return`No ${I.name} is left in the ${L.kind==='ash'?'burned wood':'once-living scraps'} from this layer. It runs out after about ${about(r.hi)}, so the sample is older than that. Try a slower clock.`;
  if(r.status==='young')return`Almost none of the ${I.name} has decayed yet. This clock is far too slow for something so young.`;
  if(r.grains)return`The clock reads ${when(r.est,r.err)}. But mud and sand are grains of far older rock. That is the age of the grains, not of the layer.`;
  return L.kind==='alive'?`The charcoal holds ${pct(r.k/N)} of its carbon-14, about ${(r.est/I.half).toFixed(1)} half-lives. The fire burned ${when(r.est,r.err)} ago.`
    :`Of 1,000,000 ${I.name} atoms, ${(N-r.k).toLocaleString('en-US')} have decayed. The ash cooled ${when(r.est,r.err)} ago.`};

const bad=p=>p.iso==='c14'&&p.layer!=='soil';
const S={id:'dating',icon:'🪨',title:'Rock layers and fossil ages',line:'Sample a cliff layer by layer. Find out how old a fossil is, and which clock can tell you.',concept:['history-of-life','evidence-evolution'],
  ask:'Sample each layer. No date? Pick a slower clock under "More to change".',point:'The order of the layers says which is older. A radioactive clock puts years on it, if its half-life fits the age and the rock started the clock when it formed.',
  params:[{id:'layer',label:'Take a sample from',options:[{v:'soil',label:'Soil'},{v:'up',label:'Upper ash'},{v:'mud',label:'Fossil mud'},{v:'low',label:'Lower ash'},{v:'sand',label:'Sandstone'}],start:'soil'},
    {id:'iso',label:'Clock to read',options:[{v:'c14',label:'Carbon-14'},{v:'k40',label:'Potassium-40'},{v:'u235',label:'Uranium-235'}],start:'c14'},
    {id:'site',label:'Which cliff',options:[{v:'a',label:'Cliff 1'},{v:'b',label:'Cliff 2'}],start:'a'},
    {id:'seed',label:'Count number (same number, same luck)',min:1,max:20,step:1,start:1}],
  time:{max:100,label:'Time since it formed',play:4,rest:1,fmt:v=>v>99.4?'today':v<.6?'just formed':Math.round(v)+'% of the way',button:'Watch the atoms decay'},graphTime:false,run,
  views:[{id:'cliff',icon:'⛰️',label:'Cliff',draw:cliff,tap:(x,y,p)=>{const o=SITE[p.site].order,i=o.findIndex((_,i)=>y>=bandY(i)[0]&&y<bandY(i)[1]);return i<0?null:{layer:o[i]}}},
    {id:'atoms',icon:'⚛️',label:'Atoms',draw:atoms},{id:'clocks',icon:'⏳',label:'Clocks',draw:clocks}],
  graph(c,r,p,u){const x=Math.min(6,r.clock*u/r.I.half);
    c.chart({x:{min:0,max:6,label:'Half-lives passed',ticks:[0,1,2,3,4,5,6]},y:{min:0,max:100,ticks:[0,25,50,75,100],label:'Atoms (%)'},
      lines:[{pts:made,color:'e',dash:[6,5],w:2.5,name:'Daughter atoms'},{pts:curve,color:'a',name:'Parent atoms left'}],cursor:x,
      marks:u>.995&&r.status==='ok'?[{x:r.est/r.I.half,y:100*r.k/N,color:'a',label:pct(r.k/N)+' left',dy:r.k/N>.8?16:-12}]:u>.995&&r.status==='gone'?[{x:6,y:0,color:'a',label:'far off the chart',align:'right',dx:-4,dy:-30}]:[]})},
  graphAlt:'Share of parent atoms left after each half-life: half, then a quarter, then an eighth',
  chips(r,p,u){const now=u>.995;return[['Parent atoms left',now?pct(r.k/N):pct(2**(-r.clock*u/r.I.half)),now?'of 1,000,000 counted':'back then'],['Date',r.status!=='ok'?'none':when(r.est,r.err)+(r.grains?' (grains)':'')],['Half-life',r.I.hl]]},
  say(r,p,u){return u>.995?said(r,p):`${about(r.clock*u)} after the clock started, ${pct(2**(-r.clock*u/r.I.half))==='none'?'none':pct(2**(-r.clock*u/r.I.half))} of the ${r.I.name} is left.`},
  guess:{q:'Wood was buried by ash 68 million years ago. You test the wood with carbon-14, which has a half-life of 5,730 years. What will the count show?',choices:['A date near 68 million years','About half of the carbon-14 left','No carbon-14 left to count'],answer:2,
    from:{layer:'soil',iso:'c14'},to:{layer:'up'},at:1,view:'cliff',why:'Carbon-14 halves every 5,730 years. After ten halvings, about 57,000 years, less than one atom in a thousand is left. Carbon-14 suits campfires and bones from the last ice age. For dinosaur times, test the ash itself with a slow clock, like potassium-40.'},
  goals:[{goal:'Get a clear date for the upper ash bed.',use:['layer','iso'],set:{layer:'mud',iso:'c14'},view:'clocks',concept:'history-of-life',
      check:(r,p)=>bad(p)?'carbon-too-fast':r.grains?'dated-the-grains':p.layer!=='up'||r.status!=='ok'?'other-layer':true,
      hints:{'carbon-too-fast':['Nothing is left to count. Carbon-14 halves every 5,730 years. How long before it has all gone?','Carbon-14 runs out after about 57,000 years. Which clocks have a green bar that reaches much further?'],
        'dated-the-grains':['You got a number, but this layer is made of grains from much older rock. Which layers formed all at once?','Ash cools in days, so its clock starts fresh. Sample the ash, not the mud or the sand.'],
        'other-layer':['That is a different layer. The goal is the ash bed lying right on top of the fossil mud.','Choose "Upper ash", then check that the clock gives a date.']},
      win:'Potassium-40 and uranium-235 decay slowly, so they can still be read after millions of years. Ash works because its clock started the day it cooled.'},
    {goal:'Take the sample that shows the oldest this fossil could be.',use:['layer','iso'],set:{layer:'up',iso:'k40'},view:'cliff',concept:'evidence-evolution',
      check:(r,p)=>bad(p)?'carbon-too-fast':r.grains?'dated-the-grains':p.layer!=='low'||r.status!=='ok'?'younger-side':true,
      hints:{'younger-side':['This layer lies above the fossil, so it was laid down later. It gives the youngest the fossil could be. Which layer was there first?','In a stack nobody has disturbed, each layer is older than the one on top of it. Go below the fossil.'],
        'dated-the-grains':['That number is the age of the grains, washed in from far older rock. It is not when this layer was laid down.','You need a layer whose clock started when it formed. Which kind of layer here came out of a volcano?'],
        'carbon-too-fast':['No carbon-14 is left in rock this old, so there is no date at all.','The layer may be right. Read it with a slower clock.']},
      win:'The fossil lies between two ash beds: younger than about 74 million years, older than about 68 million. Two dated layers fence in one that cannot be dated itself.'},
    {goal:'Cliff 2 was bent by mountain building. Again, take the sample that shows the oldest the fossil could be.',use:['layer','iso'],set:{site:'b',layer:'low',iso:'k40'},view:'cliff',concept:'evidence-evolution',
      check:(r,p)=>bad(p)?'carbon-too-fast':r.grains?'dated-the-grains':p.layer!=='up'||r.status!=='ok'?'trusted-position':true,
      hints:{'trusted-position':['This is not the older ash. Lower means older only if the stack was never turned. Date both ash beds. Which number is bigger?','Look at the sandstone. Heavy grains sink first, so big grains mark the old bottom of a layer. Where are they in this cliff?'],
        'dated-the-grains':['Sandstone and mud give the age of their grains, not of the layer. Compare the two ash beds instead.','Date the upper ash, then the lower ash. The numbers stay on the cliff picture.'],
        'carbon-too-fast':['No carbon-14 is left in rock this old, so there is no date at all.','Read the ash beds with a slower clock and compare the two numbers.']},
      win:'Here the upper ash is the older one: this stack was turned upside down. The sand agrees, with its coarse grains on top. Dates and clues like these catch a flipped stack.'}],
  real:{text:['Real: the three half-lives (carbon-14 5,730 years, potassium-40 about 1.25 billion, uranium-235 about 704 million) and the rule that each half-life halves what is left. Carbon-14 really does stop at roughly 50,000 years. Carbon-14 only dates things that were once alive, so here it reads scraps of wood, plant or shell in the layer, not the rock. Volcanic ash is what geologists date to fence in fossils, and sand or mud really gives the age of its grains. Graded sand, coarse at the bottom, is a real way to tell which side of a layer was up.',
      'Simpler than real life: a lab does not count the atoms that were there at the start. For carbon-14 it compares the sample with living things today; for potassium it measures argon-40, which only about 1 decay in 9 makes (the rest make calcium-40); uranium dating is done on tiny zircon crystals. The ± here is counting luck only: about 1 reading in 3 misses by more. Real labs add other errors.',
      'For show: both cliffs, every age in them, the count of 1,000,000 atoms, and the rule that a clock can be read while at least 1 atom in 1,000 is of each kind.'],
    sources:[['OpenStax Chemistry 2e: radioactive decay and dating','https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay'],['USGS: radiometric time scale','https://pubs.usgs.gov/gip/geotime/radiometric.html'],['National Park Service: radiometric age dating','https://www.nps.gov/subjects/geology/radiometric-age-dating.htm'],['USGS: fossils, rocks and time','https://pubs.usgs.gov/gip/fossils/contents.html']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
