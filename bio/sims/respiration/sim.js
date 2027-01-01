(()=>{
/* One glucose in one cell. Where does the ATP come from, and what does oxygen have to do with it?

   THE COUNT (per glucose, a = the share of pyruvate that is burned in the mitochondrion, 0 to 1)
     glycolysis            2 ATP net, 2 NADH, 2 pyruvate        needs no oxygen
     link step + Krebs     2a ATP, 8a NADH, 2a FADH2, 6a CO2
     chain                 pumps 10 H+ per NADH and 6 H+ per FADH2 (complex I 4, III 4, IV 2; FADH2 skips complex I)
     ATP synthase          4 H+ per ATP: about 3 through the rotor and 1 to carry phosphate and ADP in
   So NADH gives 2.5 ATP and FADH2 1.5 (Hinkle 2005, measured P/O ratios). Older books used 3 and 2.
     the 2 NADH from glycolysis stay NADH (heart, liver):  10 NADH + 2 FADH2 -> 112 H+ -> 28, +4 = 32   (old count 38)
     or are handed to FADH2 on the way in (muscle here):    8 NADH + 4 FADH2 -> 104 H+ -> 26, +4 = 30   (old count 36)
   Oxygen: burning one glucose loads 12 carriers = 24 electrons = 6 O2. With k O2 on hand, k/6 of the pyruvate
   can be burned; the rest takes the electrons back from NADH and leaves as lactate (2 ATP per glucose).

   THE GRADIENT (the proton circuit drawn as an electric circuit, as in Nicholls & Ferguson, Bioenergetics)
     pumps push protons out:      J = s * gp * (PMAX - dp)     they slow down as the gradient dp fills, s = oxygen share
     protons come back two ways:  J = (gs + gl) * dp           gs the synthase, gl the leak, both taken as straight lines
     steady state:                dp = PMAX * s / (s + x),  x = (gs + gl)/gp
   PMAX = 220 mV and gs/gp = 2/9 put the working gradient at 180 mV; both are picked inside the range textbooks give
   (about 150 to 220 mV), not measured for one cell. The leak slider is the share of returning protons that miss the
   synthase: gl = gs * leak/(1 - leak). Block the synthase: gs = 0. Block the chain (cyanide, at complex IV): s = 0.
   Chain speed = J compared with normal = s*x/(s + x) over the same thing at s = 1, x = 2/9. Little oxygen slows the chain
   a bit and then runs out, so the fuel burned is the smaller of the oxygen share s and the chain speed.
   Nothing here is random, so every run is the same. */
const PMAX=220,R0=2/9,HP=4,F=x=>x/(1+x);
const ramp=(u,a,b)=>Math.min(1,Math.max(0,(u-a)/(b-a))),mix=(a,b,k)=>a+(b-a)*k;
const n1=v=>Math.abs(v-Math.round(v))<.05?String(Math.round(v)):v.toFixed(1);
const sofar=(r,u)=>2*ramp(u,.06,.3)+2*r.a*ramp(u,.34,.56)+r.ox*ramp(u,.6,.97);
function run(p){
  const l=p.leak/100,gs=p.block==='synthase'?0:R0,gl=l>=1?1e6:R0*l/(1-l),x=gs+gl;
  const s=p.block==='chain'?0:p.o2/6,rate=s>0?s*F(x/s)/F(R0):0,a=Math.min(s,rate);
  const grad=s>0?PMAX*s/(s+x):0,share=x>0?gs/x:0,fad=p.shuttle==='fad';
  const H=a*(fad?104:112),Hs=H*share,ox=Hs/HP,atp=2+2*a+ox,r={a,s,rate,grad,share,H,Hs,ox,atp,lact:2*(1-a),co2:6*a,o2:6*a,old:fad?36:38,best:fad?30:32};
  r.line=[];for(let i=0;i<=100;i++)r.line.push([i/100,sofar(r,i/100)]);
  return r}

const cross=(c,x,y,s)=>{for(const d of[-1,1]){c.line([[x-s,y-s*d],[x+s,y+s*d]],{s:'bg',w:10});c.line([[x-s,y-s*d],[x+s,y+s*d]],{s:'ink',w:5})}};
const badge=(c,x,y,n,al)=>c.fade(al,()=>{const w=c.small?62:48,hh=c.small?19:15;c.box(x-w,y-hh,2*w,2*hh,{f:'card',s:'c',w:2.5,r:hh});c.text('+'+n1(n)+' ATP',x,y,{halo:0,b:1,size:15})});
const hplus=(c,x,y,al=1)=>c.fade(al,()=>{c.o(x,y,6.5,{f:'bf',s:'b',w:2});c.line([[x-3,y],[x+3,y]],{s:'b',w:1.6});c.line([[x,y-3],[x,y+3]],{s:'b',w:1.6})});

function cell(c,r,p,u,t){
  const g=ramp(u,.06,.3),k=ramp(u,.34,.56),e=ramp(u,.6,.97),k1=ramp(k,0,.5),k2=ramp(k,.5,1),on=r.a>0,S=c.small,nb=Math.round(6*r.a);
  c.box(6,6,588,328,{f:'softf',s:'soft',w:3,r:44});
  c.fade(on?1:.5,()=>{c.el(424,150,160,106,{f:'cf',s:'c',w:4});c.el(424,150,146,92,{s:'c',w:2.5,al:.5});
    c.o(368,140,40,{f:'bf',s:'b',w:4});const A=t*1.6*Math.min(r.rate,2);c.o(368+40*Math.cos(A),140+40*Math.sin(A),6,{f:'b'});c.text('Krebs',368,140,{halo:0,size:14,b:1});
    const st=[[436,110],[458,110],[458,128],[480,128],[480,146],[502,146],[502,164],[524,164]];c.line(st,{s:'e',w:5});
    if(on)for(let j=0;j<3;j++){const z=(t*.35*Math.min(r.rate,2)+j/3)%1,q=z*(st.length-1),i=Math.min(st.length-2,Math.floor(q));c.o(mix(st[i][0],st[i+1][0],q-i),mix(st[i][1],st[i+1][1],q-i),4.5,{f:'c'})}});
  c.text(p.block==='chain'?'chain blocked':p.block==='synthase'?'synthase blocked':'chain',S?466:480,86,{size:14,b:1,halo:'cf'});
  if(p.block==='chain')cross(c,480,137,16);if(p.block==='synthase')cross(c,524,164,12);
  if(!S)c.text('mitochondrion',424,28,{size:14,c:'soft',halo:'softf'});
  c.text('glucose',62,40,{size:14,b:1,halo:'softf',al:1-.6*g});
  c.arrow(98,100,132,100,{s:'soft',w:3});if(on)c.arrow(204,104,258,126,{s:'soft',w:2+4*r.a});if(r.lact>.05)c.arrow(162,136,118,236,{s:'soft',w:2+2*r.lact});
  if(!S)c.text('glycolysis',116,124,{size:13,c:'soft',halo:'softf'});
  c.fade(1-.7*g,()=>{const h=[];for(let i=0;i<6;i++)h.push([62+26*Math.cos(i*1.047),100+26*Math.sin(i*1.047)]);c.line(h,{s:'a',w:3,close:true})});
  
  let j=0;for(let i=0;i<6;i++){
    let x=mix(62+26*Math.cos(i*1.047),142+(i%3)*18,g),y=mix(100+26*Math.sin(i*1.047),i<3?88:116,g),al=1,gas=false;
    if(i<nb){const mx=368+40*Math.cos(i*1.05+2.6),my=140+40*Math.sin(i*1.05+2.6);x=mix(mix(x,mx,k1),510+(i%3)*26,k2);y=mix(mix(y,my,k1),i<3?262:283,k2);gas=k2>0}
    else{x=mix(x,36+j*19,k);y=mix(y,266,k);j++}
    c.fade(al,()=>{const q=gas?1-.3*k2:1;if(gas)for(const d of[-8,8])c.o(x+d*q,y,3.8,{f:'ef',s:'e',w:1.5});c.o(x,y,7.5*q,{f:'af',s:'a',w:2.5})})}
  badge(c,S?176:170,40,2*g,g>0?1:0);if(on)badge(c,S?348:356,214,2*r.a*k,k>0?1:0);if(r.ox>0)badge(c,S?482:492,214,r.ox*e,e>0?1:0);
  if(r.lact>.05)c.text(n1(r.lact)+' lactate',20,306,{align:'left',b:1,size:15,halo:'softf',al:.4+.6*k});
  c.arrow(346,298,368,262,{s:'e',w:3,al:on?1:.4});c.arrow(470,258,482,294,{s:'soft',w:3,al:on?1:.4});
  c.text(n1(r.o2)+' O₂ in',S?316:340,312,{size:14,b:1,halo:'softf'});c.text(n1(r.co2)+' CO₂ out',S?498:510,312,{size:14,b:1,halo:'softf'});
}
function membrane(c,r,p,u,t){
  const y=170,v=Math.min(r.rate,3),fs=v*r.share,fl=r.share<1&&p.leak>0?v*(1-r.share):0,X=[70,165,260];
  c.box(-6,y-26,612,52,{f:'af',s:'a',w:2.5,r:0});
  const N=Math.round(r.grad/PMAX*46);for(let i=0;i<N;i++){const[a,b]=c.wob(i,t,4);hplus(c,14+c.rnd(i*2+5)*572+a,44+c.rnd(i*2+6)*70+b,.85)}
  if(p.leak>0){const w=8+p.leak*.3;c.box(365-w/2,y-28,w,56,{f:'bg',r:0});c.text('leak',365,y+70,{size:14,b:1,c:'b'});
    for(let i=0;i<3;i++){const z=(t*.5*Math.max(fl,.15)+i/3)%1;if(fl>0)hplus(c,365+(i-1)*Math.min(8,w/4),y-52+z*104)}}
  X.forEach((x,i)=>{c.box(x-26,y-44,52,88,{f:'ef',s:'e',w:3,r:20});c.text(['I','III','IV'][i],x,y+24,{halo:0,b:1,size:15});
    if(v>0)for(let q=0;q<2;q++){const z=(t*.5*v+q/2+i*.21)%1;hplus(c,x+(q?9:-9),y+40-z*100,z<.85?1:(1-z)/.15)}});
  c.line([[X[0],y-8],[X[2],y-8]],{s:'c',w:2,dash:[2,6]});
  for(let q=0;q<5;q++){const z=v>0?(t*.3*v+q/5)%1:q/5+.1;c.o(X[0]+z*(X[2]-X[0]),y-8,5,{f:'c',s:'card',w:1.5})}
  c.text('NADH',X[0],y+72,{size:14,b:1});c.arrow(X[0],y+60,X[0],y+46,{s:'ink',w:2.5});
  c.text(p.block==='chain'?'blocked':r.s<=0?'no O₂':v>0?'O₂ → H₂O':'O₂ not used',X[2],y+72,{size:14,b:1,c:v>0?'ink':'a'});
  if(p.block==='chain')cross(c,X[2],y,22);
  // ATP synthase: a stalk through the membrane and a head that turns only while protons pass
  c.box(464,y-36,32,72,{f:'df',s:'d',w:3,r:10});c.o(480,y+66,33,{f:'df',s:'d',w:3});
  for(let q=0;q<3;q++){const a=t*2.2*fs+q*2.094;c.line([[480,y+66],[480+27*Math.cos(a),y+66+27*Math.sin(a)]],{s:'d',w:4})}
  if(fs>0){for(let q=0;q<3;q++){const z=(t*.5*fs+q/3)%1;hplus(c,480,y-56+z*84)}const z=(t*.45*fs)%1;c.text('ATP',546+z*14,y+52+z*44,{b:1,size:15,c:'c',al:1-z*z})}
  c.text(p.block==='synthase'?'synthase blocked':'ATP synthase',c.small?470:480,y+122,{size:14,b:1});
  if(p.block==='synthase')cross(c,480,y+66,22);
  c.text(c.small?'outer side':'between the two membranes',10,18,{align:'left',size:14,c:'soft'});c.text(Math.round(r.grad)+' mV',590,18,{align:'right',size:16,b:1});
  if(!c.small)c.text('inside (matrix)',10,326,{align:'left',size:14,c:'soft'});
}
function tally(c,r,p,u,t){
  const x0=215,k=8.4,rows=[['Glycolysis',2,'e',52],['Krebs cycle',2*r.a,'b',102],['Chain',r.ox,'a',152],['Total',r.atp,'d',214]];
  for(const[name,v,col,y]of rows){const tot=name==='Total';c.text(name,14,y,{align:'left',size:15,b:tot,halo:0});
    c.box(x0,y-14,Math.max(3,v*k),28,{f:col+'f',s:col,w:tot?4:2.5,r:6});c.text(n1(v),x0+Math.max(3,v*k)+9,y,{align:'left',size:tot?18:15,b:1,halo:0})}
  c.line([[14,183],[586,183]],{s:'line',w:2});
  const xo=x0+r.old*k;c.line([[xo,190],[xo,240]],{s:'ink',w:2.5,dash:[5,5]});c.text('old books: '+r.old,xo,258,{size:14,c:'soft'});
  c.para(r.H>0?`${n1(r.H)} H⁺ pumped. ${n1(r.Hs)} pass the synthase. 4 H⁺ make 1 ATP.`:'Nothing is burned, so no H⁺ are pumped.',300,c.small?304:306,{size:14});
}
const S={id:'respiration',icon:'🔥',title:'Cell respiration: where the ATP comes from',line:'Give a cell one glucose. Take away oxygen, open a leak or block a step, and count the ATP.',concept:['respiration','glycolysis-krebs','etc-chemiosmosis','fermentation'],
  ask:'Change the oxygen. Where does the ATP come from?',point:'Glycolysis makes 2 ATP with or without oxygen. Most ATP comes from the proton gradient: the chain builds it, oxygen keeps the chain moving, and the synthase spends it. That gives about 30 to 32 ATP, not the 36 to 38 of older books.',
  params:[{id:'o2',label:'Oxygen on hand',min:0,max:6,step:1,start:6,unit:'O₂'},
    {id:'leak',label:'Leak in the membrane',min:0,max:100,step:10,start:0,unit:'%'},
    {id:'block',label:'Block one step',options:[{v:'none',label:'Nothing'},{v:'chain',label:'The chain'},{v:'synthase',label:'ATP synthase'}],start:'none'},
    {id:'shuttle',label:'Kind of cell',options:[{v:'fad',label:'Muscle'},{v:'nadh',label:'Heart'}],start:'fad'}],
  time:{max:1,label:'Progress',play:6,fmt:v=>v<.05?'start':v<.32?'glycolysis':v<.58?'Krebs cycle':v<.98?'chain':'end',button:'Burn one glucose'},run,
  views:[{id:'cell',icon:'🧫',label:'Cell',draw:cell},{id:'membrane',icon:'🔬',label:'Membrane',draw:membrane},{id:'tally',icon:'🧮',label:'Count',draw:tally}],
  graph(c,r,p,u){c.chart({x:{min:0,max:1,label:'One glucose, start to end',ticks:[.18,.45,.78],fmt:v=>v<.3?'glycolysis':v<.6?'Krebs':'chain'},y:{min:0,max:40,ticks:[0,10,20,30,40],label:'ATP so far'},
    lines:[{pts:[[0,r.old],[1,r.old]],color:'soft',dash:[3,5],w:2,name:'Old books: '+r.old},{pts:r.line,color:'a',name:'ATP'}],cursor:u,marks:[{x:1,y:r.atp,color:'a',label:n1(r.atp),align:'right',dx:-14,dy:r.atp>20?-4:-13}]})},
  graphAlt:'ATP made so far from one glucose, stage by stage',
  chips(r,p,u){return[['ATP so far',n1(sofar(r,u)),'of '+n1(r.atp)],['Gradient',Math.round(r.grad)+' mV'],['Chain speed',r.rate?'×'+n1(r.rate):'stopped'],['Lactate',n1(r.lact)]]},
  say(r,p,u){
    if(p.block==='chain')return'The last step of the chain is blocked, so electrons cannot reach oxygen. NADH piles up and the Krebs cycle stops. Glycolysis still gives 2 ATP.';
    if(p.o2===0)return'No oxygen, so the chain has nowhere to put its electrons. Glycolysis still gives 2 ATP, and lactate carries the leftover electrons away.';
    if(p.block==='synthase')return p.leak===0?'Protons cannot get back in, so the gradient is full and the pumps stall. Oxygen is there, but it is not used.':`Protons return through the leak only. The chain runs at ×${n1(r.rate)} and uses oxygen, but it makes heat, not ATP.`;
    if(p.o2<6)return`${p.o2} O₂ can burn ${n1(2*r.a)} of the 2 pyruvates. The rest becomes lactate.`+(p.leak?` And ${p.leak}% of the protons leak back.`:'');
    if(p.leak>=100)return'Every proton slips back through the leak. The chain races and burns all the fuel, but the synthase gets nothing. The energy leaves as heat.';
    if(p.leak>0)return`${p.leak}% of the protons slip back through the leak. The fuel is still burned, but less of it ends up as ATP and more as heat.`;
    return`All of the glucose is burned. ${n1(r.H)} protons are pumped out, and every 4 that return make 1 ATP. That is ${n1(r.ox)}, plus 4 made without the chain: ${n1(r.atp)}. Older books counted ${r.old}.`},
  guess:{q:'A muscle cell runs out of oxygen. How much ATP does one glucose give it now?',choices:['None at all','About half as much','Only 2, a small part'],answer:2,from:{},to:{o2:0},view:'cell',
    why:'Glycolysis needs no oxygen, so 2 ATP are still made. With oxygen the total is 30: the chain makes 26 and the Krebs cycle 2 more. Both stop when no oxygen takes the electrons. Making lactate lets glycolysis keep going.'},
  goals:[{goal:'Give just enough oxygen to burn one of the two pyruvates. Let the other one become lactate.',use:['o2'],set:{},view:'cell',concept:'fermentation',
      check:(r,p)=>p.o2===3?true:p.o2===0?'no-oxygen':p.o2<3?'too-little-oxygen':'too-much-oxygen',
      hints:{'no-oxygen':['Now both pyruvates become lactate. One of them should be burned.','Burning needs oxygen at the end of the chain. How much for one pyruvate?'],
        'too-little-oxygen':['Part of one pyruvate is burned, but not all of it. It needs more O₂ than this.','Count the carbons that leave as CO₂. One pyruvate has 3, and the O₂ used matches the CO₂ made.'],
        'too-much-oxygen':['More than one pyruvate is burned. Look at how little lactate is left.','One glucose needs 6 O₂ to burn all of it. What does half of it need?']},
      win:'3 O₂ burn one pyruvate and the NADH made along with it. That is half the glucose, so all of it needs 6: the 6 O₂ in the equation for respiration.'},
    {goal:'Leave all the oxygen there. Still make the cell live on glycolysis alone, with the gradient at 0 mV.',use:['block','o2'],set:{},view:'membrane',concept:'glycolysis-krebs',
      check:(r,p)=>p.o2<6?'took-oxygen-away':p.block==='none'?'nothing-blocked':r.grad>0?'gradient-still-full':true,
      hints:{'took-oxygen-away':['Put the oxygen back to 6. Something else can stop the cell from using it.','Oxygen only helps if electrons can reach it. Where could they be stopped?'],
        'nothing-blocked':['The chain still runs and the Krebs cycle still turns. What could jam them?','Look at the machines in the membrane. Block one, and watch the electrons.'],
        'gradient-still-full':['The cell does live on glycolysis now, but look at the gradient. It is full, not 0.','The protons are stuck outside. Which block would stop them being pumped out at all?']},
      win:'With the chain jammed, NADH cannot unload, so the Krebs cycle stops too. Only glycolysis is left. Cyanide kills this way, with oxygen all around.'},
    {goal:'The ATP synthase is blocked and the pumps have stalled. Leave the block on, and get the chain back to normal speed, ×1.',use:['leak','block'],set:{block:'synthase'},view:'membrane',concept:'etc-chemiosmosis',
      check:(r,p)=>p.block==='none'?'removed-block':p.block==='chain'?'blocked-chain':p.leak===0?'no-way-back':r.rate<.999?'too-slow':r.rate>1.001?'too-fast':true,
      hints:{'removed-block':['That works, but the goal is to leave the synthase blocked. Is there another way back for the protons?','Put the block back on the ATP synthase. Then look at the other thing you can change.'],
        'blocked-chain':['Now the chain itself is blocked, so it cannot run at all. Put the block back on the ATP synthase.'],
        'no-way-back':['The gradient is full, at 220 mV, and the pumps cannot push against it. Where could the protons go?','The pumps stall because no proton can return. Open another way back.'],
        'too-slow':['The chain moves again, but slowly. The gradient is still high.','Let more protons through, and watch the chain speed.'],
        'too-fast':['The chain runs again, but faster than normal. The gradient has dropped too far.','Close the leak a little, and watch the chain speed.']},
      win:'Protons return through the leak, so the pumps run and oxygen is used. But the chain makes no ATP. The gradient is the only link between the two.'}],
  real:{text:['Real: glycolysis nets 2 ATP and the Krebs cycle 2 more. The chain pumps about 10 protons for each NADH and 6 for each FADH2, and about 4 protons make one ATP (3 turn the synthase, 1 helps bring in its parts). So NADH is worth about 2.5 ATP and FADH2 about 1.5, which gives 30 to 32 per glucose. Older books used 3 and 2, and got 36 or 38. Cyanide blocks the last step of the chain, oligomycin blocks the ATP synthase, and brown fat opens a leak on purpose to make heat.',
    'Real cells get less than this count: some protons always leak, and the gradient also pays for moving other things. "Muscle" and "Heart" stand for the two ways NADH from glycolysis gets into the mitochondrion; many cells use both.',
    'For show: the gradient numbers (180 mV at work, 220 mV when full) are picked inside the usual range, and the leak is a simple straight-line one. The steps are shown one after another; in a real cell they all run at once. Here the gradient just drains with no oxygen; a real cell spends some ATP to hold it. Part amounts, like 1.3 lactate, are averages over many glucose molecules.'],
    sources:[['OpenStax Biology 2e: oxidative phosphorylation','https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation'],['OpenStax Biology 2e: metabolism without oxygen','https://openstax.org/books/biology-2e/pages/7-5-metabolism-without-oxygen'],['Hinkle 2005: P/O ratios of mitochondrial oxidative phosphorylation','https://doi.org/10.1016/j.bbabio.2004.09.004']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
