(()=>{
/* PCR, a cutting enzyme, then a gel. The fish, their DNA and the cut places are made up; the physics is not.

   GEL. Distance = mobility x field x time. Field E = volts / 15 cm (electrode gap of a small gel box).
   Mobility against length L (base pairs) follows the measured rule of Van Winkle, Beheshti and Rill,
   Electrophoresis 23:15 (2002), fitted by them to 100..10,000 bp in 0.5..1.5% agarose:
       1/mu(L) = 1/muL - (1/muL - 1/muS) * exp(-L/gamma),   gamma = 8,000..12,000 bp (10,000 here).
   muS (very short DNA) and muL (very long DNA) fall with gel strength C (%) as in a Ferguson plot,
   mu = MU0 * 10^(-k*C), starting from the free-solution mobility MU0 = 3.75e-4 cm2/V/s
   (Stellwagen, Gelfi and Righetti, Biopolymers 42:687, 1997). The two slopes k (0.10 and 0.75 per %) are
   SET BY HAND so that 1 kb moves about 2e-4 and 10 kb about 1e-4 cm2/V/s in a 1% gel, and so that tight gels
   spread small pieces and loose gels do not (the usual lab table). Above 1.5% the rule is stretched past its data.
   Band thickness: the well is 1 mm. Above about 7 V/cm the gel warms and bands spread; the size of that
   blur (0.03 cm per cm travelled per extra V/cm) is made up, the direction is standard lab advice (5 to 8 V/cm).

   PCR. N(next) = N * (1 + 0.9 * (1 - N/CAP)): 90% of strands copied each cycle (real runs: 80 to 100%),
   levelling off when the primers are used up, CAP = 3e12 (25 uL at 0.2 uM = 5 pmol of primer pairs).
   Start 1,000 copies (made up). A fifth of the tube goes on the gel. Mass = copies x length x 650 g/mol per bp.
   A band shows above about 2 ng (ethidium-type stains detect roughly 1 to 5 ng a band).

   RANDOM. ?seed=N in the address deals another fillet (which fish, piece lengths, pipetting +-15%).
   No seed is seed 0, which is always the same, so the tests and the pictures repeat exactly. */
const MU0=3.75e-4,GAMMA=1e4,KS=.1,KL=.75,GAP=15,RUN=6.5,MIN=60,WELL=.1,HOT=7,BLUR=.03;
const N0=1e3,EFF=.9,CAP=3e12,LOAD=.2,SEE=2,NG=bp=>bp*650/6.022e23*1e9; // ng in one copy
const LAD=[100,200,300,400,500,700,1000,1500];
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const seed=typeof location==='object'?Math.abs(parseInt(new URLSearchParams(location.search).get('seed'))||0):0;
const A=seed?[400,420,440][Math.floor(rnd(seed+1)*3)]:420,B=A+60,L0=A+B,H2=L0-250,WHO=seed?(rnd(seed+2)<.5?'reef':'mud'):'mud';
const pip=i=>seed?.85+.3*rnd(seed*7+i):1;
const mob=(L,C)=>{const s=MU0*10**(-KS*C),l=MU0*10**(-KL*C);return 1/(1/l-(1/l-1/s)*Math.exp(-L/GAMMA))};
const CURVE=(()=>{let N=N0;const o=[[0,N]];for(let i=1;i<=40;i++){N*=1+EFF*(1-N/CAP);o.push([i,N])}return o})();
const SEEN=SEE/NG(L0)/LOAD; // copies in the tube that give a band you can see
const ENZ={none:'no enzyme',eco:'EcoRI',hind:'HindIII'};
const cutOf=(enz,sp)=>enz==='eco'?(sp==='reef'?[A,B]:[L0]):enz==='hind'?[250,H2]:[L0];
const sup=n=>String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci=N=>{if(N<1e6)return Math.round(N).toLocaleString('en');const e=Math.floor(Math.log10(N)),m=N/10**e;return(m>=9.95?'1.0 × 10'+sup(e+1):m.toFixed(1)+' × 10'+sup(e))};

function run(p){
  const E=p.volt/GAP,N=CURVE[p.cycles][1];
  const lane=(name,sp,i)=>({name,bands:cutOf(p.enz,sp).map(bp=>({bp,ng:N*LOAD*pip(i)*NG(bp),mu:mob(bp,p.gel)}))});
  const lanes=[{name:'ladder',bands:LAD.map(bp=>({bp,ng:50,mu:mob(bp,p.gel)}))},lane('reef','reef',1),lane('mud','mud',2),lane('fillet?',WHO,3)];
  return{E,N,lanes,hot:E>HOT,faint:lanes.slice(1).some(l=>l.bands.some(b=>b.ng<SEE)),empty:lanes.slice(1).every(l=>l.bands.every(b=>b.ng<SEE)),dist:(L,u)=>mob(L,p.gel)*E*u*MIN*60}}
const at=(r,u)=>{
  const s=u*MIN*60,lanes=r.lanes.map(l=>({...l,bands:l.bands.map(b=>{const d=b.mu*r.E*s;return{...b,d,w:WELL+BLUR*Math.max(0,r.E-HOT)*d,off:d>RUN}})}));
  const reef=lanes[1].bands,f=lanes[3].bands[0],l7=lanes[0].bands[5],l10=lanes[0].bands[6];
  return{lanes,min:u*MIN,f,split:reef.length===2&&Math.abs(reef[0].d-reef[1].d)>=1.3*Math.max(reef[0].w,reef[1].w),
    off:lanes.slice(1).some(l=>l.bands.some(b=>b.off)),reefOff:reef.some(b=>b.off),blur:f.w>.15,room:l7.d-l10.d,lost:f.off||l7.off||l10.off}};

/* the slab is drawn like a photo under blue light: dark in both themes, so its colours are fixed */
const SLAB='#12222d',BAND='#8dffc0',LADC='#ffd98a',TXT='#dcebe6';
let vw='gel';
function gel(c,r,p,u){
  vw='gel';const s=at(r,u),X0=94,W=420,Y0=30,H=296,K=(H-34)/RUN,y=d=>Y0+26+d*K,fs=c.fs(13);
  c.box(X0,Y0,W,H,{f:SLAB,s:'soft',w:2,r:12});
  s.lanes.forEach((l,i)=>{
    const x=X0+W*(i+.5)/4;let lastY=1e9,gone=0;
    c.text(l.name,x,14,{size:15,b:1});c.box(x-34,Y0+14,68,10,{f:'#000',al:.5,r:3});
    for(const b of l.bands){
      if(b.off){gone++;continue}
      const al=(i===0?.9:b.ng<SEE?.06:c.clamp(.55+.3*Math.log10(b.ng/SEE)))*Math.min(1,(WELL/b.w)**.5),hh=Math.max(4,b.w*K),yy=y(b.d),col=i?BAND:LADC;
      c.x.save();c.x.shadowColor=col;c.x.shadowBlur=al>.3?9:0;c.box(x-32,yy-hh/2,64,hh,{f:col,al,r:Math.min(3,hh/2)});c.x.restore();
      if(i===0&&b.d>.2&&lastY-yy>=fs+1){c.text(String(b.bp),X0-7,yy,{size:13,align:'right'});lastY=yy}
    }
    if(gone)c.text('↓ off',x,Y0+H-11,{size:13,c:TXT,halo:0});
  });
  if(r.empty&&u>.02)c.text('too faint to see',X0+W*5/8,Y0+H/2,{size:14,c:TXT,halo:0,al:.85});
  c.arrow(557,Y0+46,557,Y0+H-46,{s:'soft',w:3,al:.6});c.text('−',557,Y0+20,{size:24,b:1});c.text('+',557,Y0+H-18,{size:22,b:1});
  c.text(Math.round(s.min)+' min',557,Y0+H/2,{size:14,b:1});
}
function mesh(c,r,p,u,t){
  vw='mesh';const n=Math.round(24*p.gel),x0=20,y0=34,w=560,h=250,fast=mob(200,p.gel),slow=mob(1500,p.gel);
  c.box(x0,y0,w,h,{f:'ef',s:'e',w:2,r:14});
  c.x.save();c.x.beginPath();c.x.roundRect(x0,y0,w,h,14);c.x.clip();
  for(let i=0;i<n;i++){const x=x0+c.rnd(i*5+1)*w,y=y0+c.rnd(i*5+2)*h,a=c.rnd(i*5+3)*3.14,l=45+c.rnd(i*5+4)*70;c.line([[x-Math.cos(a)*l,y-Math.sin(a)*l],[x+Math.cos(a)*l,y+Math.sin(a)*l]],{s:'e',w:3,al:.4})}
  for(const[bp,x,col,len,mu]of[[200,190,'a',42,fast],[1500,410,'b',154,slow]]){
    const head=y0+((t*mu*r.E/3.5e-3*70+bp)%(h+len)),pts=[];
    for(let k=0;k<=len;k+=7){const yy=head-k;pts.push([x+15*Math.sin(yy/17+bp),yy])}
    c.line(pts,{s:col,w:7,curve:true});c.o(pts[0][0],pts[0][1],5.5,{f:col,s:'card',w:1.5})}
  c.x.restore();
  c.text('short piece, 200',190,17,{size:15,b:1,c:'a'});c.text('long piece, 1500',410,17,{size:15,b:1,c:'b'});
  c.text('−',42,y0+20,{size:24,b:1,halo:'ef'});c.text('+',42,y0+h-20,{size:22,b:1,halo:'ef'});c.arrow(42,y0+48,42,y0+h-48,{s:'ink',w:3,al:.5});
  c.text(`${p.gel.toFixed(1)}% gel: short goes ${(fast/slow).toFixed(1)}× as fast as long`,300,314,{size:15,b:1});
}
function copycut(c,r,p,u,t){
  vw='pcr';const step=Math.floor(t/1.3)%3;
  c.text(`Copy: PCR, ${p.cycles} cycles`,14,15,{size:15,b:1,align:'left'});
  [['95 °C','strands part'],['55 °C','primers stick'],['72 °C','copy']].forEach(([a,b],i)=>{const x=14+i*194;
    c.box(x,30,184,54,{f:i===step?'bf':'softf',s:i===step?'b':'line',w:i===step?3:1.5,r:12});c.text(a,x+92,45,{size:14,b:1,halo:0});c.text(b,x+92,68,{size:13,halo:0});
    if(i<2)c.text('›',x+189,57,{size:16,c:'soft',halo:0})});
  c.text(`1,000 copies → ${sci(r.N)}`,300,106,{size:15,b:1,c:r.N>=SEEN?'ink':'soft'});
  c.text(`Cut: ${ENZ[p.enz]}`,14,138,{size:15,b:1,align:'left'});
  [['reef','reef',158],['mud','mud',216]].forEach(([name,sp,y])=>{
    const cut=cutOf(p.enz,sp),X=96,Wd=490;let x=X;c.text(name,14,y+17,{size:15,b:1,align:'left'});
    cut.forEach((bp,j)=>{const w=Wd*bp/L0;c.box(x+(j?3:0),y,w-(j?3:0)-(j<cut.length-1?3:0),34,{f:j?'df':'cf',s:j?'d':'c',w:2.5,r:8});c.text(String(bp),x+w/2,y+17,{size:14,b:1,halo:0});x+=w;
      if(j<cut.length-1){c.line([[x,y-12],[x,y+44]],{s:'ink',w:2.5,dash:[5,5]});c.text('✂',x,y-14,{size:15})}})});
  c.para(p.enz==='eco'?'EcoRI finds its site in reef only':p.enz==='hind'?'HindIII finds its site in the same place in both':'nothing cut: both stay whole',300,290,{size:15,b:1,wide:560});
}
const S={id:'gel',icon:'🧬',title:'DNA on a gel: sorting by length',line:'Copy DNA, cut it, run it through a gel. Read what the bands say.',concept:['biotech-tools','gene-editing'],
  ask:'Change the gel. Which bands move apart?',point:'PCR makes enough copies to see. A cutting enzyme cuts only where it finds its own short sequence. The gel sorts the pieces by length, and short ones get furthest. Lanes with the same bands match at the places that enzyme tests. The rest of the DNA may still differ.',
  params:[{id:'gel',label:'Gel strength',min:.5,max:2.5,step:.1,start:1.5,unit:'% agarose',fmt:v=>(+v).toFixed(1)},
    {id:'enz',label:'Cutting enzyme',options:[{v:'none',label:'None'},{v:'eco',label:'EcoRI'},{v:'hind',label:'HindIII'}],start:'eco'},
    {id:'cycles',label:'PCR cycles',min:15,max:40,step:1,start:30},
    {id:'volt',label:'Voltage',min:40,max:150,step:10,start:80,unit:'V'}],
  time:{max:MIN,unit:'min',label:'Running time',play:6,rest:1,dp:0,button:'Run the gel'},graphTime:false,run,
  views:[{id:'gel',icon:'🧫',label:'Gel',draw:gel},{id:'mesh',icon:'🔬',label:'Inside the gel',draw:mesh},{id:'pcr',icon:'✂️',label:'Copy and cut',draw:copycut}],
  graph(c,r,p,u){
    if(vw==='pcr')return c.chart({x:{min:0,max:40,label:'PCR cycle',ticks:[0,10,20,30,40]},y:{min:1e3,max:1e13,log:true,ticks:[1e3,1e6,1e9,1e12],fmt:v=>'10'+sup(Math.round(Math.log10(v))),label:'Copies'},
      bands:[{from:SEEN,to:1e13,color:'df'}],lines:[{pts:CURVE,color:'b',name:'Copies'},{pts:[[0,SEEN],[40,SEEN]],color:'d',dash:[5,4],w:2.5,name:'Enough to see'}],cursor:p.cycles,
      marks:[{x:p.cycles,y:r.N,color:'b',label:sci(r.N),...(p.cycles>22?{align:'right',dx:-12,dy:-12}:{})}]});
    const s=at(r,u),pts=[];for(let L=80;L<=2000;L*=1.06)pts.push([L,Math.min(7,r.dist(L,u))]);
    const lines=[{pts,color:'e',name:'Ladder line for this gel'}],marks=s.lanes[0].bands.filter(b=>!b.off).map(b=>({x:b.bp,y:b.d,color:'e'}));
    if(p.enz==='none'){if(!s.f.off&&u>.02)lines.push({pts:[[80,s.f.d],[2000,s.f.d]],color:'a',dash:[5,4],w:2.5,name:'Fillet band'})}
    else{const all=[...new Map([...s.lanes[1].bands,...s.lanes[2].bands].map(b=>[b.bp,b])).values()].sort((a,b)=>a.bp-b.bp);
      all.forEach((b,j)=>{if(b.off)return;const nx=all[j+1],pv=all[j-1],close=q=>q&&q.bp/b.bp<1.25&&b.bp/q.bp<1.25;
        marks.push({x:b.bp,y:b.d,color:'a',label:close(nx)?'':close(pv)?`${pv.bp}, ${b.bp}`:String(b.bp),align:'right',dx:-12,dy:10})})}
    c.chart({x:{min:80,max:2000,log:true,label:'Piece length (base pairs)',ticks:[100,200,500,1000,2000]},y:{min:0,max:7,ticks:[0,2,4,6],label:'cm moved'},
      bands:[{from:RUN,to:7,color:'af',label:'off the gel'}],lines,marks})},
  graphAlt:'Distance moved against piece length for this gel, or DNA copies against PCR cycle in the copy and cut view',
  chips(r,p,u){const s=at(r,u),reef=s.lanes[1].bands;return[['Pull',r.E.toFixed(1)+' V/cm',r.hot?'warm gel, bands blur':''],['DNA after PCR',sci(r.N)+' copies',r.empty?'too faint to see':r.faint?'some bands too faint':''],
    ['Reef lane',u<.02?'in the well':s.lanes[1].bands.some(b=>b.ng<SEE)?'too faint to read':s.reefOff?'a piece ran off':reef.length===1?'1 band':s.split?'2 bands':'1 thick band']]},
  say(r,p,u){const s=at(r,u);
    if(u<.02)return'The samples sit in the wells at the top. The power is off and nothing has moved.';
    if(r.faint&&!r.empty)return`After ${p.cycles} cycles some pieces still have too little DNA to light up. Missing bands can fool you.`;
    if(r.faint)return`After ${p.cycles} cycles there is DNA in the lanes, but too little to light up. Each cycle nearly doubles it.`;
    if(s.off)return'A piece has run off the far end of the gel. It is lost, and the lane can no longer be read.';
    if(s.blur)return'This much voltage warms the gel. The bands move fast, but they spread into blurs.';
    if(p.enz==='none')return'Nothing was cut. Every fish gives one piece of the same length, so every lane looks the same.';
    if(p.enz==='hind')return`HindIII cuts both fish at the same place: 250 and ${H2} in every lane. The lanes still look the same.`;
    return s.split?`The ${A} and ${B} pieces have pulled apart into two bands. Mud bass stays whole: EcoRI found nothing to cut there.`:`EcoRI cut reef bass into ${A} and ${B}. They are so close in length that they sit together as one thick band.`},
  guess:{q:'DNA pieces of many lengths start at the top. The power goes on. Which ones get furthest?',choices:['The longest: more charge, more pull','The shortest','All the same: the same pull on each'],answer:1,from:{},to:{},at:0,view:'gel',
    why:'Long pieces do feel more pull, but they also drag more, so in open water all DNA moves alike. The gel makes the difference. It is a tangle of threads: short pieces slip through, long ones keep getting caught.'},
  goals:[{goal:`Reef bass DNA was cut into pieces ${A} and ${B} long. They show as one band. Pull them apart into two.`,use:['gel','time'],set:{gel:.8},at:1,view:'gel',concept:'biotech-tools',
      check:(r,p,u)=>{const s=at(r,u);return s.split?true:p.gel<.8?'wrong-way':at(r,1).split?'stopped-early':p.gel>1.5?'too-tight':'gel-too-loose'},
      hints:{'gel-too-loose':[`Still one band. In a gel this loose, ${A} and ${B} slip through at almost the same speed.`,'A tight gel has smaller gaps, and small gaps slow the longer piece more. Go tighter.'],
        'wrong-way':['That made the gel looser. Now both pieces slip through even more alike. What slows one piece more than the other?','Long pieces get caught in small gaps. Which gel has smaller gaps?'],
        'too-tight':['Now everything crawls. Two bands need distance to pull apart, and in a gel this tight they hardly get any.','Ease the gel off a little, so the pieces travel further in the same time.'],
        'stopped-early':['This gel can tell them apart, but you stopped it early. The gap between two bands grows with distance.','Let the run go on for longer.']},
      win:'A tight gel slows long pieces more than short ones, so pieces of close length pull apart. Small pieces need a tight gel.'},
    {goal:'The fillet band is a blur. Get it sharp, with room between the ladder bands beside it, so its length can be read.',use:['volt','time'],set:{enz:'none',volt:150,gel:1},at:.5,view:'gel',concept:'biotech-tools',
      check:(r,p,u)=>{const s=at(r,u);return s.lost?'ran-off':s.blur?'blurred':s.room<.25?'bunched':true},
      hints:{blurred:['Still a blur. High voltage warms the gel, and warm bands spread out. Faster is not sharper.','Turn the voltage down until the bands are thin lines. Then give them time.'],
        bunched:['Sharp now. But the ladder bands beside it sit too close to read between. They need more distance.','Lower voltage means slower travel. Give it more running time. If the time runs out, a little more voltage helps.'],
        'ran-off':['The band you want, or a ladder band beside it, has left the gel.','Stop while the fillet band and the 700 and 1000 ladder bands are all still on the gel.']},
      win:`Go across from the fillet band to the ladder. It sits between 700 and 1000: about ${L0} base pairs. On the graph, the dashed line crosses the ladder line at the same length.`},
    {goal:'A fillet is sold as reef bass. Set up a test that shows which fish it really is.',use:['enz','cycles'],set:{enz:'none',cycles:20},view:'gel',concept:'biotech-tools',
      check:(r,p)=>r.faint?'too-faint':p.enz==='none'?'not-cut':p.enz==='hind'?'same-cut':true,
      hints:{'too-faint':['Bands are missing. The DNA is there, but too little of it to light up. What makes more copies?','Each PCR cycle nearly doubles the DNA. Ten more cycles is hundreds of times more.'],
        'not-cut':['Every lane has one band in the same place. Same length does not mean same sequence. What could tell sequences apart?','A cutting enzyme cuts only where it finds its own short sequence. Try one.'],
        'same-cut':['HindIII cuts both fish at the same spot, so the lanes still match. The test needs a place where the two fish differ.','Open "Copy and cut" and compare the two maps. Which enzyme finds its site in only one fish?']},
      win:WHO==='mud'?'EcoRI finds its site in reef bass only. The fillet lane has one uncut band, like mud bass. The label was wrong.':'EcoRI finds its site in reef bass only. The fillet lane is cut, like reef bass. The label was right.'}],
  real:{text:['Real: DNA carries one negative charge per base, so every piece is pulled toward the + end, and the gel sorts by length. The speeds follow a rule measured for DNA in agarose (Van Winkle, Beheshti and Rill, 2002), starting from the speed of free DNA, 3.75 × 10⁻⁴ cm²/V/s (Stellwagen, 1997). PCR nearly doubles the DNA each cycle until the primers run out. A band needs a few nanograms to show. Copying a stretch of DNA and cutting it is a real way to check fish labels. EcoRI and HindIII are real enzymes.',
    'For show: the two fish, their DNA and where the enzymes cut it are made up. How much gel strength changes the speeds, and how much a warm gel blurs, are set by hand to match usual lab advice: tight gels for small pieces, and about 5 to 8 volts for each cm between the electrodes (15 cm here). Add ?seed=7 to the address for a different fillet; with no seed it is always the same one.'],
    sources:[['Van Winkle, Beheshti and Rill 2002: DNA electrophoresis in agarose gels (PubMed)','https://pubmed.ncbi.nlm.nih.gov/?term=Van+Winkle+Beheshti+Rill+DNA+electrophoresis+in+agarose+gels+2002'],['Stellwagen, Gelfi and Righetti 1997: the free solution mobility of DNA (PubMed)','https://pubmed.ncbi.nlm.nih.gov/?term=Stellwagen+Gelfi+Righetti+free+solution+mobility+of+DNA'],['OpenStax Biology 2e: biotechnology (PCR, cutting enzymes, gels)','https://openstax.org/books/biology-2e/pages/17-1-biotechnology'],['Wikipedia: agarose gel electrophoresis','https://en.wikipedia.org/wiki/Agarose_gel_electrophoresis']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
